from datetime import datetime
from typing import Optional


from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.discovery import (
    BusinessCaseStatus,
    CharterStatus,
    DiscoveryBusinessCase,
    Opportunity,
    ProjectCharter,
    PromotionDecisionStatus,
    PromotionGateStatus,
)
from app.models.roadmap import RoadmapItem, RoadmapItemStatus, RoadmapItemType
from app.models.decision import Decision, DecisionStatus
from app.models.intake import Intake, IntakeDecisionStatus, IntakeProcessingStage
from app.repositories.base import BaseRepository

router = APIRouter()

ROADMAP_TYPE_DEFAULT = RoadmapItemType.strategic_initiative
ROADMAP_STATUS_DEFAULT = RoadmapItemStatus.planned


def _get_or_404(model, id: str, db: Session):
    obj = BaseRepository(model, db).get(id)
    if not obj:
        raise HTTPException(status_code=404, detail=f"{model.__name__} not found")
    return obj


class BusinessCaseUpsert(BaseModel):
    title: str
    executive_summary: Optional[str] = None
    problem_statement: Optional[str] = None
    current_scenario: Optional[str] = None
    proposed_solution: Optional[str] = None
    expected_benefits: Optional[str] = None
    strategic_alignment: Optional[str] = None
    financial_impact: Optional[str] = None
    estimated_cost: Optional[str] = None
    estimated_effort: Optional[str] = None
    risks_summary: Optional[str] = None
    dependencies_summary: Optional[str] = None
    assumptions: Optional[str] = None
    constraints: Optional[str] = None
    go_no_go_recommendation: Optional[str] = None
    success_metrics: Optional[str] = None
    baseline: Optional[str] = None
    target_outcome: Optional[str] = None
    alternatives_considered: Optional[str] = None
    recommended_option: Optional[str] = None
    why_this_option: Optional[str] = None
    consequence_of_inaction: Optional[str] = None
    cost_of_delay: Optional[str] = None
    key_stakeholders: Optional[str] = None
    critical_dependencies: Optional[str] = None
    dependency_readiness: Optional[str] = None
    risk_mitigation_plan: Optional[str] = None
    contingency_plan: Optional[str] = None
    implementation_horizon: Optional[str] = None
    time_to_value: Optional[str] = None
    decision_rationale: Optional[str] = None
    evidence_strength: Optional[str] = None
    confidence_level: Optional[str] = None
    owner_name: Optional[str] = None
    sponsor_name: Optional[str] = None
    status: BusinessCaseStatus = BusinessCaseStatus.draft
    approved_by: Optional[int] = None


class BusinessCaseOut(BaseModel):
    id: str
    opportunity_id: str
    product_id: int
    title: str
    executive_summary: Optional[str] = None
    problem_statement: Optional[str] = None
    current_scenario: Optional[str] = None
    proposed_solution: Optional[str] = None
    expected_benefits: Optional[str] = None
    strategic_alignment: Optional[str] = None
    financial_impact: Optional[str] = None
    estimated_cost: Optional[str] = None
    estimated_effort: Optional[str] = None
    risks_summary: Optional[str] = None
    dependencies_summary: Optional[str] = None
    assumptions: Optional[str] = None
    constraints: Optional[str] = None
    go_no_go_recommendation: Optional[str] = None
    success_metrics: Optional[str] = None
    baseline: Optional[str] = None
    target_outcome: Optional[str] = None
    alternatives_considered: Optional[str] = None
    recommended_option: Optional[str] = None
    why_this_option: Optional[str] = None
    consequence_of_inaction: Optional[str] = None
    cost_of_delay: Optional[str] = None
    key_stakeholders: Optional[str] = None
    critical_dependencies: Optional[str] = None
    dependency_readiness: Optional[str] = None
    risk_mitigation_plan: Optional[str] = None
    contingency_plan: Optional[str] = None
    implementation_horizon: Optional[str] = None
    time_to_value: Optional[str] = None
    decision_rationale: Optional[str] = None
    evidence_strength: Optional[str] = None
    confidence_level: Optional[str] = None
    owner_name: Optional[str] = None
    sponsor_name: Optional[str] = None
    status: BusinessCaseStatus
    approved_by: Optional[int] = None
    approved_at: Optional[datetime] = None
    created_by: Optional[int] = None
    created_at: datetime
    updated_by: Optional[int] = None
    updated_at: datetime

    class Config:
        from_attributes = True


class ProjectCharterUpsert(BaseModel):
    business_case_id: Optional[str] = None
    roadmap_item_id: Optional[str] = None
    project_name: str
    project_purpose: Optional[str] = None
    problem_statement: Optional[str] = None
    business_objective: Optional[str] = None
    objectives: Optional[str] = None
    expected_outcomes: Optional[str] = None
    scope_in: Optional[str] = None
    scope_out: Optional[str] = None
    out_of_scope: Optional[str] = None
    benefited_areas: Optional[str] = None
    impacted_stakeholders: Optional[str] = None
    key_stakeholders: Optional[str] = None
    success_criteria: Optional[str] = None
    success_measures: Optional[str] = None
    high_level_requirements: Optional[str] = None
    major_deliverables: Optional[str] = None
    high_level_timeline: Optional[str] = None
    execution_approach: Optional[str] = None
    budget_summary: Optional[str] = None
    risks_summary: Optional[str] = None
    key_dependencies: Optional[str] = None
    key_restrictions: Optional[str] = None
    assumptions_constraints: Optional[str] = None
    sponsor_name: Optional[str] = None
    project_manager_name: Optional[str] = None
    status: CharterStatus = CharterStatus.draft
    charter_completion_status: Optional[str] = None
    approved_by: Optional[int] = None


class ProjectCharterOut(BaseModel):
    id: str
    business_case_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    roadmap_item_id: Optional[str] = None
    product_id: int
    project_name: str
    project_purpose: Optional[str] = None
    problem_statement: Optional[str] = None
    business_objective: Optional[str] = None
    objectives: Optional[str] = None
    expected_outcomes: Optional[str] = None
    scope_in: Optional[str] = None
    scope_out: Optional[str] = None
    out_of_scope: Optional[str] = None
    benefited_areas: Optional[str] = None
    impacted_stakeholders: Optional[str] = None
    key_stakeholders: Optional[str] = None
    success_criteria: Optional[str] = None
    success_measures: Optional[str] = None
    high_level_requirements: Optional[str] = None
    major_deliverables: Optional[str] = None
    high_level_timeline: Optional[str] = None
    execution_approach: Optional[str] = None
    budget_summary: Optional[str] = None
    risks_summary: Optional[str] = None
    key_dependencies: Optional[str] = None
    key_restrictions: Optional[str] = None
    assumptions_constraints: Optional[str] = None
    sponsor_name: Optional[str] = None
    project_manager_name: Optional[str] = None
    status: CharterStatus
    charter_completion_status: Optional[str] = None
    approved_by: Optional[int] = None
    approved_at: Optional[datetime] = None
    created_by: Optional[int] = None
    created_at: datetime
    updated_by: Optional[int] = None
    updated_at: datetime

    class Config:
        from_attributes = True

    @classmethod
    def model_validate(cls, obj, **kwargs):
        data = super().model_validate(obj, **kwargs)
        stakeholder_text = getattr(obj, "key_stakeholders", None)
        if not data.impacted_stakeholders:
          data.impacted_stakeholders = stakeholder_text
        if not data.key_stakeholders:
          data.key_stakeholders = stakeholder_text
        return data


@router.get("/opportunities/{opp_id}/business-case", response_model=Optional[BusinessCaseOut])
def get_business_case(opp_id: str, db: Session = Depends(get_db)):
    _get_or_404(Opportunity, opp_id, db)
    return (
        db.query(DiscoveryBusinessCase)
        .filter(
            DiscoveryBusinessCase.opportunity_id == opp_id,
            DiscoveryBusinessCase.is_deleted == False,
        )
        .first()
    )


@router.put("/opportunities/{opp_id}/business-case", response_model=BusinessCaseOut)
def upsert_business_case(opp_id: str, body: BusinessCaseUpsert, db: Session = Depends(get_db)):
    opp = _get_or_404(Opportunity, opp_id, db)
    obj = (
        db.query(DiscoveryBusinessCase)
        .filter(
            DiscoveryBusinessCase.opportunity_id == opp_id,
            DiscoveryBusinessCase.is_deleted == False,
        )
        .first()
    )
    data = body.model_dump()
    approved_at = datetime.utcnow() if data.get("status") == BusinessCaseStatus.approved else None
    if obj:
        for k, v in data.items():
            setattr(obj, k, v)
        obj.approved_at = approved_at
        db.commit()
        db.refresh(obj)
        return obj

    obj = DiscoveryBusinessCase(
        opportunity_id=opp_id,
        product_id=opp.product_id,
        approved_at=approved_at,
        **data,
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.get("/opportunities/{opp_id}/project-charter", response_model=Optional[ProjectCharterOut])
def get_project_charter_by_opportunity(opp_id: str, db: Session = Depends(get_db)):
    _get_or_404(Opportunity, opp_id, db)
    return (
        db.query(ProjectCharter)
        .filter(ProjectCharter.opportunity_id == opp_id, ProjectCharter.is_deleted == False)
        .first()
    )


@router.put("/opportunities/{opp_id}/project-charter", response_model=ProjectCharterOut)
def upsert_project_charter_for_opportunity(
    opp_id: str, body: ProjectCharterUpsert, db: Session = Depends(get_db)
):
    opp = _get_or_404(Opportunity, opp_id, db)
    if body.business_case_id:
        bc = _get_or_404(DiscoveryBusinessCase, body.business_case_id, db)
        if bc.opportunity_id != opp_id:
            raise HTTPException(status_code=400, detail="Business case does not belong to this opportunity")
    if body.roadmap_item_id:
        roadmap = _get_or_404(RoadmapItem, body.roadmap_item_id, db)
        if str(roadmap.product_id) != str(opp.product_id):
            raise HTTPException(status_code=400, detail="Roadmap item belongs to another product")

    obj = (
        db.query(ProjectCharter)
        .filter(ProjectCharter.opportunity_id == opp_id, ProjectCharter.is_deleted == False)
        .first()
    )
    data = body.model_dump()
    impacted_stakeholders = data.pop("impacted_stakeholders", None)
    if impacted_stakeholders is not None and not data.get("key_stakeholders"):
        data["key_stakeholders"] = impacted_stakeholders
    data.pop("charter_completion_status", None)
    approved_at = datetime.utcnow() if data.get("status") == CharterStatus.approved else None
    if obj:
        for k, v in data.items():
            setattr(obj, k, v)
        obj.approved_at = approved_at
        db.commit()
        db.refresh(obj)
        return obj

    obj = ProjectCharter(
        opportunity_id=opp_id,
        product_id=opp.product_id,
        approved_at=approved_at,
        **data,
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.get("/roadmap/{roadmap_item_id}/project-charter", response_model=Optional[ProjectCharterOut])
def get_project_charter_by_roadmap(roadmap_item_id: str, db: Session = Depends(get_db)):
    _get_or_404(RoadmapItem, roadmap_item_id, db)
    return (
        db.query(ProjectCharter)
        .filter(
            ProjectCharter.roadmap_item_id == roadmap_item_id,
            ProjectCharter.is_deleted == False,
        )
        .first()
    )


@router.put("/roadmap/{roadmap_item_id}/project-charter", response_model=ProjectCharterOut)
def upsert_project_charter_for_roadmap(
    roadmap_item_id: str, body: ProjectCharterUpsert, db: Session = Depends(get_db)
):
    roadmap = _get_or_404(RoadmapItem, roadmap_item_id, db)
    if body.business_case_id:
        _get_or_404(DiscoveryBusinessCase, body.business_case_id, db)
    obj = (
        db.query(ProjectCharter)
        .filter(
            ProjectCharter.roadmap_item_id == roadmap_item_id,
            ProjectCharter.is_deleted == False,
        )
        .first()
    )
    data = body.model_dump()
    impacted_stakeholders = data.pop("impacted_stakeholders", None)
    if impacted_stakeholders is not None and not data.get("key_stakeholders"):
        data["key_stakeholders"] = impacted_stakeholders
    data.pop("charter_completion_status", None)
    approved_at = datetime.utcnow() if data.get("status") == CharterStatus.approved else None
    if obj:
        for k, v in data.items():
            setattr(obj, k, v)
        obj.approved_at = approved_at
        db.commit()
        db.refresh(obj)
        return obj

    obj = ProjectCharter(
        roadmap_item_id=roadmap_item_id,
        product_id=int(roadmap.product_id),
        approved_at=approved_at,
        **data,
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


class ForwardToRoadmapIn(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    quarter: Optional[str] = None
    item_type: RoadmapItemType = ROADMAP_TYPE_DEFAULT
    roadmap_status: RoadmapItemStatus = ROADMAP_STATUS_DEFAULT
    roadmap_item_id: Optional[str] = None


class PromotionGateReadinessOut(BaseModel):
    eligible: bool
    promotion_gate_status: str
    promotion_decision_status: str
    business_case_approved: bool
    approved_decision_id: Optional[str] = None
    charter_exists: bool
    charter_complete: bool
    charter_completion_status: Optional[str] = None
    intake_origin: bool
    blockers: list[str]
    recommended_title: Optional[str] = None
    recommended_description: Optional[str] = None


class ForwardToRoadmapOut(BaseModel):
    opportunity_id: str
    roadmap_item_id: str
    roadmap_title: str
    opportunity_status: str
    journey_stage: str
    lifecycle_status: str
    promotion_gate_status: str
    promotion_decision_status: str
    approved_decision_id: Optional[str] = None


def _has_text(value: Optional[str]) -> bool:
    return bool(value and value.strip())


def _is_charter_complete(project_charter: Optional[ProjectCharter]) -> tuple[bool, str]:
    if not project_charter:
        return False, "missing"

    required_values = [
        project_charter.project_name,
        project_charter.business_objective,
        project_charter.scope_in,
        project_charter.success_criteria,
    ]
    complete = all(_has_text(value) for value in required_values)
    completion_status = "completed" if complete else "draft"
    return complete, completion_status


def _get_latest_approved_promotion_decision(opp: Opportunity, business_case: Optional[DiscoveryBusinessCase], db: Session) -> Optional[Decision]:
    query = db.query(Decision).filter(
        Decision.legacy_opportunity_id == opp.id,
        Decision.status == DecisionStatus.approved,
    )
    if business_case:
        query = query.filter(Decision.legacy_business_case_id == business_case.id)
    decisions = query.order_by(Decision.decision_date.desc().nullslast(), Decision.created_at.desc()).all()
    for item in decisions:
        tags = {str(tag).strip().lower() for tag in (item.tags or []) if str(tag).strip()}
        if "initiative_approved" in tags or "promotion_gate" in tags or "business_case_approved" in tags:
            return item
    return decisions[0] if decisions else None


def _build_promotion_gate_readiness(
    opp: Opportunity,
    business_case: Optional[DiscoveryBusinessCase],
    project_charter: Optional[ProjectCharter],
    db: Session,
) -> PromotionGateReadinessOut:
    blockers: list[str] = []
    business_case_approved = bool(business_case and business_case.status == BusinessCaseStatus.approved)
    approved_decision = _get_latest_approved_promotion_decision(opp, business_case, db)
    charter_complete, charter_completion_status = _is_charter_complete(project_charter)

    if opp.status == "forwarded_to_roadmap" or opp.initiative_roadmap_item_id:
        promotion_gate_status = PromotionGateStatus.promoted.value
    elif business_case_approved and approved_decision and charter_complete:
        promotion_gate_status = PromotionGateStatus.ready.value
    elif business_case_approved or project_charter:
        promotion_gate_status = PromotionGateStatus.in_review.value
    else:
        promotion_gate_status = PromotionGateStatus.not_started.value

    if not business_case:
        blockers.append("Business Case é obrigatório para formalizar a iniciativa.")
    elif not business_case_approved:
        blockers.append("Business Case precisa estar aprovado no Decide.")
    if not approved_decision:
        blockers.append("É necessária uma decisão aprovada vinculada à oportunidade para autorizar a iniciativa.")
    if not project_charter:
        blockers.append("Lean Project Charter precisa ser criado antes da promoção.")
    elif not charter_complete:
        blockers.append("Lean Project Charter está incompleto. Preencha Nome, Objetivo de Negócio, Escopo In e Critério de Sucesso.")

    description_parts = [
        project_charter.project_purpose if project_charter else None,
        business_case.executive_summary if business_case else None,
        opp.description,
    ]
    recommended_description = next((part for part in description_parts if _has_text(part)), None)

    return PromotionGateReadinessOut(
        eligible=not blockers,
        promotion_gate_status=promotion_gate_status,
        promotion_decision_status=(PromotionDecisionStatus.approved.value if approved_decision else PromotionDecisionStatus.pending.value),
        business_case_approved=business_case_approved,
        approved_decision_id=approved_decision.id if approved_decision else None,
        charter_exists=project_charter is not None,
        charter_complete=charter_complete,
        charter_completion_status=charter_completion_status,
        intake_origin=bool(str(opp.source_type or "") == "external_demand_system"),
        blockers=blockers,
        recommended_title=(project_charter.project_name if project_charter and _has_text(project_charter.project_name) else (business_case.title if business_case else opp.title)),
        recommended_description=recommended_description,
    )


@router.get("/opportunities/{opp_id}/promotion-gate", response_model=PromotionGateReadinessOut)
def get_promotion_gate_readiness(opp_id: str, db: Session = Depends(get_db)):
    opp = _get_or_404(Opportunity, opp_id, db)
    business_case = (
        db.query(DiscoveryBusinessCase)
        .filter(
            DiscoveryBusinessCase.opportunity_id == opp_id,
            DiscoveryBusinessCase.is_deleted == False,
        )
        .first()
    )
    project_charter = (
        db.query(ProjectCharter)
        .filter(
            ProjectCharter.opportunity_id == opp_id,
            ProjectCharter.is_deleted == False,
        )
        .first()
    )

    readiness = _build_promotion_gate_readiness(opp, business_case, project_charter, db)
    opp.promotion_gate_status = readiness.promotion_gate_status
    opp.promotion_decision_status = readiness.promotion_decision_status
    opp.promotion_ready_at = datetime.utcnow() if readiness.eligible else None
    opp.promotion_blockers = "\n".join(readiness.blockers) if readiness.blockers else None
    opp.approved_decision_id = readiness.approved_decision_id
    if project_charter:
        project_charter.charter_completion_status = readiness.charter_completion_status or "draft"
    db.commit()
    return readiness


@router.post("/opportunities/{opp_id}/forward-to-roadmap", response_model=ForwardToRoadmapOut, status_code=status.HTTP_201_CREATED)
def forward_opportunity_to_roadmap(
    opp_id: str,
    body: ForwardToRoadmapIn,
    db: Session = Depends(get_db),
):
    opp = _get_or_404(Opportunity, opp_id, db)

    business_case = (
        db.query(DiscoveryBusinessCase)
        .filter(
            DiscoveryBusinessCase.opportunity_id == opp_id,
            DiscoveryBusinessCase.is_deleted == False,
        )
        .first()
    )
    project_charter = (
        db.query(ProjectCharter)
        .filter(
            ProjectCharter.opportunity_id == opp_id,
            ProjectCharter.is_deleted == False,
        )
        .first()
    )

    readiness = _build_promotion_gate_readiness(opp, business_case, project_charter, db)
    if not readiness.eligible:
        raise HTTPException(status_code=409, detail=" | ".join(readiness.blockers))

    if body.roadmap_item_id:
        roadmap_item = _get_or_404(RoadmapItem, body.roadmap_item_id, db)
        if str(roadmap_item.product_id) != str(opp.product_id):
            raise HTTPException(status_code=400, detail="Roadmap item belongs to another product")
    else:
        title = (
            body.title
            or readiness.recommended_title
            or opp.title
        )
        description = body.description or readiness.recommended_description

        roadmap_item = RoadmapItem(
            product_id=str(opp.product_id),
            title=title,
            description=description,
            type=body.item_type,
            status=body.roadmap_status,
            quarter=body.quarter,
            executive_summary=business_case.executive_summary if business_case else None,
            executive_risk_dependency=business_case.risks_summary if business_case else None,
            executive_next_step="Definir backlog inicial da iniciativa a partir do Lean Project Charter.",
            executive_owner_name=project_charter.project_manager_name if project_charter else None,
        )
        db.add(roadmap_item)
        db.flush()

    project_charter.roadmap_item_id = roadmap_item.id
    project_charter.business_case_id = business_case.id if business_case else project_charter.business_case_id
    project_charter.charter_completion_status = readiness.charter_completion_status or "completed"
    if project_charter.status == CharterStatus.draft:
        project_charter.status = CharterStatus.approved

    opp.status = "forwarded_to_roadmap"
    opp.journey_stage = "decide"
    opp.lifecycle_status = "active"
    opp.initiative_roadmap_item_id = roadmap_item.id
    opp.approved_decision_id = readiness.approved_decision_id
    opp.promotion_gate_status = PromotionGateStatus.promoted.value
    opp.promotion_decision_status = PromotionDecisionStatus.approved.value
    opp.promotion_ready_at = opp.promotion_ready_at or datetime.utcnow()
    opp.promotion_decided_at = datetime.utcnow()
    opp.promotion_blockers = None

    intake = (
        db.query(Intake)
        .filter(Intake.opportunity_id == opp.id)
        .order_by(Intake.created_at.desc())
        .first()
    )
    if intake:
        intake.roadmap_item_id = roadmap_item.id
        intake.processing_stage = IntakeProcessingStage.roadmap
        intake.decision_status = IntakeDecisionStatus.converted_to_roadmap

    db.commit()
    db.refresh(roadmap_item)
    db.refresh(opp)
    db.refresh(project_charter)

    return ForwardToRoadmapOut(
        opportunity_id=opp.id,
        roadmap_item_id=roadmap_item.id,
        roadmap_title=roadmap_item.title,
        opportunity_status=opp.status.value if hasattr(opp.status, "value") else str(opp.status),
        journey_stage=opp.journey_stage.value if hasattr(opp.journey_stage, "value") else str(opp.journey_stage),
        lifecycle_status=opp.lifecycle_status.value if hasattr(opp.lifecycle_status, "value") else str(opp.lifecycle_status),
        promotion_gate_status=opp.promotion_gate_status.value if hasattr(opp.promotion_gate_status, "value") else str(opp.promotion_gate_status),
        promotion_decision_status=opp.promotion_decision_status.value if hasattr(opp.promotion_decision_status, "value") else str(opp.promotion_decision_status),
        approved_decision_id=opp.approved_decision_id,
    )
