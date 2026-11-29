import uuid
from datetime import datetime
from enum import Enum

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy import Enum as SAE
from sqlalchemy.dialects.postgresql import JSONB

from app.core.database import Base


class IntakeSyncStatus(str, Enum):
    pending = "pending"
    synced = "synced"
    error = "error"


class IntakeSourceSystem(str, Enum):
    azure_devops = "azure_devops"


class IntakeProcessingStage(str, Enum):
    triage = "triage"
    opportunity = "opportunity"
    roadmap = "roadmap"
    dismissed = "dismissed"


class IntakeDecisionStatus(str, Enum):
    pending_triage = "pending_triage"
    under_review = "under_review"
    linked_to_opportunity = "linked_to_opportunity"
    converted_to_roadmap = "converted_to_roadmap"
    dismissed = "dismissed"
    invalid = "invalid"
    test_record = "test_record"


class IntakeTransitionSyncStatus(str, Enum):
    not_required = "not_required"
    pending = "pending"
    synced = "synced"
    failed = "failed"


class Intake(Base):
    __tablename__ = "intakes"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"), nullable=False, index=True)
    integration_connection_id = Column(String(36), ForeignKey("integration_connections.id", ondelete="SET NULL"), nullable=True, index=True)
    opportunity_id = Column(String(36), ForeignKey("opportunities.id", ondelete="SET NULL"), nullable=True, index=True)
    roadmap_item_id = Column(String(36), ForeignKey("roadmap_items.id", ondelete="SET NULL"), nullable=True, index=True)
    responsible_member_id = Column(Integer, ForeignKey("team_members.member_id", ondelete="SET NULL"), nullable=True, index=True)

    source_system = Column(
        SAE(IntakeSourceSystem, name="intake_source_system", values_callable=lambda enum_cls: [item.value for item in enum_cls]),
        nullable=False,
        default=IntakeSourceSystem.azure_devops,
        index=True,
    )
    sync_status = Column(
        SAE(IntakeSyncStatus, name="intake_sync_status", values_callable=lambda enum_cls: [item.value for item in enum_cls]),
        nullable=False,
        default=IntakeSyncStatus.synced,
        index=True,
    )
    processing_stage = Column(
        SAE(IntakeProcessingStage, name="intake_processing_stage", values_callable=lambda enum_cls: [item.value for item in enum_cls]),
        nullable=False,
        default=IntakeProcessingStage.triage,
        index=True,
    )
    decision_status = Column(
        SAE(IntakeDecisionStatus, name="intake_decision_status", values_callable=lambda enum_cls: [item.value for item in enum_cls]),
        nullable=False,
        default=IntakeDecisionStatus.pending_triage,
        index=True,
    )
    transition_sync_status = Column(
        SAE(IntakeTransitionSyncStatus, name="intake_transition_sync_status", values_callable=lambda enum_cls: [item.value for item in enum_cls]),
        nullable=False,
        default=IntakeTransitionSyncStatus.not_required,
        index=True,
    )

    ado_work_item_id = Column(String(50), nullable=False, index=True)
    ado_work_item_type = Column(String(100), nullable=False)
    title = Column(String(300), nullable=False)
    description = Column(Text, nullable=True)
    ado_state = Column(String(120), nullable=True)
    ado_url = Column(String(500), nullable=True)
    ado_created_date = Column(DateTime, nullable=True)
    ado_changed_date = Column(DateTime, nullable=True)

    triage_notes = Column(Text, nullable=True)
    dismissed_reason = Column(String(100), nullable=True)
    last_transition_from_state = Column(String(120), nullable=True)
    last_transition_to_state = Column(String(120), nullable=True)
    last_transition_actor = Column(String(200), nullable=True)
    last_transition_error = Column(Text, nullable=True)

    raw_payload = Column(JSONB, nullable=False, default=dict)
    is_active = Column(Boolean, nullable=False, default=True)
    last_synced_at = Column(DateTime, nullable=True)
    last_state_synced_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
