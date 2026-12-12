from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.decision import Decision, DecisionLink, DecisionReview, DecisionVersion, DecisionStatus, DecisionOutcome, DecisionType
from app.schemas.common import Paginated
from app.schemas.decision import (
    DecisionCreate,
    DecisionLinkCreate,
    DecisionLinkOut,
    DecisionLinkUpdate,
    DecisionOut,
    DecisionReviewCreate,
    DecisionReviewOut,
    DecisionReviewUpdate,
    DecisionUpdate,
    DecisionVersionOut,
)

router = APIRouter()


def _serialize_decision(decision: Decision, db: Session) -> DecisionOut:
    links = (
        db.query(DecisionLink)
        .filter(DecisionLink.decision_id == decision.id)
        .order_by(DecisionLink.is_primary.desc(), DecisionLink.created_at.asc())
        .all()
    )
    reviews = (
        db.query(DecisionReview)
        .filter(DecisionReview.decision_id == decision.id)
        .order_by(DecisionReview.created_at.desc())
        .all()
    )
    versions = (
        db.query(DecisionVersion)
        .filter(DecisionVersion.decision_id == decision.id)
        .order_by(DecisionVersion.created_at.desc())
        .all()
    )
    payload = {
        **decision.__dict__,
        "links": links,
        "reviews": reviews,
        "versions": versions,
    }
    payload.pop("_sa_instance_state", None)
    return DecisionOut.model_validate(payload)


def _decision_snapshot(decision: Decision, db: Session) -> Dict[str, Any]:
    serialized = _serialize_decision(decision, db)
    return serialized.model_dump(mode="json")


def _create_version(decision: Decision, db: Session, summary: str, created_by: Optional[str] = None) -> DecisionVersion:
    existing_versions = db.query(DecisionVersion).filter(DecisionVersion.decision_id == decision.id).count()
    version = DecisionVersion(
        decision_id=decision.id,
        version_number=f"v{existing_versions + 1}",
        snapshot=_decision_snapshot(decision, db),
        change_summary=summary,
        created_by=created_by,
    )
    db.add(version)
    db.flush()
    return version


def _replace_links(decision_id: str, links: list[DecisionLinkCreate], db: Session) -> None:
    db.query(DecisionLink).filter(DecisionLink.decision_id == decision_id).delete()
    for link in links:
        db.add(DecisionLink(decision_id=decision_id, **link.model_dump()))


def _link_option(id_value: Any, label: Optional[str], entity_type: str) -> dict[str, str]:
    return {
        "id": str(id_value),
        "label": label or f"{entity_type}:{id_value}",
    }


def _safe_int(value: Optional[str]) -> Optional[int]:
    if not value:
        return None
    try:
        return int(value)
    except (ValueError, TypeError):
        return None


def _normalize_promotion_payload(data: Dict[str, Any]) -> Dict[str, Any]:
    decision_outcome = data.get("decision_outcome")
    decision_type = data.get("decision_type")
    tags = list(data.get("tags") or [])

    if decision_outcome in {
        DecisionOutcome.business_case_approved,
        DecisionOutcome.business_case_rejected,
        DecisionOutcome.initiative_approved,
        DecisionOutcome.initiative_rejected,
    }:
        data["decision_type"] = DecisionType.promotion_gate
        if decision_outcome not in tags:
            tags.append(decision_outcome.value if hasattr(decision_outcome, "value") else str(decision_outcome))
    elif decision_type == DecisionType.promotion_gate and decision_outcome == DecisionOutcome.general:
        if "promotion_gate" not in tags:
            tags.append("promotion_gate")

    data["tags"] = tags
    return data


@router.get("/link-options")
def list_decision_link_options(
    product_id: Optional[str] = None,
    entity_type: Optional[str] = None,
    db: Session = Depends(get_db),
):
    options: dict[str, list[dict[str, str]]] = {}
    pid_int = _safe_int(product_id)

    if entity_type in (None, "opportunity", "discovery"):
        try:
            from app.models.discovery import Opportunity
            q = db.query(Opportunity)
            if pid_int is not None:
                q = q.filter(Opportunity.product_id == pid_int)
            rows = q.order_by(Opportunity.title.asc()).limit(200).all()
            mapped = [_link_option(row.id, row.title, "opportunity") for row in rows]
            options["opportunity"] = mapped
            options["discovery"] = mapped
        except Exception:
            options.setdefault("opportunity", [])
            options.setdefault("discovery", [])

    if entity_type in (None, "business_case"):
        try:
            from app.models.discovery import DiscoveryBusinessCase
            q = db.query(DiscoveryBusinessCase)
            if pid_int is not None:
                q = q.filter(DiscoveryBusinessCase.product_id == pid_int)
            rows = q.order_by(DiscoveryBusinessCase.title.asc()).limit(200).all()
            options["business_case"] = [_link_option(row.id, row.title, "business_case") for row in rows]
        except Exception:
            options["business_case"] = []

    if entity_type in (None, "roadmap_item"):
        try:
            from app.models.roadmap import RoadmapItem
            q = db.query(RoadmapItem)
            if product_id:
                q = q.filter(RoadmapItem.product_id == str(product_id))
            rows = q.order_by(RoadmapItem.title.asc()).limit(200).all()
            options["roadmap_item"] = [_link_option(row.id, row.title, "roadmap_item") for row in rows]
        except Exception:
            options["roadmap_item"] = []

    if entity_type in (None, "requirement"):
        try:
            from app.models.requirement import Requirement
            q = db.query(Requirement)
            if pid_int is not None:
                q = q.filter(Requirement.product_id == pid_int)
            rows = q.order_by(Requirement.title.asc()).limit(200).all()
            options["requirement"] = [
                _link_option(row.id, f"{row.code} — {row.title}" if getattr(row, "code", None) else row.title, "requirement")
                for row in rows
            ]
        except Exception:
            options["requirement"] = []

    if entity_type in (None, "risk"):
        try:
            from app.models.risk import Risk
            q = db.query(Risk)
            if product_id:
                q = q.filter(Risk.product_id == str(product_id))
            rows = q.order_by(Risk.title.asc()).limit(200).all()
            options["risk"] = [_link_option(row.id, row.title, "risk") for row in rows]
        except Exception:
            options["risk"] = []

    if entity_type in (None, "meeting"):
        try:
            from app.models.meeting import Meeting
            q = db.query(Meeting)
            if pid_int is not None:
                q = q.filter(Meeting.product_id == pid_int)
            rows = q.order_by(Meeting.title.asc()).limit(200).all()
            options["meeting"] = [_link_option(row.id, row.title, "meeting") for row in rows]
        except Exception:
            options["meeting"] = []

    if entity_type in (None, "backlog_item"):
        try:
            from app.models.backlog import BacklogItem
            q = db.query(BacklogItem)
            if pid_int is not None:
                q = q.filter(BacklogItem.product_id == pid_int)
            rows = q.order_by(BacklogItem.title.asc()).limit(200).all()
            options["backlog_item"] = [_link_option(row.item_id, row.title, "backlog_item") for row in rows]
        except Exception:
            options["backlog_item"] = []

    if entity_type in (None, "communication"):
        try:
            from app.models.communication import Communication
            q = db.query(Communication)
            if pid_int is not None:
                q = q.filter(Communication.product_id == pid_int)
            rows = q.order_by(Communication.name.asc()).limit(200).all()
            options["communication"] = [_link_option(row.communication_id, row.name, "communication") for row in rows]
        except Exception:
            options["communication"] = []

    if entity_type in (None, "stakeholder"):
        try:
            from app.models.stakeholder import Stakeholder, StakeholderProduct
            q = db.query(Stakeholder)
            if pid_int is not None:
                q = q.join(StakeholderProduct, StakeholderProduct.stakeholder_id == Stakeholder.stakeholder_id).filter(
                    StakeholderProduct.product_id == pid_int
                )
            rows = q.order_by(Stakeholder.full_name.asc()).limit(200).all()
            options["stakeholder"] = [_link_option(row.stakeholder_id, row.full_name, "stakeholder") for row in rows]
        except Exception:
            options["stakeholder"] = []

    if entity_type in (None, "intake"):
        try:
            from app.models.intake import Intake
            q = db.query(Intake)
            if pid_int is not None:
                q = q.filter(Intake.product_id == pid_int)
            rows = q.order_by(Intake.title.asc()).limit(200).all()
            options["intake"] = [
                _link_option(row.id, f"ADO #{row.ado_work_item_id} — {row.title}", "intake")
                for row in rows
            ]
        except Exception:
            options["intake"] = []

    if entity_type in (None, "process"):
        try:
            from app.models.process_mapping import Process
            q = db.query(Process)
            if pid_int is not None:
                q = q.filter(Process.product_id == pid_int)
            rows = q.order_by(Process.name.asc()).limit(200).all()
            options["process"] = [_link_option(row.id, row.name, "process") for row in rows]
        except Exception:
            options["process"] = []

    if entity_type in (None, "knowledge_article"):
        try:
            from app.models.knowledge import KnowledgeArticle
            q = db.query(KnowledgeArticle)
            if pid_int is not None:
                q = q.filter(KnowledgeArticle.product_id == pid_int)
            rows = q.order_by(KnowledgeArticle.title.asc()).limit(200).all()
            options["knowledge_article"] = [_link_option(row.article_id, row.title, "knowledge_article") for row in rows]
        except Exception:
            options["knowledge_article"] = []

    if entity_type in (None, "product"):
        try:
            from app.models.product import Product
            q = db.query(Product)
            rows = q.order_by(Product.name.asc()).limit(200).all()
            options["product"] = [_link_option(row.product_id, row.name, "product") for row in rows]
        except Exception:
            options["product"] = []

    relation_options = {
        "opportunity": ["origin", "related_to", "supports", "drives"],
        "discovery": ["origin", "related_to", "supports", "drives"],
        "business_case": ["supports", "derived_from", "related_to"],
        "roadmap_item": ["drives", "blocks", "related_to"],
        "requirement": ["impacts", "supports", "related_to"],
        "risk": ["mitigates", "depends_on", "related_to"],
        "meeting": ["references", "decided_in", "related_to"],
        "backlog_item": ["drives", "related_to", "depends_on"],
        "communication": ["references", "supports", "related_to"],
        "stakeholder": ["owned_by", "approved_by", "consulted_with", "related_to"],
        "intake": ["origin", "derived_from", "related_to"],
        "process": ["impacts", "supports", "related_to"],
        "knowledge_article": ["references", "derived_from", "related_to"],
        "product": ["impacts", "related_to", "supports"],
        "custom": ["related_to"],
    }

    return {
        "options": options if entity_type is None else options.get(entity_type, []),
        "relationship_types": relation_options if entity_type is None else relation_options.get(entity_type, ["related_to"]),
    }


@router.get("/reviewer-options")
def list_decision_reviewer_options(
    product_id: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """Returns people from both stakeholders (of the product) and team members (of the product)
    so that the reviewer field can be a guided select instead of free text."""
    pid_int = _safe_int(product_id)
    reviewers: list[dict[str, str]] = []

    try:
        from app.models.stakeholder import Stakeholder, StakeholderProduct
        q = db.query(Stakeholder)
        if pid_int is not None:
            q = q.join(StakeholderProduct, StakeholderProduct.stakeholder_id == Stakeholder.stakeholder_id).filter(
                StakeholderProduct.product_id == pid_int
            )
        rows = q.order_by(Stakeholder.full_name.asc()).limit(200).all()
        for row in rows:
            reviewers.append({
                "id": f"stakeholder:{row.stakeholder_id}",
                "name": row.full_name,
                "group": "stakeholder",
            })
    except Exception:
        pass

    try:
        from app.models.team_member import TeamMember, TeamMemberProduct
        q = db.query(TeamMember).filter(TeamMember.is_active == True)
        if pid_int is not None:
            q = q.join(TeamMemberProduct, TeamMemberProduct.member_id == TeamMember.member_id).filter(
                TeamMemberProduct.product_id == pid_int,
                TeamMemberProduct.is_active == True,
            )
        rows = q.order_by(TeamMember.full_name.asc()).limit(200).all()
        seen_names = {r["name"].lower() for r in reviewers}
        for row in rows:
            if row.full_name.lower() not in seen_names:
                reviewers.append({
                    "id": f"team:{row.member_id}",
                    "name": row.full_name,
                    "group": "team",
                })
    except Exception:
        pass

    return reviewers


@router.get("", response_model=Paginated)
def list_decisions(
    page: int = 1,
    size: int = 20,
    product_id: Optional[str] = None,
    status: Optional[DecisionStatus] = None,
    entity_type: Optional[str] = Query(default=None),
    entity_id: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(Decision)
    if product_id:
        q = q.filter(Decision.product_id == product_id)
    if status:
        q = q.filter(Decision.status == status)
    if entity_type and entity_id:
        q = q.join(DecisionLink, DecisionLink.decision_id == Decision.id).filter(
            DecisionLink.entity_type == entity_type,
            DecisionLink.entity_id == entity_id,
        )

    total = q.count()
    items = (
        q.order_by(Decision.updated_at.desc(), Decision.created_at.desc())
        .offset((page - 1) * size)
        .limit(size)
        .all()
    )
    return {
        "total": total,
        "page": page,
        "size": size,
        "items": [_serialize_decision(item, db) for item in items],
    }


@router.post("", response_model=DecisionOut, status_code=status.HTTP_201_CREATED)
def create_decision(body: DecisionCreate, db: Session = Depends(get_db)):
    data = _normalize_promotion_payload(body.model_dump(exclude={"links"}))
    decision = Decision(**data)
    db.add(decision)
    db.flush()

    if body.links:
        _replace_links(decision.id, body.links, db)
    _create_version(decision, db, "Initial version", body.decided_by or body.owner)

    db.commit()
    db.refresh(decision)
    return _serialize_decision(decision, db)


@router.get("/{id}", response_model=DecisionOut)
def get_decision(id: str, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")
    return _serialize_decision(obj, db)


@router.patch("/{id}", response_model=DecisionOut)
def update_decision(id: str, body: DecisionUpdate, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")

    data = _normalize_promotion_payload(body.model_dump(exclude_unset=True, exclude={"links"}))
    for key, value in data.items():
        setattr(obj, key, value)

    if body.links is not None:
        _replace_links(obj.id, body.links, db)

    actor = data.get("decided_by") or data.get("owner") or obj.decided_by or obj.owner
    _create_version(obj, db, "Decision updated", actor)
    db.commit()
    db.refresh(obj)
    return _serialize_decision(obj, db)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_decision(id: str, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")
    db.delete(obj)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{id}/links", response_model=list[DecisionLinkOut])
def list_decision_links(id: str, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")
    rows = (
        db.query(DecisionLink)
        .filter(DecisionLink.decision_id == id)
        .order_by(DecisionLink.is_primary.desc(), DecisionLink.created_at.asc())
        .all()
    )
    return [DecisionLinkOut.model_validate(row) for row in rows]


@router.post("/{id}/links", response_model=DecisionLinkOut, status_code=status.HTTP_201_CREATED)
def create_decision_link(id: str, body: DecisionLinkCreate, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")
    row = DecisionLink(decision_id=id, **body.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return DecisionLinkOut.model_validate(row)


@router.patch("/{id}/links/{link_id}", response_model=DecisionLinkOut)
def update_decision_link(id: str, link_id: str, body: DecisionLinkUpdate, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")
    row = db.get(DecisionLink, link_id)
    if not row or row.decision_id != id:
        raise HTTPException(404, "Decision link not found")
    for key, value in body.model_dump(exclude_unset=True).items():
        setattr(row, key, value)
    db.commit()
    db.refresh(row)
    return DecisionLinkOut.model_validate(row)


@router.delete("/{id}/links/{link_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_decision_link(id: str, link_id: str, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")
    row = db.get(DecisionLink, link_id)
    if not row or row.decision_id != id:
        raise HTTPException(404, "Decision link not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{id}/reviews", response_model=list[DecisionReviewOut])
def list_decision_reviews(id: str, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")
    rows = (
        db.query(DecisionReview)
        .filter(DecisionReview.decision_id == id)
        .order_by(DecisionReview.created_at.desc())
        .all()
    )
    return [DecisionReviewOut.model_validate(row) for row in rows]


@router.post("/{id}/reviews", response_model=DecisionReviewOut, status_code=status.HTTP_201_CREATED)
def create_decision_review(id: str, body: DecisionReviewCreate, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")
    row = DecisionReview(decision_id=id, **body.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return DecisionReviewOut.model_validate(row)


@router.patch("/{id}/reviews/{review_id}", response_model=DecisionReviewOut)
def update_decision_review(id: str, review_id: str, body: DecisionReviewUpdate, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")
    row = db.get(DecisionReview, review_id)
    if not row or row.decision_id != id:
        raise HTTPException(404, "Decision review not found")
    for key, value in body.model_dump(exclude_unset=True).items():
        setattr(row, key, value)
    db.commit()
    db.refresh(row)
    return DecisionReviewOut.model_validate(row)


@router.delete("/{id}/reviews/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_decision_review(id: str, review_id: str, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")
    row = db.get(DecisionReview, review_id)
    if not row or row.decision_id != id:
        raise HTTPException(404, "Decision review not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{id}/versions", response_model=list[DecisionVersionOut])
def list_decision_versions(id: str, db: Session = Depends(get_db)):
    obj = db.get(Decision, id)
    if not obj:
        raise HTTPException(404, "Decision not found")
    rows = (
        db.query(DecisionVersion)
        .filter(DecisionVersion.decision_id == id)
        .order_by(DecisionVersion.created_at.desc())
        .all()
    )
    return [DecisionVersionOut.model_validate(row) for row in rows]
