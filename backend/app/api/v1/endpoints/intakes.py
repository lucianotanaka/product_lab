import uuid
from datetime import date, datetime, timedelta
from typing import Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.discovery import (
    Opportunity,
    OpportunityJourneyStage,
    OpportunityLifecycleStatus,
    OpportunitySourceType,
    OpportunityStatus,
)
from app.models.intake import Intake, IntakeDecisionStatus, IntakeProcessingStage, IntakeTransitionSyncStatus
from app.models.integration import IntegrationConnection
from app.models.roadmap import RoadmapExecutiveStatus, RoadmapItem, RoadmapItemStatus, RoadmapItemType
from app.models.team_member import TeamMember
from app.repositories.base import BaseRepository

router = APIRouter()

ROADMAP_ITEM_TYPE_FALLBACK = RoadmapItemType.epic

ADO_ALLOWED_TRANSITIONS = {
    "Novo": {"Em Avaliação", "Rejeitado"},
    "Em Avaliação": {"Aguardando Informações", "Aprovado", "Rejeitado"},
    "Aguardando Informações": {"Em Avaliação", "Rejeitado"},
    "Aprovado": {"Convertido em Iniciativa", "Rejeitado"},
    "Convertido em Iniciativa": set(),
    "Rejeitado": set(),
}

VALID_ADO_STATES = set(ADO_ALLOWED_TRANSITIONS.keys())
STATE_STAGE_POLICY = {
    "Novo": (IntakeProcessingStage.triage, IntakeDecisionStatus.pending_triage),
    "Em Avaliação": (IntakeProcessingStage.triage, IntakeDecisionStatus.under_review),
    "Aguardando Informações": (IntakeProcessingStage.triage, IntakeDecisionStatus.under_review),
    "Aprovado": (IntakeProcessingStage.triage, IntakeDecisionStatus.under_review),
    "Convertido em Iniciativa": (IntakeProcessingStage.roadmap, IntakeDecisionStatus.converted_to_roadmap),
    "Rejeitado": (IntakeProcessingStage.dismissed, IntakeDecisionStatus.dismissed),
}
SSL_VERIFY = False
SOCKET_TIMEOUT = 60
INTAKE_SLA_TARGET_BUSINESS_DAYS = 2
INTAKE_SLA_MAX_BUSINESS_DAYS = 2
INTAKE_SLA_TARGET_HOURS = INTAKE_SLA_TARGET_BUSINESS_DAYS * 24
INTAKE_SLA_WARNING_THRESHOLD_PCT = 60
INTAKE_SLA_STATE_ALIASES = {
    "novo": "new",
    "new": "new",
    "nuevo": "new",
    "em avaliação": "under_evaluation",
    "em avaliacao": "under_evaluation",
    "under evaluation": "under_evaluation",
    "en evaluación": "under_evaluation",
    "en evaluacion": "under_evaluation",
    "aguardando informação": "waiting_information",
    "aguardando informacao": "waiting_information",
    "aguardando informações": "waiting_information",
    "aguardando informacoes": "waiting_information",
    "waiting for information": "waiting_information",
    "en espera de información": "waiting_information",
    "en espera de informacion": "waiting_information",
    "aprovado": "approved",
    "approved": "approved",
    "aprobado": "approved",
    "convertido em iniciativa": "converted_to_initiative",
    "converted to initiative": "converted_to_initiative",
    "convertido en iniciativa": "converted_to_initiative",
    "rejeitado": "rejected",
    "rejected": "rejected",
    "rechazado": "rejected",
}
INTAKE_SLA_TRACKED_STATES = {"new", "under_evaluation", "waiting_information"}
INTAKE_SLA_PAUSED_STATE = "waiting_information"


def _get_or_404(model, id: str, db: Session):
    obj = BaseRepository(model, db).get(id)
    if not obj:
        raise HTTPException(status_code=404, detail=f"{model.__name__} not found")
    return obj


def _ado_headers(connection: IntegrationConnection) -> dict:
    import base64

    pat = (connection.secrets or {}).get("pat", "")
    token = base64.b64encode(f":{pat}".encode()).decode()
    return {
        "Authorization": f"Basic {token}",
        "Content-Type": "application/json-patch+json",
    }


def _sync_actor_name(current_user) -> str:
    if not current_user:
        return "product_lab"
    return (
        getattr(current_user, "full_name", None)
        or getattr(current_user, "user_name", None)
        or getattr(current_user, "user_email", None)
        or f"user:{getattr(current_user, 'user_id', 'unknown')}"
    )


def _ado_org_project(connection: IntegrationConnection) -> tuple[str, str]:
    params = connection.params or {}
    org_url = str(params.get("org_url", "")).rstrip("/")
    project = str(params.get("project", "")).strip()
    return org_url, project


def _create_transition_audit(
    intake: Intake,
    from_state: Optional[str],
    to_state: str,
    actor_user_id: Optional[int],
    actor_name: str,
):
    return {
        "id": str(uuid.uuid4()),
        "intake_id": intake.id,
        "integration_connection_id": intake.integration_connection_id,
        "product_id": intake.product_id,
        "actor_user_id": actor_user_id,
        "actor_name": actor_name,
        "source": "product_lab",
        "from_ado_state": from_state,
        "to_ado_state": to_state,
        "from_processing_stage": intake.processing_stage.value if hasattr(intake.processing_stage, "value") else intake.processing_stage,
        "to_processing_stage": intake.processing_stage.value if hasattr(intake.processing_stage, "value") else intake.processing_stage,
        "from_decision_status": intake.decision_status.value if hasattr(intake.decision_status, "value") else intake.decision_status,
        "to_decision_status": intake.decision_status.value if hasattr(intake.decision_status, "value") else intake.decision_status,
        "sync_status": "pending",
        "sync_error": None,
    }


def _record_transition_row(db: Session, payload: dict):
    db.execute(
        text(
            """
            INSERT INTO intake_state_transitions (
                id, intake_id, integration_connection_id, product_id, actor_user_id, actor_name, source,
                from_ado_state, to_ado_state, from_processing_stage, to_processing_stage,
                from_decision_status, to_decision_status, sync_status, sync_error, created_at, synced_at
            ) VALUES (
                :id, :intake_id, :integration_connection_id, :product_id, :actor_user_id, :actor_name, :source,
                :from_ado_state, :to_ado_state, :from_processing_stage, :to_processing_stage,
                :from_decision_status, :to_decision_status, :sync_status, :sync_error, now(), NULL
            )
            """
        ),
        payload,
    )


def _mark_transition_row(db: Session, transition_id: str, sync_status: str, sync_error: Optional[str] = None):
    if sync_status == "synced":
        db.execute(
            text(
                """
                UPDATE intake_state_transitions
                   SET sync_status = :sync_status,
                       sync_error = NULL,
                       synced_at = now()
                 WHERE id = :transition_id
                """
            ),
            {"sync_status": sync_status, "transition_id": transition_id},
        )
    else:
        db.execute(
            text(
                """
                UPDATE intake_state_transitions
                   SET sync_status = :sync_status,
                       sync_error = :sync_error
                 WHERE id = :transition_id
                """
            ),
            {"sync_status": sync_status, "sync_error": sync_error, "transition_id": transition_id},
        )


def _ensure_valid_transition(from_state: Optional[str], to_state: str):
    if to_state not in VALID_ADO_STATES:
        raise HTTPException(status_code=400, detail=f"Unsupported ADO state: {to_state}")
    if not from_state or from_state == to_state:
        return
    allowed = ADO_ALLOWED_TRANSITIONS.get(from_state)
    if allowed is None:
        raise HTTPException(status_code=400, detail=f"Current ADO state is unsupported for transition control: {from_state}")
    if to_state not in allowed:
        raise HTTPException(status_code=409, detail=f"Transition from '{from_state}' to '{to_state}' is not allowed")


def _advance_intake_state(intake: Intake, target_state: str, db: Session, current_user, connection: Optional[IntegrationConnection]):
    current_state = intake.ado_state
    _ensure_valid_transition(current_state, target_state)
    intake.last_transition_from_state = current_state
    intake.ado_state = target_state
    _apply_state_policy(intake, target_state)
    if connection:
        _sync_additional_fields_to_ado(intake, connection, db)
    _sync_intake_state_to_ado(intake, db, current_user)


def _apply_state_policy(intake: Intake, ado_state: str):
    policy = STATE_STAGE_POLICY.get(ado_state)
    if not policy:
        return
    processing_stage, decision_status = policy
    intake.processing_stage = processing_stage
    intake.decision_status = decision_status


def _patch_ado_fields(connection: IntegrationConnection, work_item_id: str, operations: list[dict]):
    org_url, project = _ado_org_project(connection)
    if not org_url or not project:
        raise HTTPException(status_code=400, detail="ADO connection is missing org_url or project")

    patch_url = f"{org_url}/{project}/_apis/wit/workitems/{work_item_id}?api-version=7.1"
    try:
        response = httpx.patch(
            patch_url,
            headers=_ado_headers(connection),
            json=operations,
            timeout=SOCKET_TIMEOUT,
            verify=SSL_VERIFY,
        )
        if response.status_code not in (200, 201):
            raise HTTPException(status_code=502, detail=f"ADO PATCH failed {response.status_code}: {response.text[:500]}")
        return response.json()
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"ADO PATCH exception: {exc}")


def _resolve_assigned_to_value(intake: Intake, db: Session) -> Optional[str]:
    if not intake.responsible_member_id:
        return None
    member = db.get(TeamMember, intake.responsible_member_id)
    if not member:
        return None
    return member.email or member.full_name


def _sync_additional_fields_to_ado(intake: Intake, connection: IntegrationConnection, db: Session):
    operations: list[dict] = []
    if intake.triage_notes is not None:
        operations.append({"op": "add", "path": "/fields/System.History", "value": intake.triage_notes})

    assigned_to = _resolve_assigned_to_value(intake, db)
    if assigned_to:
        operations.append({"op": "add", "path": "/fields/System.AssignedTo", "value": assigned_to})

    if not operations:
        return
    _patch_ado_fields(connection, intake.ado_work_item_id, operations)


def _post_intake_discussion_to_ado(intake: Intake, connection: IntegrationConnection, content: str) -> dict:
    org_url, project = _ado_org_project(connection)
    if not org_url or not project:
        raise HTTPException(status_code=400, detail="ADO connection is missing org_url or project")

    url = f"{org_url}/{project}/_apis/wit/workItems/{intake.ado_work_item_id}/comments?api-version=7.1-preview.4"
    payload = {"text": content}
    try:
        response = httpx.post(
            url,
            headers={
                "Authorization": _ado_headers(connection)["Authorization"],
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=SOCKET_TIMEOUT,
            verify=SSL_VERIFY,
        )
        if response.status_code not in (200, 201):
            raise HTTPException(status_code=502, detail=f"ADO COMMENT POST failed {response.status_code}: {response.text[:500]}")
        return response.json()
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"ADO COMMENT POST exception: {exc}")


def _fetch_and_store_intake_discussion(intake: Intake, db: Session) -> list[dict]:
    if not intake.integration_connection_id:
        return []

    connection = db.get(IntegrationConnection, intake.integration_connection_id)
    if not connection:
        return []

    org_url, project = _ado_org_project(connection)
    if not org_url or not project:
        return []

    url = f"{org_url}/{project}/_apis/wit/workItems/{intake.ado_work_item_id}/comments?api-version=7.1-preview.4"
    try:
        response = httpx.get(
            url,
            headers={"Authorization": _ado_headers(connection)["Authorization"]},
            timeout=SOCKET_TIMEOUT,
            verify=SSL_VERIFY,
        )
        if response.status_code != 200:
            return []
        payload = response.json()
        comments = payload.get("comments", []) or []
        stored: list[dict] = []
        for comment in comments:
            external_id = str(comment.get("id", ""))
            existing = db.execute(
                text(
                    """
                    SELECT id
                      FROM intake_discussion_entries
                     WHERE intake_id = :intake_id
                       AND external_comment_id = :external_comment_id
                     LIMIT 1
                    """
                ),
                {"intake_id": intake.id, "external_comment_id": external_id},
            ).mappings().first()
            author = comment.get("createdBy") or {}
            row = {
                "id": existing["id"] if existing else str(uuid.uuid4()),
                "intake_id": intake.id,
                "integration_connection_id": intake.integration_connection_id,
                "product_id": intake.product_id,
                "source": "azure_devops",
                "entry_type": "comment",
                "external_comment_id": external_id,
                "author_name": author.get("displayName"),
                "author_email": author.get("uniqueName"),
                "content": comment.get("text") or "",
                "published_at": comment.get("createdDate"),
                "synced_at": datetime.utcnow(),
                "raw_payload": comment,
            }
            if existing:
                db.execute(
                    text(
                        """
                        UPDATE intake_discussion_entries
                           SET author_name = :author_name,
                               author_email = :author_email,
                               content = :content,
                               published_at = :published_at,
                               synced_at = :synced_at,
                               raw_payload = CAST(:raw_payload AS jsonb),
                               updated_at = now()
                         WHERE id = :id
                        """
                    ),
                    {**row, "raw_payload": httpx.Response(200, json=row["raw_payload"]).text},
                )
            else:
                db.execute(
                    text(
                        """
                        INSERT INTO intake_discussion_entries (
                            id, intake_id, integration_connection_id, product_id, source, entry_type,
                            external_comment_id, author_name, author_email, content, published_at,
                            synced_at, raw_payload, created_at, updated_at
                        ) VALUES (
                            :id, :intake_id, :integration_connection_id, :product_id, :source, :entry_type,
                            :external_comment_id, :author_name, :author_email, :content, :published_at,
                            :synced_at, CAST(:raw_payload AS jsonb), now(), now()
                        )
                        """
                    ),
                    {**row, "raw_payload": httpx.Response(200, json=row["raw_payload"]).text},
                )
            stored.append(row)
        return stored
    except Exception:
        return []


def _sync_intake_state_to_ado(intake: Intake, db: Session, current_user):
    if not intake.ado_state:
        return

    from_state = intake.last_transition_from_state
    if from_state and from_state != intake.ado_state:
        _ensure_valid_transition(from_state, intake.ado_state)

    actor_name = _sync_actor_name(current_user)
    actor_user_id = getattr(current_user, "user_id", None)
    from_state = intake.last_transition_from_state or intake.ado_state
    transition = _create_transition_audit(intake, from_state, intake.ado_state, actor_user_id, actor_name)
    transition_id = transition["id"]

    intake.transition_sync_status = IntakeTransitionSyncStatus.pending
    intake.last_transition_to_state = intake.ado_state
    intake.last_transition_actor = actor_name
    intake.last_transition_error = None

    _record_transition_row(db, transition)

    connection = None
    if intake.integration_connection_id:
        connection = db.get(IntegrationConnection, intake.integration_connection_id)

    if not connection:
        intake.transition_sync_status = IntakeTransitionSyncStatus.failed
        intake.last_transition_error = "No integration connection linked to intake"
        _mark_transition_row(db, transition_id, "failed", intake.last_transition_error)
        raise HTTPException(status_code=400, detail=intake.last_transition_error)

    try:
        _patch_ado_fields(connection, intake.ado_work_item_id, [{"op": "add", "path": "/fields/System.State", "value": intake.ado_state}])

        intake.transition_sync_status = IntakeTransitionSyncStatus.synced
        intake.last_state_synced_at = datetime.utcnow()
        intake.last_transition_from_state = from_state
        intake.last_transition_to_state = intake.ado_state
        intake.last_transition_actor = actor_name
        intake.last_transition_error = None
        _mark_transition_row(db, transition_id, "synced", None)
    except HTTPException as exc:
        intake.transition_sync_status = IntakeTransitionSyncStatus.failed
        intake.last_transition_error = str(exc.detail)
        _mark_transition_row(db, transition_id, "failed", str(exc.detail))
        raise
    except Exception as exc:
        detail = f"ADO PATCH exception: {exc}"
        intake.transition_sync_status = IntakeTransitionSyncStatus.failed
        intake.last_transition_error = detail
        _mark_transition_row(db, transition_id, "failed", detail)
        raise HTTPException(status_code=502, detail=detail)


def _normalize_sla_state(ado_state: Optional[str]) -> str:
    normalized = (ado_state or "").strip().lower()
    return INTAKE_SLA_STATE_ALIASES.get(normalized, normalized)


def _to_business_day(date_value: datetime) -> datetime:
    return datetime(date_value.year, date_value.month, date_value.day)


def _count_business_days_elapsed(start_date: datetime, end_date: datetime) -> int:
    current = _to_business_day(start_date)
    final = _to_business_day(end_date)
    if current >= final:
        return 0

    current += timedelta(days=1)
    total = 0
    while current <= final:
        if current.weekday() < 5:
            total += 1
        current += timedelta(days=1)
    return total


def _next_business_day(date_value: datetime) -> datetime:
    current = _to_business_day(date_value)
    while current.weekday() >= 5:
        current += timedelta(days=1)
    return current


def _add_business_days(start_date: datetime, business_days: int) -> datetime:
    current = _next_business_day(start_date)
    if business_days <= 1:
        return current

    added = 1
    while added < business_days:
        current += timedelta(days=1)
        if current.weekday() < 5:
            added += 1
    return current


def _compute_elapsed_hours(start_at: datetime, end_at: datetime) -> int:
    if end_at <= start_at:
        return 0
    return max(0, int((end_at - start_at).total_seconds() // 3600))


def _compute_intake_sla(row: Intake) -> dict:
    start_at = row.ado_created_date or row.created_at
    if not start_at:
        return {
            "tracked": False,
            "paused": False,
            "has_sla": False,
            "business_days_elapsed": 0,
            "business_days_paused": 0,
            "business_days_active": 0,
            "elapsed_hours": 0,
            "target_hours": INTAKE_SLA_TARGET_HOURS,
            "target_business_days": INTAKE_SLA_TARGET_BUSINESS_DAYS,
            "max_business_days": INTAKE_SLA_MAX_BUSINESS_DAYS,
            "progress_pct": 0,
            "status": "not_applicable",
            "deadline_at": None,
            "started_at": None,
        }

    ado_state = _normalize_sla_state(row.ado_state)
    tracked = ado_state in INTAKE_SLA_TRACKED_STATES
    paused = ado_state == INTAKE_SLA_PAUSED_STATE
    now = datetime.utcnow()

    business_days_elapsed = _count_business_days_elapsed(start_at, now)
    business_days_paused = 0
    if paused and row.ado_changed_date:
        pause_started_at = max(start_at, row.ado_changed_date)
        business_days_paused = _count_business_days_elapsed(pause_started_at, now)

    business_days_active = max(0, business_days_elapsed - business_days_paused)
    elapsed_hours = _compute_elapsed_hours(start_at, now)
    progress_pct = 0
    if tracked and INTAKE_SLA_TARGET_HOURS > 0:
        progress_pct = min(100, round((elapsed_hours / INTAKE_SLA_TARGET_HOURS) * 100))

    if not tracked:
        status = "not_applicable"
    elif paused:
        status = "paused"
    elif business_days_active > INTAKE_SLA_MAX_BUSINESS_DAYS:
        status = "breached"
    elif progress_pct >= INTAKE_SLA_WARNING_THRESHOLD_PCT:
        status = "warning"
    else:
        status = "on_track"

    fallback_started_at = start_at
    fallback_deadline_at = start_at + timedelta(hours=INTAKE_SLA_TARGET_HOURS)

    return {
        "tracked": tracked,
        "paused": paused,
        "has_sla": tracked,
        "business_days_elapsed": business_days_elapsed,
        "business_days_paused": business_days_paused,
        "business_days_active": business_days_active,
        "elapsed_hours": elapsed_hours,
        "target_hours": INTAKE_SLA_TARGET_HOURS,
        "target_business_days": INTAKE_SLA_TARGET_BUSINESS_DAYS,
        "max_business_days": INTAKE_SLA_MAX_BUSINESS_DAYS,
        "progress_pct": progress_pct,
        "status": status,
        "deadline_at": fallback_deadline_at,
        "started_at": fallback_started_at,
    }


def _serialize_intake(row: Intake) -> "IntakeOut":
    return IntakeOut.model_validate({
        **{field: getattr(row, field) for field in IntakeOut.model_fields if field != "sla"},
        "sla": _compute_intake_sla(row),
    })


def _resolve_supported_roadmap_type(db: Session, requested_type: RoadmapItemType) -> RoadmapItemType:
    nested = db.begin_nested()
    try:
        db.execute(text("SELECT CAST(:value AS roadmapitemtype)"), {"value": requested_type.value})
        nested.commit()
        return requested_type
    except Exception:
        nested.rollback()
        return ROADMAP_ITEM_TYPE_FALLBACK


def _extract_requester_name_from_ado_title(title: Optional[str]) -> Optional[str]:
    if not title:
        return None
    normalized = " ".join(str(title).strip().split())
    if not normalized:
        return None

    parts = [part.strip() for part in normalized.split(" - ")]
    if len(parts) < 2:
        return normalized

    requester_name = parts[-1]
    return requester_name or normalized


def _is_intake_converted_to_opportunity(intake: Intake) -> bool:
    processing_stage = intake.processing_stage.value if hasattr(intake.processing_stage, "value") else intake.processing_stage
    decision_status = intake.decision_status.value if hasattr(intake.decision_status, "value") else intake.decision_status
    return processing_stage == IntakeProcessingStage.opportunity.value or decision_status == IntakeDecisionStatus.linked_to_opportunity.value


def _link_existing_roadmap_item(
    intake: Intake,
    roadmap_item: RoadmapItem,
    db: Session,
    current_user,
    convert_ado_state: bool = False,
) -> Intake:
    if intake.product_id != int(roadmap_item.product_id):
        raise HTTPException(status_code=400, detail="Intake and Roadmap Item must belong to the same product")

    if _is_intake_converted_to_opportunity(intake):
        raise HTTPException(status_code=409, detail="Intake converted to opportunity cannot be linked to a roadmap item")

    if intake.roadmap_item_id and intake.roadmap_item_id != roadmap_item.id:
        raise HTTPException(status_code=409, detail="Intake is already linked to a roadmap item")

    intake.roadmap_item_id = roadmap_item.id
    intake.processing_stage = IntakeProcessingStage.roadmap
    intake.decision_status = IntakeDecisionStatus.converted_to_roadmap

    if convert_ado_state:
        connection = db.get(IntegrationConnection, intake.integration_connection_id) if intake.integration_connection_id else None
        current_state = intake.ado_state

        if current_state == "Novo":
            _advance_intake_state(intake, "Em Avaliação", db, current_user, connection)
            current_state = intake.ado_state

        if current_state == "Em Avaliação":
            _advance_intake_state(intake, "Aprovado", db, current_user, connection)
            current_state = intake.ado_state

        if current_state == "Aguardando Informações":
            _advance_intake_state(intake, "Em Avaliação", db, current_user, connection)
            current_state = intake.ado_state

        if current_state == "Em Avaliação":
            _advance_intake_state(intake, "Aprovado", db, current_user, connection)
            current_state = intake.ado_state

        if current_state != "Convertido em Iniciativa":
            _advance_intake_state(intake, "Convertido em Iniciativa", db, current_user, connection)

    return intake


class IntakeDiscussionCreateBody(BaseModel):
    content: str = Field(min_length=1)


class IntakeDiscussionOut(BaseModel):
    id: str
    intake_id: str
    integration_connection_id: Optional[str] = None
    product_id: int
    source: str
    entry_type: str
    external_comment_id: Optional[str] = None
    author_name: Optional[str] = None
    author_email: Optional[str] = None
    content: str
    published_at: Optional[datetime] = None
    synced_at: Optional[datetime] = None
    raw_payload: Optional[dict] = None
    created_at: datetime
    updated_at: datetime


class IntakeTransitionOut(BaseModel):
    id: str
    intake_id: str
    integration_connection_id: Optional[str] = None
    product_id: int
    actor_user_id: Optional[int] = None
    actor_name: Optional[str] = None
    source: str
    from_ado_state: Optional[str] = None
    to_ado_state: str
    from_processing_stage: Optional[str] = None
    to_processing_stage: Optional[str] = None
    from_decision_status: Optional[str] = None
    to_decision_status: Optional[str] = None
    sync_status: str
    sync_error: Optional[str] = None
    created_at: datetime
    synced_at: Optional[datetime] = None


class IntakeSlaOut(BaseModel):
    tracked: bool
    paused: bool
    has_sla: bool
    business_days_elapsed: int
    business_days_paused: int
    business_days_active: int
    elapsed_hours: int
    target_hours: int
    target_business_days: int
    max_business_days: int
    progress_pct: int
    status: str
    deadline_at: Optional[datetime] = None
    started_at: Optional[datetime] = None


class IntakeOut(BaseModel):
    id: str
    product_id: int
    integration_connection_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    roadmap_item_id: Optional[str] = None
    responsible_member_id: Optional[int] = None
    source_system: str
    sync_status: str
    processing_stage: str
    decision_status: str
    transition_sync_status: str
    ado_work_item_id: str
    ado_work_item_type: str
    title: str
    description: Optional[str] = None
    ado_state: Optional[str] = None
    ado_url: Optional[str] = None
    ado_created_date: Optional[datetime] = None
    ado_changed_date: Optional[datetime] = None
    triage_notes: Optional[str] = None
    dismissed_reason: Optional[str] = None
    last_transition_from_state: Optional[str] = None
    last_transition_to_state: Optional[str] = None
    last_transition_actor: Optional[str] = None
    last_transition_error: Optional[str] = None
    raw_payload: dict
    is_active: bool
    last_synced_at: Optional[datetime] = None
    last_state_synced_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    sla: IntakeSlaOut

    class Config:
        from_attributes = True


class IntakeLinkOpportunityBody(BaseModel):
    opportunity_id: str


class IntakeLinkRoadmapItemBody(BaseModel):
    roadmap_item_id: str


class IntakeStateUpdateBody(BaseModel):
    ado_state: str
    triage_notes: Optional[str] = None


class IntakeResponsibleUpdateBody(BaseModel):
    responsible_member_id: Optional[int] = None


class IntakeTriageUpdateBody(BaseModel):
    processing_stage: IntakeProcessingStage = IntakeProcessingStage.triage
    decision_status: IntakeDecisionStatus = IntakeDecisionStatus.under_review
    triage_notes: Optional[str] = None
    ado_state: Optional[str] = None
    responsible_member_id: Optional[int] = None


class IntakeDismissBody(BaseModel):
    decision_status: IntakeDecisionStatus
    dismissed_reason: str = Field(min_length=1)
    triage_notes: Optional[str] = None
    ado_state: str = "Rejeitado"


class IntakeCreateOpportunityBody(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    identified_at: Optional[date] = None
    priority: int = Field(default=3, ge=1, le=5)
    responsible_stakeholder_id: Optional[int] = None
    impacted_area_id: Optional[int] = None


class IntakeCreateRoadmapItemBody(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    type: RoadmapItemType = RoadmapItemType.strategic_initiative
    status: RoadmapItemStatus = RoadmapItemStatus.planned
    executive_status: RoadmapExecutiveStatus = RoadmapExecutiveStatus.not_started
    quarter: Optional[str] = None
    owner_member_id: Optional[int] = None
    sponsor_stakeholder_id: Optional[int] = None
    primary_company_area_id: Optional[int] = None


@router.get("", response_model=list[IntakeOut])
def list_intakes(
    product_id: Optional[int] = None,
    opportunity_id: Optional[str] = None,
    roadmap_item_id: Optional[str] = None,
    integration_connection_id: Optional[str] = None,
    sync_status: Optional[str] = None,
    processing_stage: Optional[str] = None,
    decision_status: Optional[str] = None,
    db: Session = Depends(get_db),
):
    q = db.query(Intake)
    if product_id is not None:
        q = q.filter(Intake.product_id == product_id)
    if opportunity_id is not None:
        q = q.filter(Intake.opportunity_id == opportunity_id)
    if roadmap_item_id is not None:
        q = q.filter(Intake.roadmap_item_id == roadmap_item_id)
    if integration_connection_id is not None:
        q = q.filter(Intake.integration_connection_id == integration_connection_id)
    if sync_status is not None:
        q = q.filter(Intake.sync_status == sync_status)
    if processing_stage is not None:
        q = q.filter(Intake.processing_stage == processing_stage)
    if decision_status is not None:
        q = q.filter(Intake.decision_status == decision_status)
    rows = q.order_by(Intake.updated_at.desc(), Intake.created_at.desc()).all()
    return [_serialize_intake(row) for row in rows]


@router.get("/{intake_id}", response_model=IntakeOut)
def get_intake(intake_id: str, db: Session = Depends(get_db)):
    obj = _get_or_404(Intake, intake_id, db)
    return _serialize_intake(obj)


@router.get("/{intake_id}/transitions", response_model=list[IntakeTransitionOut])
def list_intake_transitions(intake_id: str, db: Session = Depends(get_db)):
    _get_or_404(Intake, intake_id, db)
    rows = db.execute(
        text(
            """
            SELECT id, intake_id, integration_connection_id, product_id, actor_user_id, actor_name, source,
                   from_ado_state, to_ado_state, from_processing_stage, to_processing_stage,
                   from_decision_status, to_decision_status, sync_status, sync_error, created_at, synced_at
              FROM intake_state_transitions
             WHERE intake_id = :intake_id
             ORDER BY created_at DESC
            """
        ),
        {"intake_id": intake_id},
    ).mappings().all()
    return [IntakeTransitionOut.model_validate(dict(row)) for row in rows]


@router.get("/{intake_id}/discussion", response_model=list[IntakeDiscussionOut])
def list_intake_discussion(intake_id: str, db: Session = Depends(get_db)):
    _get_or_404(Intake, intake_id, db)
    rows = db.execute(
        text(
            """
            SELECT id, intake_id, integration_connection_id, product_id, source, entry_type,
                   external_comment_id, author_name, author_email, content, published_at,
                   synced_at, raw_payload, created_at, updated_at
              FROM intake_discussion_entries
             WHERE intake_id = :intake_id
             ORDER BY published_at DESC NULLS LAST, created_at DESC
            """
        ),
        {"intake_id": intake_id},
    ).mappings().all()
    return [IntakeDiscussionOut.model_validate(dict(row)) for row in rows]


@router.post("/{intake_id}/discussion/sync", response_model=list[IntakeDiscussionOut], status_code=status.HTTP_200_OK)
def sync_intake_discussion(intake_id: str, db: Session = Depends(get_db)):
    intake = _get_or_404(Intake, intake_id, db)
    _fetch_and_store_intake_discussion(intake, db)
    db.commit()
    return list_intake_discussion(intake_id, db)


@router.post("/{intake_id}/discussion", response_model=IntakeDiscussionOut, status_code=status.HTTP_201_CREATED)
def create_intake_discussion(
    intake_id: str,
    body: IntakeDiscussionCreateBody,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    intake = _get_or_404(Intake, intake_id, db)
    content = (body.content or "").strip()
    if not content:
        raise HTTPException(status_code=400, detail="Discussion content is required")

    published_at = datetime.utcnow()
    actor_name = _sync_actor_name(current_user)
    actor_email = getattr(current_user, "user_email", None)
    connection = db.get(IntegrationConnection, intake.integration_connection_id) if intake.integration_connection_id else None

    external_comment_id = None
    synced_at = None
    raw_payload = {
        "source": "product_lab",
        "author_name": actor_name,
        "author_email": actor_email,
        "content": content,
        "published_at": published_at.isoformat(),
    }

    if connection:
        ado_comment = _post_intake_discussion_to_ado(intake, connection, content)
        external_comment_id = str(ado_comment.get("id", "")) or None
        published_at = ado_comment.get("createdDate") or published_at
        synced_at = datetime.utcnow()
        raw_payload = ado_comment

    db.execute(
        text(
            """
            INSERT INTO intake_discussion_entries (
                id, intake_id, integration_connection_id, product_id, source, entry_type,
                external_comment_id, author_name, author_email, content, published_at,
                synced_at, raw_payload, created_at, updated_at
            ) VALUES (
                :id, :intake_id, :integration_connection_id, :product_id, :source, :entry_type,
                :external_comment_id, :author_name, :author_email, :content, :published_at,
                :synced_at, CAST(:raw_payload AS jsonb), now(), now()
            )
            """
        ),
        {
            "id": str(uuid.uuid4()),
            "intake_id": intake.id,
            "integration_connection_id": intake.integration_connection_id,
            "product_id": intake.product_id,
            "source": "product_lab",
            "entry_type": "comment",
            "external_comment_id": external_comment_id,
            "author_name": actor_name,
            "author_email": actor_email,
            "content": content,
            "published_at": published_at,
            "synced_at": synced_at,
            "raw_payload": httpx.Response(200, json=raw_payload).text,
        },
    )
    db.commit()

    row = db.execute(
        text(
            """
            SELECT id, intake_id, integration_connection_id, product_id, source, entry_type,
                   external_comment_id, author_name, author_email, content, published_at,
                   synced_at, raw_payload, created_at, updated_at
              FROM intake_discussion_entries
             WHERE intake_id = :intake_id
               AND source = 'product_lab'
             ORDER BY created_at DESC
             LIMIT 1
            """
        ),
        {"intake_id": intake.id},
    ).mappings().first()
    return IntakeDiscussionOut.model_validate(dict(row))


@router.post("/{intake_id}/triage", response_model=IntakeOut, status_code=status.HTTP_200_OK)
def triage_intake(
    intake_id: str,
    body: IntakeTriageUpdateBody,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    intake = _get_or_404(Intake, intake_id, db)

    if body.responsible_member_id is not None:
        member = db.get(TeamMember, body.responsible_member_id)
        if not member:
            raise HTTPException(status_code=404, detail="TeamMember not found")

    target_ado_state = body.ado_state or intake.ado_state
    if target_ado_state == "Rejeitado" and not (body.triage_notes or "").strip():
        raise HTTPException(status_code=400, detail="Triage notes are required when ADO state is Rejeitado")

    intake.processing_stage = body.processing_stage
    intake.decision_status = body.decision_status
    intake.triage_notes = body.triage_notes
    intake.responsible_member_id = body.responsible_member_id

    connection = db.get(IntegrationConnection, intake.integration_connection_id) if intake.integration_connection_id else None
    state_changed = bool(body.ado_state) and body.ado_state != intake.ado_state

    if state_changed:
        current_state = intake.ado_state
        _ensure_valid_transition(current_state, body.ado_state)
        intake.last_transition_from_state = current_state
        intake.ado_state = body.ado_state
        _apply_state_policy(intake, body.ado_state)

    if connection:
        _sync_additional_fields_to_ado(intake, connection, db)

    if state_changed:
        _sync_intake_state_to_ado(intake, db, current_user)

    db.commit()
    db.refresh(intake)
    return _serialize_intake(intake)


@router.post("/{intake_id}/set-responsible", response_model=IntakeOut, status_code=status.HTTP_200_OK)
def set_intake_responsible(
    intake_id: str,
    body: IntakeResponsibleUpdateBody,
    db: Session = Depends(get_db),
):
    intake = _get_or_404(Intake, intake_id, db)

    if body.responsible_member_id is not None:
        member = db.get(TeamMember, body.responsible_member_id)
        if not member:
            raise HTTPException(status_code=404, detail="TeamMember not found")

    intake.responsible_member_id = body.responsible_member_id

    connection = db.get(IntegrationConnection, intake.integration_connection_id) if intake.integration_connection_id else None
    if connection:
        _sync_additional_fields_to_ado(intake, connection, db)

    db.commit()
    db.refresh(intake)
    return _serialize_intake(intake)


@router.post("/{intake_id}/set-state", response_model=IntakeOut, status_code=status.HTTP_200_OK)
def set_intake_state(
    intake_id: str,
    body: IntakeStateUpdateBody,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    intake = _get_or_404(Intake, intake_id, db)
    current_state = intake.ado_state
    _ensure_valid_transition(current_state, body.ado_state)

    intake.last_transition_from_state = current_state
    intake.ado_state = body.ado_state
    if body.triage_notes is not None:
        intake.triage_notes = body.triage_notes
    _apply_state_policy(intake, body.ado_state)

    connection = db.get(IntegrationConnection, intake.integration_connection_id) if intake.integration_connection_id else None
    if connection:
        _sync_additional_fields_to_ado(intake, connection, db)
    _sync_intake_state_to_ado(intake, db, current_user)

    db.commit()
    db.refresh(intake)
    return _serialize_intake(intake)


@router.post("/{intake_id}/dismiss", response_model=IntakeOut, status_code=status.HTTP_200_OK)
def dismiss_intake(
    intake_id: str,
    body: IntakeDismissBody,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    intake = _get_or_404(Intake, intake_id, db)
    current_state = intake.ado_state
    _ensure_valid_transition(current_state, body.ado_state)

    intake.last_transition_from_state = current_state
    intake.processing_stage = IntakeProcessingStage.dismissed
    intake.decision_status = body.decision_status
    intake.dismissed_reason = body.dismissed_reason
    intake.triage_notes = body.triage_notes
    intake.ado_state = body.ado_state

    connection = db.get(IntegrationConnection, intake.integration_connection_id) if intake.integration_connection_id else None
    if connection:
        _sync_additional_fields_to_ado(intake, connection, db)
    _sync_intake_state_to_ado(intake, db, current_user)

    db.commit()
    db.refresh(intake)
    return _serialize_intake(intake)


@router.post("/{intake_id}/link-opportunity", response_model=IntakeOut, status_code=status.HTTP_200_OK)
def link_intake_opportunity(intake_id: str, body: IntakeLinkOpportunityBody, db: Session = Depends(get_db)):
    intake = _get_or_404(Intake, intake_id, db)
    opportunity = _get_or_404(Opportunity, body.opportunity_id, db)

    if intake.product_id != opportunity.product_id:
        raise HTTPException(status_code=400, detail="Intake and Opportunity must belong to the same product")

    intake.opportunity_id = opportunity.id
    intake.processing_stage = IntakeProcessingStage.opportunity
    intake.decision_status = IntakeDecisionStatus.linked_to_opportunity
    db.commit()
    db.refresh(intake)
    return _serialize_intake(intake)


@router.post("/{intake_id}/link-roadmap-item", response_model=IntakeOut, status_code=status.HTTP_200_OK)
def link_intake_roadmap_item(
    intake_id: str,
    body: IntakeLinkRoadmapItemBody,
    db: Session = Depends(get_db),
):
    intake = _get_or_404(Intake, intake_id, db)
    roadmap_item = _get_or_404(RoadmapItem, body.roadmap_item_id, db)

    _link_existing_roadmap_item(intake, roadmap_item, db, current_user=None, convert_ado_state=False)

    db.commit()
    db.refresh(intake)
    return _serialize_intake(intake)


@router.post("/{intake_id}/create-opportunity", response_model=IntakeOut, status_code=status.HTTP_201_CREATED)
def create_opportunity_from_intake(intake_id: str, body: IntakeCreateOpportunityBody, db: Session = Depends(get_db)):
    intake = _get_or_404(Intake, intake_id, db)

    if intake.opportunity_id:
        raise HTTPException(status_code=409, detail="Intake is already linked to an opportunity")

    title = body.title or intake.title
    description = body.description if body.description is not None else intake.description

    opportunity = Opportunity(
        product_id=intake.product_id,
        title=title,
        description=description,
        source_type=OpportunitySourceType.external_demand_system,
        source_system="azure_devops",
        external_reference=intake.ado_work_item_id,
        external_url=intake.ado_url,
        requester_name=_extract_requester_name_from_ado_title(intake.title),
        original_context=intake.description,
        impacted_area_id=body.impacted_area_id,
        responsible_stakeholder_id=body.responsible_stakeholder_id,
        identified_at=body.identified_at,
        status=OpportunityStatus.identified,
        journey_stage=OpportunityJourneyStage.intake,
        lifecycle_status=OpportunityLifecycleStatus.active,
        priority=body.priority,
        received_at=intake.ado_created_date,
    )
    db.add(opportunity)
    db.flush()

    intake.opportunity_id = opportunity.id
    intake.processing_stage = IntakeProcessingStage.opportunity
    intake.decision_status = IntakeDecisionStatus.linked_to_opportunity
    db.commit()
    db.refresh(intake)
    return _serialize_intake(intake)


@router.post("/{intake_id}/create-roadmap-item", response_model=IntakeOut, status_code=status.HTTP_201_CREATED)
def create_roadmap_item_from_intake(
    intake_id: str,
    body: IntakeCreateRoadmapItemBody,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    intake = _get_or_404(Intake, intake_id, db)

    if intake.roadmap_item_id:
        raise HTTPException(status_code=409, detail="Intake is already linked to a roadmap item")

    title = body.title or intake.title
    description = body.description if body.description is not None else intake.description

    resolved_type = _resolve_supported_roadmap_type(db, body.type)

    roadmap_item = RoadmapItem(
        product_id=str(intake.product_id),
        title=title,
        description=description,
        type=resolved_type,
        status=body.status,
        quarter=body.quarter,
        executive_status=body.executive_status,
        executive_summary=f"Criado a partir do Intake ADO #{intake.ado_work_item_id}",
        owner_member_id=body.owner_member_id or intake.responsible_member_id,
        sponsor_stakeholder_id=body.sponsor_stakeholder_id,
        primary_company_area_id=body.primary_company_area_id,
    )
    db.add(roadmap_item)
    db.flush()

    _link_existing_roadmap_item(intake, roadmap_item, db, current_user=current_user, convert_ado_state=True)

    db.commit()
    db.refresh(intake)
    return _serialize_intake(intake)
