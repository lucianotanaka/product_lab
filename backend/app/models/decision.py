import uuid
from datetime import datetime
from enum import Enum

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, String, Text
from sqlalchemy import Enum as SAE
from sqlalchemy.dialects.postgresql import ARRAY, JSONB

from app.core.database import Base


class DecisionStatus(str, Enum):
    draft = "draft"
    proposed = "proposed"
    under_review = "under_review"
    approved = "approved"
    rejected = "rejected"
    implemented = "implemented"
    deprecated = "deprecated"
    superseded = "superseded"
    archived = "archived"


class DecisionType(str, Enum):
    strategic = "strategic"
    tactical = "tactical"
    operational = "operational"
    architecture = "architecture"
    product = "product"
    process = "process"
    financial = "financial"
    compliance = "compliance"
    technology = "technology"
    promotion_gate = "promotion_gate"


class DecisionOutcome(str, Enum):
    general = "general"
    business_case_approved = "business_case_approved"
    business_case_rejected = "business_case_rejected"
    initiative_approved = "initiative_approved"
    initiative_rejected = "initiative_rejected"


class DecisionPriority(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class DecisionLinkType(str, Enum):
    opportunity = "opportunity"
    business_case = "business_case"
    roadmap_item = "roadmap_item"
    requirement = "requirement"
    risk = "risk"
    meeting = "meeting"
    backlog_item = "backlog_item"
    communication = "communication"
    stakeholder = "stakeholder"
    intake = "intake"
    process = "process"
    knowledge_article = "knowledge_article"
    discovery = "discovery"
    product = "product"
    custom = "custom"


class Decision(Base):
    __tablename__ = "decisions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    product_id = Column(String(36), nullable=False, index=True)
    title = Column(String(500), nullable=False)
    context = Column(Text)
    decision = Column(Text)
    consequences = Column(Text)

    status = Column(
        SAE(
            DecisionStatus,
            name="decision_status",
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        default=DecisionStatus.draft,
        nullable=False,
        index=True,
    )
    decision_type = Column(
        SAE(
            DecisionType,
            name="decision_type",
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        default=DecisionType.product,
        nullable=False,
        index=True,
    )
    priority = Column(
        SAE(
            DecisionPriority,
            name="decision_priority",
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        default=DecisionPriority.medium,
        nullable=False,
    )
    impact_level = Column(
        SAE(
            DecisionPriority,
            name="decision_impact_level",
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        default=DecisionPriority.medium,
        nullable=False,
    )
    urgency = Column(
        SAE(
            DecisionPriority,
            name="decision_urgency",
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        default=DecisionPriority.medium,
        nullable=False,
    )

    tags = Column(ARRAY(String), default=list)
    alternatives_considered = Column(Text)
    rationale = Column(Text)
    assumptions = Column(Text)
    constraints = Column(Text)
    evidence_summary = Column(Text)

    owner = Column(String(200), nullable=True)
    approver = Column(String(200), nullable=True)
    decision_forum = Column(String(200), nullable=True)
    decided_by = Column(String(200), nullable=True)
    decision_outcome = Column(
        SAE(
            DecisionOutcome,
            name="decision_outcome",
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        default=DecisionOutcome.general,
        nullable=False,
        index=True,
    )

    decision_date = Column(DateTime, nullable=True)
    effective_date = Column(DateTime, nullable=True)
    review_date = Column(DateTime, nullable=True)
    expiration_date = Column(DateTime, nullable=True)

    legacy_opportunity_id = Column(String(36), ForeignKey("opportunities.id", ondelete="SET NULL"), nullable=True, index=True)
    legacy_business_case_id = Column(
        String(36),
        ForeignKey("discovery_business_cases.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


class DecisionLink(Base):
    __tablename__ = "decision_links"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    decision_id = Column(String(36), ForeignKey("decisions.id", ondelete="CASCADE"), nullable=False, index=True)
    entity_type = Column(
        SAE(
            DecisionLinkType,
            name="decision_link_type",
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        nullable=False,
        index=True,
    )
    entity_id = Column(String(120), nullable=False, index=True)
    relationship_type = Column(String(80), nullable=False, default="related_to")
    label = Column(String(200), nullable=True)
    extra_data = Column("metadata", JSONB, nullable=True)
    is_primary = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


class DecisionReview(Base):
    __tablename__ = "decision_reviews"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    decision_id = Column(String(36), ForeignKey("decisions.id", ondelete="CASCADE"), nullable=False, index=True)
    review_type = Column(String(80), nullable=False, default="governance_review")
    reviewer = Column(String(200), nullable=True)
    status = Column(String(80), nullable=False, default="pending")
    notes = Column(Text)
    due_date = Column(DateTime, nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


class DecisionVersion(Base):
    __tablename__ = "decision_versions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    decision_id = Column(String(36), ForeignKey("decisions.id", ondelete="CASCADE"), nullable=False, index=True)
    version_number = Column(String(40), nullable=False)
    snapshot = Column(JSONB, nullable=False)
    change_summary = Column(Text)
    created_by = Column(String(200), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
