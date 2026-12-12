from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field

from app.models.decision import DecisionLinkType, DecisionOutcome, DecisionPriority, DecisionStatus, DecisionType


class DecisionLinkBase(BaseModel):
    entity_type: DecisionLinkType
    entity_id: str
    relationship_type: str = "related_to"
    label: Optional[str] = None
    extra_data: Optional[Dict[str, Any]] = None
    is_primary: bool = False


class DecisionLinkCreate(DecisionLinkBase):
    pass


class DecisionLinkUpdate(BaseModel):
    entity_type: Optional[DecisionLinkType] = None
    entity_id: Optional[str] = None
    relationship_type: Optional[str] = None
    label: Optional[str] = None
    extra_data: Optional[Dict[str, Any]] = None
    is_primary: Optional[bool] = None


class DecisionLinkOut(DecisionLinkBase):
    id: str
    decision_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class DecisionReviewCreate(BaseModel):
    review_type: str = "governance_review"
    reviewer: Optional[str] = None
    status: str = "pending"
    notes: Optional[str] = None
    due_date: Optional[datetime] = None
    reviewed_at: Optional[datetime] = None


class DecisionReviewUpdate(BaseModel):
    review_type: Optional[str] = None
    reviewer: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None
    due_date: Optional[datetime] = None
    reviewed_at: Optional[datetime] = None


class DecisionReviewOut(BaseModel):
    id: str
    decision_id: str
    review_type: str
    reviewer: Optional[str] = None
    status: str
    notes: Optional[str] = None
    due_date: Optional[datetime] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class DecisionVersionOut(BaseModel):
    id: str
    decision_id: str
    version_number: str
    snapshot: Dict[str, Any]
    change_summary: Optional[str] = None
    created_by: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class DecisionCreate(BaseModel):
    product_id: str
    title: str
    context: Optional[str] = None
    decision: Optional[str] = None
    consequences: Optional[str] = None
    status: DecisionStatus = DecisionStatus.draft
    decision_type: DecisionType = DecisionType.product
    decision_outcome: DecisionOutcome = DecisionOutcome.general
    priority: DecisionPriority = DecisionPriority.medium
    impact_level: DecisionPriority = DecisionPriority.medium
    urgency: DecisionPriority = DecisionPriority.medium
    tags: List[str] = Field(default_factory=list)
    alternatives_considered: Optional[str] = None
    rationale: Optional[str] = None
    assumptions: Optional[str] = None
    constraints: Optional[str] = None
    evidence_summary: Optional[str] = None
    owner: Optional[str] = None
    approver: Optional[str] = None
    decision_forum: Optional[str] = None
    decided_by: Optional[str] = None
    decision_date: Optional[datetime] = None
    effective_date: Optional[datetime] = None
    review_date: Optional[datetime] = None
    expiration_date: Optional[datetime] = None
    links: List[DecisionLinkCreate] = Field(default_factory=list)


class DecisionUpdate(BaseModel):
    title: Optional[str] = None
    context: Optional[str] = None
    decision: Optional[str] = None
    consequences: Optional[str] = None
    status: Optional[DecisionStatus] = None
    decision_type: Optional[DecisionType] = None
    decision_outcome: Optional[DecisionOutcome] = None
    priority: Optional[DecisionPriority] = None
    impact_level: Optional[DecisionPriority] = None
    urgency: Optional[DecisionPriority] = None
    tags: Optional[List[str]] = None
    alternatives_considered: Optional[str] = None
    rationale: Optional[str] = None
    assumptions: Optional[str] = None
    constraints: Optional[str] = None
    evidence_summary: Optional[str] = None
    owner: Optional[str] = None
    approver: Optional[str] = None
    decision_forum: Optional[str] = None
    decided_by: Optional[str] = None
    decision_date: Optional[datetime] = None
    effective_date: Optional[datetime] = None
    review_date: Optional[datetime] = None
    expiration_date: Optional[datetime] = None
    links: Optional[List[DecisionLinkCreate]] = None


class DecisionOut(BaseModel):
    id: str
    product_id: str
    title: str
    context: Optional[str] = None
    decision: Optional[str] = None
    consequences: Optional[str] = None
    status: DecisionStatus
    decision_type: DecisionType
    decision_outcome: DecisionOutcome
    priority: DecisionPriority
    impact_level: DecisionPriority
    urgency: DecisionPriority
    tags: List[str] = Field(default_factory=list)
    alternatives_considered: Optional[str] = None
    rationale: Optional[str] = None
    assumptions: Optional[str] = None
    constraints: Optional[str] = None
    evidence_summary: Optional[str] = None
    owner: Optional[str] = None
    approver: Optional[str] = None
    decision_forum: Optional[str] = None
    decided_by: Optional[str] = None
    decision_date: Optional[datetime] = None
    effective_date: Optional[datetime] = None
    review_date: Optional[datetime] = None
    expiration_date: Optional[datetime] = None
    legacy_opportunity_id: Optional[str] = None
    legacy_business_case_id: Optional[str] = None
    links: List[DecisionLinkOut] = Field(default_factory=list)
    reviews: List[DecisionReviewOut] = Field(default_factory=list)
    versions: List[DecisionVersionOut] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
