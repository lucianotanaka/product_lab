import React from "react";
import { useTranslation } from "react-i18next";
import {
  Fld,
  ItemNavigator,
  StageSection,
  TextAreaField,
  sClr,
} from "./OpportunityJourneyShared";

export interface LinkEntityOption {
  id: string;
  label: string;
}

export interface OppDecisionLink {
  id?: string;
  entity_type: string;
  entity_id: string;
  relationship_type: string;
  label: string;
  is_primary: boolean;
}

export interface OppDecisionReview {
  id?: string;
  review_type: string;
  reviewer: string;
  status: string;
  notes: string;
  due_date: string;
  reviewed_at: string;
}

export interface OppDecision {
  id: string;
  product_id: string;
  title: string;
  context?: string;
  decision?: string;
  consequences?: string;
  status: string;
  decision_type: string;
  priority: string;
  impact_level: string;
  urgency: string;
  tags: string[];
  links: Array<OppDecisionLink & { label?: string; is_primary?: boolean }>;
  reviews: Array<OppDecisionReview & { reviewer?: string | null; notes?: string | null; due_date?: string | null; reviewed_at?: string | null }>;
  legacy_business_case_id?: string | null;
  decided_by?: string | null;
  decision_date?: string | null;
  rationale?: string | null;
  owner?: string | null;
  approver?: string | null;
  decision_forum?: string | null;
  effective_date?: string | null;
  review_date?: string | null;
  expiration_date?: string | null;
  alternatives_considered?: string | null;
  assumptions?: string | null;
  constraints?: string | null;
  evidence_summary?: string | null;
  created_at: string;
  updated_at: string;
}

export interface LinkedRiskItem {
  id: string;
  title: string;
}

export interface DecisionFormState {
  title: string;
  context: string;
  decision: string;
  consequences: string;
  status: string;
  decision_type: string;
  priority: string;
  impact_level: string;
  urgency: string;
  tags: string;
  decided_by: string;
  decision_date: string;
  rationale: string;
  owner: string;
  approver: string;
  decision_forum: string;
  effective_date: string;
  review_date: string;
  expiration_date: string;
  alternatives_considered: string;
  assumptions: string;
  constraints: string;
  evidence_summary: string;
  links: OppDecisionLink[];
  reviews: OppDecisionReview[];
}

interface SelectedOppRef {
  id: string;
  title: string;
  source_type?: string;
  external_reference?: string;
}

interface DecideProps {
  selectedOpp: SelectedOppRef | null;
  businessCase: { id: string; title: string } | null;
  solutionItems: Array<{ linked_risks?: LinkedRiskItem[] }>;
  oppStakeholders: Array<{ stakeholder_id: number; full_name: string; position_title?: string }>;
  decisionLinkEntityOptions: Record<string, LinkEntityOption[]>;
  decisionLinkRelationshipOptions: Record<string, string[]>;
  decisions: OppDecision[];
  decisionForm: DecisionFormState;
  setDecisionForm: React.Dispatch<React.SetStateAction<DecisionFormState>>;
  viewingDecisionId: string | null;
  setViewingDecisionId: React.Dispatch<React.SetStateAction<string | null>>;
  editingDecisionId: string | null;
  setEditingDecisionId: React.Dispatch<React.SetStateAction<string | null>>;
  showDecisionForm: boolean;
  setShowDecisionForm: React.Dispatch<React.SetStateAction<boolean>>;
  decisionNavIndex: number;
  setDecisionNavIndex: React.Dispatch<React.SetStateAction<number>>;
  decisionReviewerOptions: { id: string; name: string; group: string }[];
  phaseSkips: Record<string, { reason?: string | null } | null>;
  setSkipModal: React.Dispatch<
    React.SetStateAction<{ phase: string; mode: "skip" | "revert" } | null>
  >;
  setSkipReason: React.Dispatch<React.SetStateAction<string>>;
  showDecideInfo: boolean;
  setShowDecideInfo: React.Dispatch<React.SetStateAction<boolean>>;
  EMPTY_DECISION: DecisionFormState;
  REVIEW_TYPES: string[];
  REVIEW_STATUSES: string[];
  saveDecision: () => Promise<void>;
  updateDecision: () => Promise<void>;
  deleteDecision: (item: { id: string }) => Promise<void>;
}

function buildLoadedDecisionForm(
  activeDecisionItem: OppDecision | null,
  fallbackOpportunityId?: string,
): DecisionFormState {
  if (!activeDecisionItem) {
    return {
      title: "",
      context: "",
      decision: "",
      consequences: "",
      status: "draft",
      decision_type: "product",
      priority: "medium",
      impact_level: "medium",
      urgency: "medium",
      tags: "",
      decided_by: "",
      decision_date: "",
      rationale: "",
      owner: "",
      approver: "",
      decision_forum: "",
      effective_date: "",
      review_date: "",
      expiration_date: "",
      alternatives_considered: "",
      assumptions: "",
      constraints: "",
      evidence_summary: "",
      links: [
        {
          entity_type: "opportunity",
          entity_id: "",
          relationship_type: "origin",
          label: "",
          is_primary: true,
        },
      ],
      reviews: [
        {
          review_type: "governance_review",
          reviewer: "",
          status: "pending",
          notes: "",
          due_date: "",
          reviewed_at: "",
        },
      ],
    };
  }

  return {
    title: activeDecisionItem.title || "",
    context: activeDecisionItem.context || "",
    decision: activeDecisionItem.decision || "",
    consequences: activeDecisionItem.consequences || "",
    status: activeDecisionItem.status || "draft",
    decision_type: activeDecisionItem.decision_type || "product",
    priority: activeDecisionItem.priority || "medium",
    impact_level: activeDecisionItem.impact_level || "medium",
    urgency: activeDecisionItem.urgency || "medium",
    tags: Array.isArray(activeDecisionItem.tags) ? activeDecisionItem.tags.join(", ") : "",
    decided_by: activeDecisionItem.decided_by || "",
    decision_date: activeDecisionItem.decision_date
      ? activeDecisionItem.decision_date.slice(0, 16)
      : "",
    rationale: activeDecisionItem.rationale || "",
    owner: activeDecisionItem.owner || "",
    approver: activeDecisionItem.approver || "",
    decision_forum: activeDecisionItem.decision_forum || "",
    effective_date: activeDecisionItem.effective_date
      ? activeDecisionItem.effective_date.slice(0, 16)
      : "",
    review_date: activeDecisionItem.review_date
      ? activeDecisionItem.review_date.slice(0, 16)
      : "",
    expiration_date: activeDecisionItem.expiration_date
      ? activeDecisionItem.expiration_date.slice(0, 16)
      : "",
    alternatives_considered: activeDecisionItem.alternatives_considered || "",
    assumptions: activeDecisionItem.assumptions || "",
    constraints: activeDecisionItem.constraints || "",
    evidence_summary: activeDecisionItem.evidence_summary || "",
    links: activeDecisionItem.links?.length
      ? activeDecisionItem.links.map((link) => ({
          entity_type: link.entity_type,
          entity_id: link.entity_id,
          relationship_type: link.relationship_type,
          label: link.label || "",
          is_primary: !!link.is_primary,
        }))
      : [
          {
            entity_type: "opportunity",
            entity_id: fallbackOpportunityId || "",
            relationship_type: "related_to",
            label: "",
            is_primary: true,
          },
        ],
    reviews: activeDecisionItem.reviews?.length
      ? activeDecisionItem.reviews.map((review) => ({
          review_type: review.review_type,
          reviewer: review.reviewer || "",
          status: review.status,
          notes: review.notes || "",
          due_date: review.due_date ? review.due_date.slice(0, 16) : "",
          reviewed_at: review.reviewed_at ? review.reviewed_at.slice(0, 16) : "",
        }))
      : [
          {
            review_type: "governance_review",
            reviewer: "",
            status: "pending",
            notes: "",
            due_date: "",
            reviewed_at: "",
          },
        ],
  };
}

export function OpportunityDecide({
  selectedOpp,
  businessCase,
  solutionItems,
  oppStakeholders,
  decisionLinkEntityOptions,
  decisionLinkRelationshipOptions,
  decisions,
  decisionForm,
  setDecisionForm,
  viewingDecisionId,
  setViewingDecisionId,
  editingDecisionId,
  setEditingDecisionId,
  showDecisionForm,
  setShowDecisionForm,
  decisionNavIndex,
  setDecisionNavIndex,
  decisionReviewerOptions,
  phaseSkips,
  setSkipModal,
  setSkipReason,
  showDecideInfo,
  setShowDecideInfo,
  EMPTY_DECISION,
  REVIEW_TYPES,
  REVIEW_STATUSES,
  saveDecision,
  updateDecision,
  deleteDecision,
}: DecideProps) {
  const { t } = useTranslation();

  const linkedRisksForOpp: LinkEntityOption[] = Array.from(
    new Map(
      solutionItems
        .flatMap((solution) => solution.linked_risks ?? [])
        .map((risk) => [risk.id, { id: risk.id, label: risk.title }] as [string, LinkEntityOption]),
    ).values(),
  );

  const intakeOppOption: LinkEntityOption[] =
    selectedOpp?.source_type === "external_demand_system" && selectedOpp?.external_reference
      ? [{ id: selectedOpp.external_reference, label: `Intake ${selectedOpp.external_reference}` }]
      : [];

  const stakeholderOppOptions: LinkEntityOption[] = oppStakeholders.map((stakeholder) => ({
    id: String(stakeholder.stakeholder_id),
    label: stakeholder.full_name + (stakeholder.position_title ? ` — ${stakeholder.position_title}` : ""),
  }));

  const oppScopedLinkOptions: Record<string, LinkEntityOption[]> = {
    opportunity: selectedOpp ? [{ id: selectedOpp.id, label: selectedOpp.title }] : [],
    business_case: businessCase ? [{ id: businessCase.id, label: businessCase.title }] : [],
    risk: linkedRisksForOpp,
    stakeholder: stakeholderOppOptions,
    intake: intakeOppOption,
    roadmap_item: decisionLinkEntityOptions.roadmap_item || [],
    requirement: decisionLinkEntityOptions.requirement || [],
    meeting: decisionLinkEntityOptions.meeting || [],
    backlog_item: decisionLinkEntityOptions.backlog_item || [],
    communication: decisionLinkEntityOptions.communication || [],
    process: decisionLinkEntityOptions.process || [],
    knowledge_article: decisionLinkEntityOptions.knowledge_article || [],
    discovery: decisionLinkEntityOptions.discovery || [],
    product: decisionLinkEntityOptions.product || [],
    custom: [],
  };

  const decisionActiveId = viewingDecisionId || editingDecisionId;
  const activeDecisionItem = decisionActiveId
    ? decisions.find((decision) => decision.id === decisionActiveId) ?? null
    : null;
  const activeDecisionIndex = decisionActiveId
    ? decisions.findIndex((decision) => decision.id === decisionActiveId)
    : -1;
  const decisionPageSize = 3;
  const decisionTotalPages = Math.max(1, Math.ceil(decisions.length / decisionPageSize));
  const safeDecisionPageIndex = Math.min(decisionNavIndex, Math.max(0, decisionTotalPages - 1));
  const decisionWindowStart = safeDecisionPageIndex * decisionPageSize;
  const showDecisionNavigation = decisions.length > decisionPageSize;
  const decisionPaginationLabel = decisions.length
    ? `${(activeDecisionIndex >= 0 ? activeDecisionIndex : decisionWindowStart) + 1}/${decisions.length}`
    : undefined;
  const hasDecisionPrev = decisionActiveId && activeDecisionIndex > 0
    ? true
    : decisions.length > decisionPageSize && safeDecisionPageIndex > 0;
  const hasDecisionNext =
    decisionActiveId && activeDecisionIndex >= 0 && activeDecisionIndex < decisions.length - 1
      ? true
      : decisions.length > decisionPageSize && safeDecisionPageIndex < decisionTotalPages - 1;
  const visibleDecisionItems = decisionActiveId
    ? decisions.filter((decision) => decision.id === decisionActiveId)
    : decisions.slice(decisionWindowStart, decisionWindowStart + decisionPageSize);
  const loadedDecisionForm = buildLoadedDecisionForm(activeDecisionItem, selectedOpp?.id);
  const decisionDirty =
    !!viewingDecisionId && JSON.stringify(decisionForm) !== JSON.stringify(loadedDecisionForm);

  return (
    <StageSection title={t("discovery.decide_title")} subtitle={t("discovery.decide_stage_subtitle")}>
      {phaseSkips.decide && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "10px 14px",
            borderRadius: 3,
            background: "rgba(255,153,0,0.06)",
            border: "1px solid rgba(255,153,0,0.3)",
            borderLeft: "3px solid rgba(255,153,0,0.7)",
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <span style={{ fontSize: 14, color: "rgba(255,153,0,0.8)" }}>⊘</span>
            <div>
              <div style={{ fontSize: 10, color: "#ff9900", letterSpacing: 1 }}>
                {t("discovery.phase_skipped_banner_title")}
              </div>
              {phaseSkips.decide?.reason && (
                <div style={{ fontSize: 10, color: "#7899b0" }}>{phaseSkips.decide.reason}</div>
              )}
            </div>
          </div>
          <button
            className="btn-icon"
            style={{ fontSize: 8, padding: "3px 8px", color: "#ff9900", borderColor: "rgba(255,153,0,0.4)" }}
            onClick={() => {
              setSkipModal({ phase: "decide", mode: "revert" });
              setSkipReason("");
            }}
          >
            {t("discovery.phase_skip_btn_revert")}
          </button>
        </div>
      )}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          marginBottom: 8,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 9, color: "#00d4ff", letterSpacing: 2 }}>
            {t("discovery.decide_title")}
          </div>
          <button
            type="button"
            onClick={() => setShowDecideInfo((value) => !value)}
            title={t("discovery.decide_info_title")}
            style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              border: "1px solid rgba(0,212,255,0.4)",
              background: "rgba(0,212,255,0.08)",
              color: "#00d4ff",
              fontSize: 9,
              fontWeight: 700,
              cursor: "pointer",
              lineHeight: "14px",
              textAlign: "center",
              flexShrink: 0,
            }}
          >
            i
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {!decisionActiveId && showDecisionNavigation && (
            <ItemNavigator
              currentIndex={safeDecisionPageIndex}
              total={decisionTotalPages}
              canPrev={hasDecisionPrev}
              canNext={hasDecisionNext}
              prevLabel={t("backlog.btn_prev")}
              nextLabel={t("backlog.btn_next")}
              onPrev={() => {
                if (!hasDecisionPrev) return;
                setDecisionNavIndex((index) => Math.max(0, index - 1));
              }}
              onNext={() => {
                if (!hasDecisionNext) return;
                setDecisionNavIndex((index) => Math.min(decisionTotalPages - 1, index + 1));
              }}
            />
          )}
          {(decisionActiveId || showDecisionForm) && (
            <button
              className="btn-icon"
              style={{ fontSize: 8, padding: "3px 8px" }}
              onClick={() => {
                setViewingDecisionId(null);
                setEditingDecisionId(null);
                setShowDecisionForm(false);
                setDecisionForm(EMPTY_DECISION);
              }}
            >
              {t("discovery.btn_close")}
            </button>
          )}
          {!decisionActiveId && !showDecisionForm && (
            <button
              className="btn-icon"
              style={{ fontSize: 8, padding: "3px 8px" }}
              onClick={() => {
                setViewingDecisionId(null);
                setEditingDecisionId(null);
                setDecisionForm(EMPTY_DECISION);
                setShowDecisionForm(true);
              }}
            >
              {t("discovery.decide_btn_new")}
            </button>
          )}
        </div>
      </div>

      {showDecideInfo && (
        <div
          style={{
            marginBottom: 12,
            padding: "10px 12px",
            background: "rgba(0,212,255,0.04)",
            border: "1px solid rgba(0,212,255,0.15)",
            borderLeft: "3px solid rgba(0,212,255,0.4)",
            borderRadius: 3,
          }}
        >
          <pre
            style={{
              fontSize: 10,
              color: "#7899b0",
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
              margin: 0,
              fontFamily: "inherit",
            }}
          >
            {t("discovery.decide_info_body")}
          </pre>
          <div style={{ marginTop: 8, textAlign: "right" }}>
            <button
              className="btn-icon"
              style={{ fontSize: 8, padding: "3px 8px" }}
              onClick={() => setShowDecideInfo(false)}
            >
              {t("discovery.btn_close")}
            </button>
          </div>
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          marginBottom: 12,
          position: "sticky",
          top: 0,
          zIndex: 2,
          background: "rgba(6,16,27,0.96)",
          paddingBottom: 8,
        }}
      >
        {visibleDecisionItems.length === 0 && !showDecisionForm && (
          <div style={{ fontSize: 11, color: "#556677", padding: "8px 0" }}>
            {t("discovery.decide_empty")}
          </div>
        )}
        {visibleDecisionItems.map((decision) => {
          const isActive = !!decisionActiveId && decision.id === decisionActiveId;
          return (
            <div
              key={decision.id}
              onClick={() => {
                if (editingDecisionId === decision.id) return;
                const nextViewingId = viewingDecisionId === decision.id ? null : decision.id;
                setViewingDecisionId(nextViewingId);
                setEditingDecisionId(null);
                if (nextViewingId) {
                  setDecisionForm(buildLoadedDecisionForm(decision, selectedOpp?.id));
                } else {
                  setShowDecisionForm(false);
                  setDecisionForm(EMPTY_DECISION);
                }
              }}
              style={{
                border: isActive
                  ? "1px solid rgba(0,212,255,0.45)"
                  : "1px solid rgba(0,212,255,0.10)",
                background: isActive ? "rgba(0,212,255,0.08)" : "rgba(0,212,255,0.015)",
                padding: "10px 12px",
                borderRadius: 3,
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                <div
                  style={{
                    flex: 1,
                    fontSize: 11,
                    color: "#c8dce8",
                    fontWeight: 700,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {decision.title}
                </div>
                <span
                  style={{
                    fontSize: 9,
                    color: sClr(decision.status || "draft"),
                    letterSpacing: 0.6,
                    whiteSpace: "nowrap",
                  }}
                >
                  {(decision.status || "draft").replace(/_/g, " ").toUpperCase()}
                </span>
                <button
                  className="btn-icon"
                  style={{ fontSize: 8, padding: "3px 6px", color: "#ff7788", borderColor: "rgba(255,119,136,0.35)" }}
                  onClick={(event) => {
                    event.stopPropagation();
                    void deleteDecision(decision);
                  }}
                >
                  DEL
                </button>
              </div>
              {isActive && (
                <div style={{ fontSize: 8, letterSpacing: 1.2, color: "#00d4ff" }}>
                  {editingDecisionId
                    ? t("discovery.decide_editing_label")
                    : `${t("discovery.decide_viewing_label")} ${t("discovery.journey_decide")} · ${decisionPaginationLabel ?? ""}`}
                </div>
              )}
              <div style={{ fontSize: 9, color: "#7899b0" }}>
                {t("discovery.field_responsible")}:{" "}
                <span style={{ color: "#9cb3c7" }}>{decision.owner || "—"}</span>
              </div>
            </div>
          );
        })}
      </div>

      {(showDecisionForm ||
        editingDecisionId ||
        (decisions.length === 0 && !viewingDecisionId) ||
        (viewingDecisionId && activeDecisionItem)) && (
        <>
          <div
            style={{
              display: "grid",
              gap: 12,
              maxHeight: "calc(100vh - 430px)",
              overflowY: "auto",
              paddingRight: 8,
            }}
          >
            <Fld lbl={t("discovery.decide_field_title")}>
              <input
                className="mod-input"
                value={decisionForm.title}
                onChange={(e) => setDecisionForm((current) => ({ ...current, title: e.target.value }))}
              />
            </Fld>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Fld lbl={t("discovery.decide_field_status")}>
                <select
                  className="mod-select"
                  value={decisionForm.status}
                  onChange={(e) => setDecisionForm((current) => ({ ...current, status: e.target.value }))}
                >
                  {["draft", "proposed", "under_review", "approved", "rejected", "implemented", "deprecated", "superseded", "archived"].map((status) => (
                    <option key={status} value={status}>
                      {t(`discovery.decide_status_${status}`, {
                        defaultValue: status.replace(/_/g, " ").toUpperCase(),
                      })}
                    </option>
                  ))}
                </select>
              </Fld>

              <Fld lbl={t("decisions.field_decision_type", { defaultValue: "Decision type" })}>
                <select
                  className="mod-select"
                  value={decisionForm.decision_type}
                  onChange={(e) =>
                    setDecisionForm((current) => ({ ...current, decision_type: e.target.value }))
                  }
                >
                  {["strategic", "tactical", "operational", "architecture", "product", "process", "financial", "compliance", "technology"].map((type) => (
                    <option key={type} value={type}>
                      {t(`decisions.decision_type_${type}`, {
                        defaultValue: type.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()),
                      })}
                    </option>
                  ))}
                </select>
              </Fld>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <Fld lbl={t("decisions.field_priority", { defaultValue: "Priority" })}>
                <select
                  className="mod-select"
                  value={decisionForm.priority}
                  onChange={(e) => setDecisionForm((current) => ({ ...current, priority: e.target.value }))}
                >
                  {["low", "medium", "high", "critical"].map((level) => (
                    <option key={level} value={level}>
                      {t(`decisions.priority_${level}`, {
                        defaultValue: level.replace(/\b\w/g, (char) => char.toUpperCase()),
                      })}
                    </option>
                  ))}
                </select>
              </Fld>
              <Fld lbl={t("decisions.field_impact_level", { defaultValue: "Impact level" })}>
                <select
                  className="mod-select"
                  value={decisionForm.impact_level}
                  onChange={(e) =>
                    setDecisionForm((current) => ({ ...current, impact_level: e.target.value }))
                  }
                >
                  {["low", "medium", "high", "critical"].map((level) => (
                    <option key={level} value={level}>
                      {t(`decisions.priority_${level}`, {
                        defaultValue: level.replace(/\b\w/g, (char) => char.toUpperCase()),
                      })}
                    </option>
                  ))}
                </select>
              </Fld>
              <Fld lbl={t("decisions.field_urgency", { defaultValue: "Urgency" })}>
                <select
                  className="mod-select"
                  value={decisionForm.urgency}
                  onChange={(e) => setDecisionForm((current) => ({ ...current, urgency: e.target.value }))}
                >
                  {["low", "medium", "high", "critical"].map((level) => (
                    <option key={level} value={level}>
                      {t(`decisions.priority_${level}`, {
                        defaultValue: level.replace(/\b\w/g, (char) => char.toUpperCase()),
                      })}
                    </option>
                  ))}
                </select>
              </Fld>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
              <TextAreaField
                label={t("discovery.decide_field_context")}
                value={decisionForm.context}
                onChange={(value) => setDecisionForm((current) => ({ ...current, context: value }))}
              />
              <TextAreaField
                label={t("discovery.decide_field_decision")}
                value={decisionForm.decision}
                onChange={(value) => setDecisionForm((current) => ({ ...current, decision: value }))}
              />
              <TextAreaField
                label={t("decisions.field_consequences", { defaultValue: "Consequences" })}
                value={decisionForm.consequences}
                onChange={(value) => setDecisionForm((current) => ({ ...current, consequences: value }))}
              />
              <TextAreaField
                label={t("decisions.field_rationale", { defaultValue: "Rationale" })}
                value={decisionForm.rationale}
                onChange={(value) => setDecisionForm((current) => ({ ...current, rationale: value }))}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Fld lbl={t("decisions.field_responsible", { defaultValue: "Responsible" })}>
                <select
                  className="mod-select"
                  value={decisionForm.owner}
                  onChange={(e) => setDecisionForm((current) => ({ ...current, owner: e.target.value }))}
                >
                  <option value="">{t("decisions.select_responsible", { defaultValue: "Select responsible" })}</option>
                  {decisionReviewerOptions.filter((reviewer) => reviewer.group === "stakeholder").length > 0 && (
                    <optgroup label={t("decisions.reviewer_group_stakeholder", { defaultValue: "Stakeholders" })}>
                      {decisionReviewerOptions
                        .filter((reviewer) => reviewer.group === "stakeholder")
                        .map((reviewer) => (
                          <option key={reviewer.id} value={reviewer.name}>
                            {reviewer.name}
                          </option>
                        ))}
                    </optgroup>
                  )}
                  {decisionReviewerOptions.filter((reviewer) => reviewer.group === "team").length > 0 && (
                    <optgroup label={t("decisions.reviewer_group_team", { defaultValue: "Team" })}>
                      {decisionReviewerOptions
                        .filter((reviewer) => reviewer.group === "team")
                        .map((reviewer) => (
                          <option key={reviewer.id} value={reviewer.name}>
                            {reviewer.name}
                          </option>
                        ))}
                    </optgroup>
                  )}
                </select>
              </Fld>
              <Fld lbl={t("decisions.field_approver", { defaultValue: "Approver" })}>
                <select
                  className="mod-select"
                  value={decisionForm.approver}
                  onChange={(e) =>
                    setDecisionForm((current) => ({ ...current, approver: e.target.value }))
                  }
                >
                  <option value="">{t("decisions.select_approver", { defaultValue: "Select approver" })}</option>
                  {decisionReviewerOptions.filter((reviewer) => reviewer.group === "stakeholder").length > 0 && (
                    <optgroup label="Stakeholders">
                      {decisionReviewerOptions
                        .filter((reviewer) => reviewer.group === "stakeholder")
                        .map((reviewer) => (
                          <option key={reviewer.id} value={reviewer.name}>
                            {reviewer.name}
                          </option>
                        ))}
                    </optgroup>
                  )}
                  {decisionReviewerOptions.filter((reviewer) => reviewer.group === "team").length > 0 && (
                    <optgroup label="Team">
                      {decisionReviewerOptions
                        .filter((reviewer) => reviewer.group === "team")
                        .map((reviewer) => (
                          <option key={reviewer.id} value={reviewer.name}>
                            {reviewer.name}
                          </option>
                        ))}
                    </optgroup>
                  )}
                </select>
              </Fld>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <Fld lbl={t("decisions.field_decision_date", { defaultValue: "Decision date" })}>
                <input
                  className="mod-input"
                  type="date"
                  value={decisionForm.decision_date ? decisionForm.decision_date.slice(0, 10) : ""}
                  onChange={(e) =>
                    setDecisionForm((current) => ({ ...current, decision_date: e.target.value }))
                  }
                />
              </Fld>
              <Fld lbl={t("decisions.field_expiration_date", { defaultValue: "Expiration date" })}>
                <input
                  className="mod-input"
                  type="date"
                  value={decisionForm.expiration_date ? decisionForm.expiration_date.slice(0, 10) : ""}
                  onChange={(e) =>
                    setDecisionForm((current) => ({ ...current, expiration_date: e.target.value }))
                  }
                />
              </Fld>
              <Fld lbl={t("decisions.field_effective_date", { defaultValue: "Effective date" })}>
                <input
                  className="mod-input"
                  type="date"
                  value={decisionForm.effective_date ? decisionForm.effective_date.slice(0, 10) : ""}
                  onChange={(e) =>
                    setDecisionForm((current) => ({ ...current, effective_date: e.target.value }))
                  }
                />
              </Fld>
            </div>

            <TextAreaField
              label={t("decisions.field_alternatives_considered", {
                defaultValue: "Alternatives considered",
              })}
              value={decisionForm.alternatives_considered}
              onChange={(value) =>
                setDecisionForm((current) => ({ ...current, alternatives_considered: value }))
              }
            />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <TextAreaField
                label={t("decisions.field_assumptions", { defaultValue: "Assumptions" })}
                value={decisionForm.assumptions}
                onChange={(value) => setDecisionForm((current) => ({ ...current, assumptions: value }))}
              />
              <TextAreaField
                label={t("decisions.field_constraints", { defaultValue: "Constraints" })}
                value={decisionForm.constraints}
                onChange={(value) => setDecisionForm((current) => ({ ...current, constraints: value }))}
              />
            </div>

            <TextAreaField
              label={t("decisions.field_evidence_summary", { defaultValue: "Evidence summary" })}
              value={decisionForm.evidence_summary}
              onChange={(value) =>
                setDecisionForm((current) => ({ ...current, evidence_summary: value }))
              }
            />

            <Fld lbl={t("decisions.field_links", { defaultValue: "Decision links" })}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => {
                      setDecisionForm((current) => ({
                        ...current,
                        links: [
                          ...current.links,
                          {
                            entity_type: "business_case",
                            entity_id: "",
                            relationship_type: "supports",
                            label: "",
                            is_primary: false,
                          },
                        ],
                      }));
                    }}
                  >
                    {t("decisions.btn_add_link", { defaultValue: "+ Link" })}
                  </button>
                </div>
                {(decisionForm.links || [])
                  .filter((link) => !(link.entity_type === "opportunity" && !!link.is_primary))
                  .map((link, index) => {
                    const availableEntityTypes = ["business_case", "risk", "stakeholder", "intake", "custom"];
                    const entityOptions =
                      oppScopedLinkOptions[link.entity_type] ||
                      decisionLinkEntityOptions[link.entity_type] ||
                      [];
                    const relationshipOptions = (
                      decisionLinkRelationshipOptions[link.entity_type] || ["related_to"]
                    ).filter((value, currentIndex, values) => values.indexOf(value) === currentIndex);

                    return (
                      <div
                        key={`${link.entity_type}-${index}-${link.entity_id}-${link.relationship_type}`}
                        style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1fr auto", gap: 8 }}
                      >
                        <select
                          className="mod-select"
                          value={link.entity_type}
                          disabled={link.entity_type === "opportunity" && !!link.is_primary}
                          onChange={(e) => {
                            const nextType = e.target.value;
                            const nextRelationship =
                              (decisionLinkRelationshipOptions[nextType] || ["related_to"])[0] ||
                              "related_to";
                            setDecisionForm((current) => ({
                              ...current,
                              links: current.links.map((existing, currentIndex) =>
                                currentIndex !== index
                                  ? existing
                                  : {
                                      ...existing,
                                      entity_type: nextType,
                                      entity_id: "",
                                      relationship_type:
                                        nextType === "opportunity" ? "origin" : nextRelationship,
                                      label: "",
                                    },
                              ),
                            }));
                          }}
                        >
                          {availableEntityTypes.map((type) => (
                            <option key={type} value={type}>
                              {type.replace(/_/g, " ").toUpperCase()}
                            </option>
                          ))}
                        </select>

                        {link.entity_type === "custom" ? (
                          <input
                            className="mod-input"
                            value={link.label || ""}
                            onChange={(e) => {
                              const value = e.target.value;
                              setDecisionForm((current) => ({
                                ...current,
                                links: current.links.map((existing, currentIndex) =>
                                  currentIndex !== index
                                    ? existing
                                    : { ...existing, label: value, entity_id: value },
                                ),
                              }));
                            }}
                          />
                        ) : (
                          <select
                            className="mod-select"
                            value={link.entity_id}
                            onChange={(e) => {
                              const entityId = e.target.value;
                              const selectedOption = entityOptions.find((option) => option.id === entityId);
                              setDecisionForm((current) => ({
                                ...current,
                                links: current.links.map((existing, currentIndex) =>
                                  currentIndex !== index
                                    ? existing
                                    : {
                                        ...existing,
                                        entity_id: entityId,
                                        label: selectedOption?.label || existing.label || "",
                                      },
                                ),
                              }));
                            }}
                          >
                            <option value="">
                              {t("decisions.select_linked_record", { defaultValue: "Select a record" })}
                            </option>
                            {entityOptions.map((option) => (
                              <option key={option.id} value={option.id}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        )}

                        <select
                          className="mod-select"
                          value={link.relationship_type}
                          onChange={(e) => {
                            const relationshipType = e.target.value;
                            setDecisionForm((current) => ({
                              ...current,
                              links: current.links.map((existing, currentIndex) =>
                                currentIndex !== index
                                  ? existing
                                  : { ...existing, relationship_type: relationshipType },
                              ),
                            }));
                          }}
                        >
                          {relationshipOptions.map((option) => (
                            <option key={option} value={option}>
                              {option.replace(/_/g, " ").toUpperCase()}
                            </option>
                          ))}
                        </select>

                        {link.entity_type === "opportunity" && !!link.is_primary ? (
                          <span style={{ fontSize: 9, color: "#7899b0", alignSelf: "center" }}>
                            {t("discovery.auto_label", { defaultValue: "Auto" })}
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="btn-icon btn-icon--danger"
                            onClick={() =>
                              setDecisionForm((current) => ({
                                ...current,
                                links: current.links.filter(
                                  (existing, currentIndex) =>
                                    !(
                                      currentIndex === index &&
                                      !(existing.entity_type === "opportunity" && !!existing.is_primary)
                                    ),
                                ),
                              }))
                            }
                          >
                            DEL
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            </Fld>

            <Fld lbl={t("decisions.field_reviews", { defaultValue: "Decision reviews" })}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() =>
                      setDecisionForm((current) => ({
                        ...current,
                        reviews: [
                          ...(current.reviews || []),
                          {
                            review_type: "governance_review",
                            reviewer: "",
                            status: "pending",
                            notes: "",
                            due_date: "",
                            reviewed_at: "",
                          },
                        ],
                      }))
                    }
                  >
                    {t("decisions.btn_add_review", { defaultValue: "+ Review" })}
                  </button>
                </div>
                {(decisionForm.reviews || []).map((review, index) => (
                  <div
                    key={`${review.review_type}-${index}`}
                    style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1.2fr auto", gap: 8 }}
                  >
                    <select
                      className="mod-select"
                      value={review.review_type}
                      onChange={(e) =>
                        setDecisionForm((current) => ({
                          ...current,
                          reviews: (current.reviews || []).map((existing, currentIndex) =>
                            currentIndex !== index
                              ? existing
                              : { ...existing, review_type: e.target.value },
                          ),
                        }))
                      }
                    >
                      {REVIEW_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type.replace(/_/g, " ").toUpperCase()}
                        </option>
                      ))}
                    </select>

                    <select
                      className="mod-select"
                      value={review.reviewer || ""}
                      onChange={(e) =>
                        setDecisionForm((current) => ({
                          ...current,
                          reviews: (current.reviews || []).map((existing, currentIndex) =>
                            currentIndex !== index ? existing : { ...existing, reviewer: e.target.value },
                          ),
                        }))
                      }
                    >
                      <option value="">
                        {t("decisions.select_reviewer", { defaultValue: "Select reviewer" })}
                      </option>
                      {decisionReviewerOptions.filter((reviewer) => reviewer.group === "stakeholder").length > 0 && (
                        <optgroup label={t("decisions.reviewer_group_stakeholder", { defaultValue: "Stakeholders" })}>
                          {decisionReviewerOptions
                            .filter((reviewer) => reviewer.group === "stakeholder")
                            .map((reviewer) => (
                              <option key={reviewer.id} value={reviewer.name}>
                                {reviewer.name}
                              </option>
                            ))}
                        </optgroup>
                      )}
                      {decisionReviewerOptions.filter((reviewer) => reviewer.group === "team").length > 0 && (
                        <optgroup label={t("decisions.reviewer_group_team", { defaultValue: "Team" })}>
                          {decisionReviewerOptions
                            .filter((reviewer) => reviewer.group === "team")
                            .map((reviewer) => (
                              <option key={reviewer.id} value={reviewer.name}>
                                {reviewer.name}
                              </option>
                            ))}
                        </optgroup>
                      )}
                    </select>

                    <select
                      className="mod-select"
                      value={review.status}
                      onChange={(e) =>
                        setDecisionForm((current) => ({
                          ...current,
                          reviews: (current.reviews || []).map((existing, currentIndex) =>
                            currentIndex !== index ? existing : { ...existing, status: e.target.value },
                          ),
                        }))
                      }
                    >
                      {REVIEW_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status.replace(/_/g, " ").toUpperCase()}
                        </option>
                      ))}
                    </select>

                    <input
                      className="mod-input"
                      type="datetime-local"
                      value={review.due_date || ""}
                      onChange={(e) =>
                        setDecisionForm((current) => ({
                          ...current,
                          reviews: (current.reviews || []).map((existing, currentIndex) =>
                            currentIndex !== index ? existing : { ...existing, due_date: e.target.value },
                          ),
                        }))
                      }
                    />

                    <button
                      type="button"
                      className="btn-icon btn-icon--danger"
                      onClick={() =>
                        setDecisionForm((current) => ({
                          ...current,
                          reviews: (current.reviews || []).filter(
                            (_, currentIndex) => currentIndex !== index,
                          ),
                        }))
                      }
                    >
                      DEL
                    </button>
                  </div>
                ))}
              </div>
            </Fld>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
            <button
              className="btn-save"
              onClick={
                viewingDecisionId && !editingDecisionId
                  ? updateDecision
                  : editingDecisionId
                    ? updateDecision
                    : saveDecision
              }
              disabled={viewingDecisionId && !editingDecisionId ? !decisionDirty : false}
            >
              {viewingDecisionId && !editingDecisionId
                ? t("discovery.btn_save")
                : editingDecisionId
                  ? t("discovery.decide_btn_update")
                  : t("discovery.decide_btn_register")}
            </button>
          </div>
        </>
      )}
    </StageSection>
  );
}
