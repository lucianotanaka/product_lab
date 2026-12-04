#!/usr/bin/env python3
"""
Cron job helper for Azure DevOps sync connections.

What it does
- Loads Product Lab backend settings/.env
- Finds active integration connections where provider = azure_devops
- Skips any connection that already has a running sync/apply/full_sync log
- Creates a new full_sync running log
- Executes the exact same background sync flow used by the API/UI
- Marks the log as completed/failed exactly like the API background sync flow

Intended usage
- Run from Linux cron inside the backend/application environment
- Example schedule: Monday-Friday at 08:00, 11:00, 14:00, 17:00, 18:00
"""

from __future__ import annotations

import logging
import socket
import sys
import uuid
from datetime import UTC, datetime
from pathlib import Path
from urllib.parse import urlparse

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.models.integration import IntegrationConnection, IntegrationSyncLog
from app.api.v1.endpoints.integrations import _background_sync

SOCKET_TIMEOUT = 60

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger("cron_ado_sync")


def has_running_sync(db: Session, connection_id: str) -> bool:
    running_log = (
        db.query(IntegrationSyncLog)
        .filter(
            IntegrationSyncLog.connection_id == connection_id,
            IntegrationSyncLog.status == "running",
            IntegrationSyncLog.operation_type.in_(["apply", "full_sync"]),
        )
        .order_by(IntegrationSyncLog.started_at.desc())
        .first()
    )
    return running_log is not None


def _utcnow() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


def create_running_log(db: Session, connection_id: str) -> IntegrationSyncLog:
    log = IntegrationSyncLog(
        id=str(uuid.uuid4()),
        connection_id=connection_id,
        operation_type="full_sync",
        status="running",
        started_at=_utcnow(),
        triggered_by=None,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def _validate_ado_connection(connection: IntegrationConnection) -> list[str]:
    params = connection.params or {}
    secrets = connection.secrets or {}
    errors: list[str] = []

    org_url = str(params.get("org_url", "") or "").strip()
    project = str(params.get("project", "") or "").strip()
    pat = str(secrets.get("pat", "") or "").strip()

    if not org_url:
        errors.append("Missing params.org_url")
    else:
        parsed = urlparse(org_url)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            errors.append("Invalid params.org_url: must start with http:// or https://")

    if not project:
        errors.append("Missing params.project")

    if not pat:
        errors.append("Missing secrets.pat")

    return errors


def run_connection_sync(connection_id: str) -> dict:
    db = SessionLocal()
    try:
        connection = (
            db.query(IntegrationConnection)
            .filter(IntegrationConnection.id == connection_id)
            .first()
        )
        if not connection:
            return {
                "connection_id": connection_id,
                "status": "missing",
                "message": "Connection not found",
            }

        if has_running_sync(db, connection_id):
            logger.info("Skipping connection %s because a sync is already running.", connection_id)
            return {
                "connection_id": connection_id,
                "name": connection.name,
                "status": "skipped_running",
                "message": "Sync already running",
            }

        validation_errors = _validate_ado_connection(connection)
        if validation_errors:
            message = "; ".join(validation_errors)
            connection.last_error = f"ADO cron preflight validation failed: {message}"
            db.commit()
            logger.warning(
                "Skipping connection %s (%s) due to invalid configuration: %s",
                connection.name,
                connection.id,
                message,
            )
            return {
                "connection_id": connection.id,
                "name": connection.name,
                "status": "skipped_invalid_config",
                "message": message,
            }

        log = create_running_log(db, connection_id)
        logger.info("Starting sync for connection %s (%s)", connection.name, connection.id)

        try:
            db.close()
            _background_sync(log.id, connection_id)

            verify_db = SessionLocal()
            try:
                refreshed_log = (
                    verify_db.query(IntegrationSyncLog)
                    .filter(IntegrationSyncLog.id == log.id)
                    .first()
                )
                refreshed_connection = (
                    verify_db.query(IntegrationConnection)
                    .filter(IntegrationConnection.id == connection_id)
                    .first()
                )

                if not refreshed_log:
                    logger.error("Sync log %s was not found after background execution.", log.id)
                    return {
                        "connection_id": connection_id,
                        "name": connection.name,
                        "status": "failed",
                        "message": "Sync log not found after background execution",
                    }

                if refreshed_log.status == "completed":
                    logger.info(
                        "Completed sync for connection %s (%s): created=%s updated=%s skipped=%s",
                        connection.name,
                        connection.id,
                        refreshed_log.items_created,
                        refreshed_log.items_updated,
                        refreshed_log.items_skipped,
                    )
                    return {
                        "connection_id": connection.id,
                        "name": connection.name,
                        "status": "completed",
                        "created": refreshed_log.items_created,
                        "updated": refreshed_log.items_updated,
                        "skipped": refreshed_log.items_skipped,
                    }

                logger.error(
                    "Sync failed for connection %s (%s): %s",
                    connection.name,
                    connection.id,
                    refreshed_log.error_message,
                )
                return {
                    "connection_id": connection_id,
                    "name": refreshed_connection.name if refreshed_connection else connection.name,
                    "status": "failed",
                    "message": refreshed_log.error_message or "Unknown sync failure",
                }
            finally:
                verify_db.close()
        except BaseException as exc:
            logger.exception("Sync orchestration failed for connection %s", connection_id)
            return {
                "connection_id": connection_id,
                "name": connection.name,
                "status": "failed",
                "message": repr(exc),
            }
    finally:
        db.close()


def _is_iniciativa_connection(conn: IntegrationConnection) -> bool:
    """Returns True if this connection syncs Iniciativa work items."""
    params = conn.params or {}
    sync_types_raw = params.get("sync_types", "")
    sync_types = [t.strip().lower() for t in str(sync_types_raw or "").split(",") if t.strip()]
    return any(t == "iniciativa" for t in sync_types)


def _sort_connections_for_sync(connections: list) -> list:
    """
    Sort connections so that Iniciativa connections always run BEFORE Intake connections.
    This ensures roadmap_items are populated before the Intake reconciliation runs.
    Order within each group is preserved (by created_at asc).
    """
    iniciativa_conns = [c for c in connections if _is_iniciativa_connection(c)]
    other_conns = [c for c in connections if not _is_iniciativa_connection(c)]
    return iniciativa_conns + other_conns


def main() -> int:
    socket.setdefaulttimeout(SOCKET_TIMEOUT)
    db = SessionLocal()
    try:
        connections = (
            db.query(IntegrationConnection)
            .filter(
                IntegrationConnection.provider == "azure_devops",
                IntegrationConnection.is_active == True,
            )
            .order_by(IntegrationConnection.created_at.asc())
            .all()
        )
        sorted_connections = _sort_connections_for_sync(connections)
        connection_ids = [conn.id for conn in sorted_connections]
    finally:
        db.close()

    if not connection_ids:
        logger.info("No active Azure DevOps connections found.")
        return 0

    logger.info(
        "Found %s active Azure DevOps connection(s). Iniciativa connections will run first.",
        len(connection_ids),
    )

    results = [run_connection_sync(connection_id) for connection_id in connection_ids]

    failed = [item for item in results if item.get("status") == "failed"]
    skipped = [item for item in results if item.get("status") == "skipped_running"]
    skipped_invalid = [item for item in results if item.get("status") == "skipped_invalid_config"]
    completed = [item for item in results if item.get("status") == "completed"]

    logger.info(
        "Cron sync summary: completed=%s skipped_running=%s skipped_invalid_config=%s failed=%s",
        len(completed),
        len(skipped),
        len(skipped_invalid),
        len(failed),
    )

    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
