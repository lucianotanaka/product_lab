import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import ModuleLayout from "../../../shared/components/ModuleLayout";
import RaciPanel from "../../../shared/components/RaciPanel";
import { INTL_LOCALE } from "../../../i18n";
import { apiDelete, apiGet, apiPatch, apiPost } from "../../../shared/services/api";
import type { Paginated } from "../../../shared/services/api";

function InfoHint({ text }: { text: string }) {
  return (
    <button
      type="button"
      title={text}
      style={{ width:14, height:14, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.35)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:8, fontWeight:700, cursor:"help", lineHeight:"12px", textAlign:"center", padding:0, marginLeft:6, verticalAlign:"middle", flexShrink:0 }}
    >?</button>
  );
}

interface LinkOption {
  id: string;
  label: string;
}

interface DecisionLink {
  id?: string;
  entity_type: string;
  entity_id: string;
  relationship_type: string;
  label?: string;
  is_primary?: boolean;
}

interface DecisionReview {
  id?: string;
  review_type: string;
  reviewer?: string | null;
  status: string;
  notes?: string | null;
  due_date?: string | null;
  reviewed_at?: string | null;
}

interface Decision {
    id: string;
    product_id: string;
    title: string;
    context?: string;
    decision?: string;
    consequences?: string;
    status: string;
    decision_type: string;
    decision_outcome?: string;
    priority: string;
  impact_level: string;
  urgency: string;
  tags: string[];
  alternatives_considered?: string | null;
  rationale?: string | null;
  assumptions?: string | null;
  constraints?: string | null;
  evidence_summary?: string | null;
  owner?: string | null;
  approver?: string | null;
  decision_forum?: string | null;
  decided_by?: string | null;
  decision_date?: string | null;
  effective_date?: string | null;
  review_date?: string | null;
  expiration_date?: string | null;
  links: DecisionLink[];
  reviews: DecisionReview[];
  created_at: string;
  updated_at: string;
}

interface DecisionLinkOptionsResponse {
  options: Record<string, LinkOption[]> | LinkOption[];
  relationship_types: Record<string, string[]> | string[];
}

const LINKABLE_TYPES = [
  "opportunity",
  "business_case",
  "roadmap_item",
  "requirement",
  "risk",
  "meeting",
  "backlog_item",
  "communication",
  "stakeholder",
  "intake",
  "process",
  "knowledge_article",
  "discovery",
  "product",
  "custom",
] as const;

const EMPTY = {
  title: "",
  context: "",
  decision: "",
  consequences: "",
  status: "draft",
  decision_type: "product",
  decision_outcome: "general",
  priority: "medium",
  impact_level: "medium",
  urgency: "medium",
  tags: [] as string[] | string,
  alternatives_considered: "",
  rationale: "",
  assumptions: "",
  constraints: "",
  evidence_summary: "",
  owner: "",
  approver: "",
  decision_forum: "",
  decided_by: "",
  decision_date: "",
  effective_date: "",
  review_date: "",
  expiration_date: "",
  links: [{ entity_type: "opportunity", entity_id: "", relationship_type: "origin", label: "", is_primary: true }],
  reviews: [{ review_type: "governance_review", reviewer: "", status: "pending", notes: "", due_date: "", reviewed_at: "" }],
};

export default function DecisionsPage() {
  const { t, i18n } = useTranslation();
  const [productId, setProductId] = useState(localStorage.getItem("pl_product") ?? "");
  const [items, setItems] = useState<Decision[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [editing, setEditing] = useState<Decision | null>(null);
  const [saving, setSaving] = useState(false);
  const [entityTypeFilter, setEntityTypeFilter] = useState("");
  const [linkOptionsByType, setLinkOptionsByType] = useState<Record<string, LinkOption[]>>({});
  const [relationshipTypesByType, setRelationshipTypesByType] = useState<Record<string, string[]>>({});
  const [reviewerOptions, setReviewerOptions] = useState<{ id: string; name: string; group: string }[]>([]);

  const REVIEW_TYPES = ["governance_review", "compliance_review", "post_implementation_review", "annual_review"];
  const REVIEW_STATUSES = ["pending", "in_review", "completed", "cancelled"];

  const reviewTypeLabel = (value: string) => {
    const key = `decisions.review_type_${value}`;
    const translated = t(key);
    return translated === key ? value.replace(/_/g, " ").toUpperCase() : translated;
  };

  const reviewStatusLabel = (value: string) => {
    const key = `decisions.review_status_${value}`;
    const translated = t(key);
    return translated === key ? value.replace(/_/g, " ").toUpperCase() : translated;
  };

  const DEFAULT_RELATIONSHIP_TYPES: Record<string, string[]> = {
    opportunity: ["origin", "related_to", "supports", "drives"],
    discovery: ["origin", "related_to", "supports", "drives"],
    business_case: ["supports", "derived_from", "related_to"],
    roadmap_item: ["drives", "blocks", "related_to"],
    requirement: ["impacts", "supports", "related_to"],
    risk: ["mitigates", "depends_on", "related_to"],
    meeting: ["references", "decided_in", "related_to"],
    backlog_item: ["drives", "related_to", "depends_on"],
    communication: ["references", "supports", "related_to"],
    stakeholder: ["owned_by", "approved_by", "consulted_with", "related_to"],
    intake: ["origin", "derived_from", "related_to"],
    process: ["impacts", "supports", "related_to"],
    knowledge_article: ["references", "derived_from", "related_to"],
    product: ["impacts", "related_to", "supports"],
    custom: ["related_to"],
  };

  const getRelationshipOptions = (entityType: string) =>
    (relationshipTypesByType[entityType] ?? []).length > 0
      ? relationshipTypesByType[entityType]
      : (DEFAULT_RELATIONSHIP_TYPES[entityType] ?? ["related_to"]);
  const SIZE = 20;

  const formatDate = (value?: string | null) => {
    if (!value) return "—";
    return new Date(value).toLocaleDateString(INTL_LOCALE[i18n.language] ?? "en-US");
  };

  const resolveErrorMessage = (e: unknown) => (e instanceof Error ? e.message : t("decisions.err_generic"));

  const statusLabel = (status: string) => {
    const key = `decisions.status_${status}`;
    const translated = t(key);
    return translated === key ? status.toUpperCase() : translated;
  };

  const priorityLabel = (value: string) => {
    const key = `decisions.priority_${value}`;
    const translated = t(key);
    return translated === key ? value.toUpperCase() : translated;
  };

  const decisionTypeLabel = (value: string) => {
    const key = `decisions.decision_type_${value}`;
    const translated = t(key);
    return translated === key ? value.toUpperCase() : translated;
  };

  const decisionOutcomeLabel = (value: string) => {
    const key = `decisions.decision_outcome_${value}`;
    const translated = t(key);
    return translated === key ? value.replace(/_/g, " ").toUpperCase() : translated;
  };

  const load = async (p = page, pid = productId) => {
    setLoading(true);
    setError("");
    try {
      const qs = `page=${p}&size=${SIZE}${pid ? `&product_id=${pid}` : ""}`;
      const r = await apiGet<Paginated<Decision>>(`/decisions?${qs}`);
      setItems(r.items);
      setTotal(r.total);
    } catch (e: unknown) {
      setError(resolveErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const loadLinkOptions = async (pid = productId) => {
    try {
      const r = await apiGet<DecisionLinkOptionsResponse>(`/decisions/link-options${pid ? `?product_id=${pid}` : ""}`);
      setLinkOptionsByType(Array.isArray(r.options) ? {} : r.options);
      setRelationshipTypesByType(Array.isArray(r.relationship_types) ? {} : r.relationship_types);
    } catch {
      setLinkOptionsByType({});
      setRelationshipTypesByType({});
    }
  };

  useEffect(() => {
    load(1, productId);
    loadLinkOptions(productId);
    apiGet<{ id: string; name: string; group: string }[]>(`/decisions/reviewer-options${productId ? `?product_id=${productId}` : ""}`)
      .then(setReviewerOptions)
      .catch(() => setReviewerOptions([]));
    setPage(1);
  }, [productId]);

  useEffect(() => {
    load();
  }, [page]);

  const filteredItems = useMemo(
    () => items.filter((item) => !entityTypeFilter || item.links.some((link) => link.entity_type === entityTypeFilter)),
    [items, entityTypeFilter]
  );

  const statusRequiresApprovalFields = ["approved", "implemented"].includes(form.status);
  const isPromotionGateOutcome = ["business_case_approved", "business_case_rejected", "initiative_approved", "initiative_rejected"].includes(form.decision_outcome || "general");
  const hasDecisionDate = !!form.decision_date?.trim();
  const hasEffectiveDateOrFallback = !!(form.effective_date?.trim() || form.decision_date?.trim());
  const hasApprover = !!form.approver?.trim();
  const hasBusinessCaseLink = form.links.some((link) => link.entity_type === "business_case" && !!link.entity_id.trim());
  const hasOpportunityLink = form.links.some((link) => link.entity_type === "opportunity" && !!link.entity_id.trim());
  const isSaveDisabled =
    saving ||
    !form.title.trim() ||
    (statusRequiresApprovalFields && (!hasDecisionDate || !hasEffectiveDateOrFallback || !hasApprover)) ||
    (isPromotionGateOutcome && (!hasOpportunityLink || !hasBusinessCaseLink));

  const handleProductChange = (id: string) => {
    localStorage.setItem("pl_product", id);
    setProductId(id);
  };

  const openCreate = () => {
    setForm({ ...EMPTY });
    setEditing(null);
    setModal("create");
  };

  const openEdit = (item: Decision) => {
    setForm({
      title: item.title,
      context: item.context ?? "",
      decision: item.decision ?? "",
      consequences: item.consequences ?? "",
      status: item.status,
      decision_type: item.decision_type,
      decision_outcome: item.decision_outcome ?? "general",
      priority: item.priority,
      impact_level: item.impact_level,
      urgency: item.urgency,
      tags: item.tags,
      alternatives_considered: item.alternatives_considered ?? "",
      rationale: item.rationale ?? "",
      assumptions: item.assumptions ?? "",
      constraints: item.constraints ?? "",
      evidence_summary: item.evidence_summary ?? "",
      owner: item.owner ?? "",
      approver: item.approver ?? "",
      decision_forum: item.decision_forum ?? "",
      decided_by: item.decided_by ?? "",
      decision_date: item.decision_date ? item.decision_date.slice(0, 16) : "",
      effective_date: item.effective_date ? item.effective_date.slice(0, 16) : "",
      review_date: item.review_date ? item.review_date.slice(0, 16) : "",
      expiration_date: item.expiration_date ? item.expiration_date.slice(0, 16) : "",
      links: item.links.length
        ? item.links.map((link) => ({
            entity_type: link.entity_type,
            entity_id: link.entity_id,
            relationship_type: link.relationship_type,
            label: link.label ?? "",
            is_primary: !!link.is_primary,
          }))
        : [...EMPTY.links],
      reviews: item.reviews.length
        ? item.reviews.map((review) => ({
            review_type: review.review_type,
            reviewer: review.reviewer ?? "",
            status: review.status,
            notes: review.notes ?? "",
            due_date: review.due_date ? review.due_date.slice(0, 16) : "",
            reviewed_at: review.reviewed_at ? review.reviewed_at.slice(0, 16) : "",
          }))
        : [...EMPTY.reviews],
    });
    setEditing(item);
    setModal("edit");
  };

  const closeModal = () => {
    setModal(null);
    setEditing(null);
  };

  const getLinkOptionLabel = (entityType: string, entityId: string) =>
    linkOptionsByType[entityType]?.find((option) => option.id === entityId)?.label ?? entityId;

  const normalizeLinks = () =>
    form.links
      .filter((link) => link.entity_type && (link.entity_type === "custom" ? link.label?.trim() : link.entity_id.trim()))
      .map((link, index) => ({
        entity_type: link.entity_type,
        entity_id: link.entity_id.trim(),
        relationship_type: link.relationship_type.trim() || "related_to",
        label:
          link.entity_type === "custom"
            ? link.label?.trim() || null
            : getLinkOptionLabel(link.entity_type, link.entity_id),
        is_primary: index === 0 ? true : !!link.is_primary,
      }));

  const handleSave = async () => {
    if (!form.title.trim()) return;
    if (!productId && modal === "create") {
      setError(t("decisions.err_select_product"));
      return;
    }

    setSaving(true);
    setError("");

    try {
      const tags =
        typeof form.tags === "string"
          ? form.tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
          : form.tags;

      const payload = {
        ...form,
        tags,
        links: normalizeLinks(),
        decision_date: form.decision_date || null,
        effective_date: form.effective_date || form.decision_date || null,
        review_date: form.review_date || null,
        expiration_date: form.expiration_date || null,
      };

      if (modal === "create") {
        const created = await apiPost<Decision>("/decisions", { ...payload, product_id: productId });
        const reviewsToCreate = form.reviews.filter((review) => review.reviewer || review.notes || review.due_date);
        for (const review of reviewsToCreate) {
          await apiPost(`/decisions/${created.id}/reviews`, {
            review_type: review.review_type,
            reviewer: review.reviewer || null,
            status: review.status,
            notes: review.notes || null,
            due_date: review.due_date || null,
            reviewed_at: review.reviewed_at || null,
          });
        }
      } else if (editing) {
        await apiPatch(`/decisions/${editing.id}`, payload);
      }

      closeModal();
      load(page);
    } catch (e: unknown) {
      setError(resolveErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("decisions.confirm_delete"))) return;
    try {
      await apiDelete(`/decisions/${id}`);
      load(page);
    } catch (e: unknown) {
      setError(resolveErrorMessage(e));
    }
  };

  const updateLink = (index: number, patch: Partial<DecisionLink>) => {
    setForm((prev) => ({
      ...prev,
      links: prev.links.map((link, idx) => {
        if (idx !== index) return link;
        const next = { ...link, ...patch };
        if (patch.entity_type && patch.entity_type !== link.entity_type) {
          const relationships = relationshipTypesByType[patch.entity_type] ?? ["related_to"];
          next.entity_id = "";
          next.relationship_type = relationships[0] ?? "related_to";
          next.label = "";
        }
        if (patch.entity_id) {
          next.label = getLinkOptionLabel(next.entity_type, patch.entity_id);
        }
        return next;
      }),
    }));
  };

  const addLink = () => {
    setForm((prev) => ({
      ...prev,
      links: [...prev.links, { entity_type: "opportunity", entity_id: "", relationship_type: "origin", label: "", is_primary: false }],
    }));
  };

  const removeLink = (index: number) => {
    setForm((prev) => ({
      ...prev,
      links: prev.links.filter((_, idx) => idx !== index),
    }));
  };

  const updateReview = (index: number, field: keyof DecisionReview, value: string) => {
    setForm((prev) => ({
      ...prev,
      reviews: prev.reviews.map((review, idx) => (idx === index ? { ...review, [field]: value } : review)),
    }));
  };

  const addReview = () => {
    setForm((prev) => ({
      ...prev,
      reviews: [...prev.reviews, { review_type: "governance_review", reviewer: "", status: "pending", notes: "", due_date: "", reviewed_at: "" }],
    }));
  };

  const removeReview = (index: number) => {
    setForm((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((_, idx) => idx !== index),
    }));
  };

  return (
    <ModuleLayout
      moduleIcon="◎"
      moduleName={t("decisions.module_name")}
      moduleAccent={t("decisions.module_accent")}
      selectedProductId={productId}
      onProductChange={handleProductChange}
    >
      <div className="mod-header">
        <div className="mod-header__left">
          <span className="mod-header__eyebrow">{t("decisions.eyebrow")}</span>
          <h1 className="mod-header__title">
            {t("decisions.title")} <span>{t("decisions.title_accent")}</span>
          </h1>
          <p className="mod-header__meta">{t("decisions.meta", { count: filteredItems.length })}</p>
        </div>
        <button className="btn-add" onClick={openCreate}>
          {t("decisions.btn_new")}
        </button>
      </div>

      {error && <div className="mod-error">⚠ {error}</div>}

      <div style={{ display: "flex", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
        <select className="mod-select" value={entityTypeFilter} onChange={(e) => setEntityTypeFilter(e.target.value)}>
          <option value="">{t("decisions.filter_all_entity_types")}</option>
          {LINKABLE_TYPES.map((type) => (
            <option key={type} value={type}>
              {decisionTypeLabel(type)}
            </option>
          ))}
        </select>
      </div>

      <div className="mod-table-wrap">
        {loading ? (
          <div className="mod-loading">{t("decisions.loading")}</div>
        ) : filteredItems.length === 0 ? (
          <div className="mod-empty">
            <div className="mod-empty__icon">◎</div>
            <div className="mod-empty__title">{t("decisions.empty_title")}</div>
            <div className="mod-empty__sub">
              {productId ? t("decisions.empty_sub_with_product") : t("decisions.empty_sub_no_product")}
            </div>
          </div>
        ) : (
          <table className="mod-table">
            <thead>
              <tr>
                <th>{t("decisions.col_title")}</th>
                <th>{t("decisions.col_status")}</th>
                <th>{t("decisions.col_type")}</th>
                <th>{t("decisions.col_priority")}</th>
                <th>{t("decisions.col_links")}</th>
                <th>{t("decisions.col_decision")}</th>
                <th>{t("decisions.col_date")}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.title}</strong>
                    {item.context && <div style={{ fontSize: 10, color: "#7899b0", marginTop: 2 }}>{item.context.slice(0, 80)}…</div>}
                  </td>
                  <td>
                    <span className={`badge badge--${item.status}`}>{statusLabel(item.status)}</span>
                  </td>
                  <td style={{ color: "#7899b0", fontSize: 11 }}>{decisionTypeLabel(item.decision_type)}</td>
                  <td style={{ color: "#7899b0", fontSize: 11 }}>{priorityLabel(item.priority)}</td>
                  <td style={{ color: "#7899b0", fontSize: 10 }}>
                    {item.links.length ? item.links.map((link) => `${decisionTypeLabel(link.entity_type)}: ${link.label || link.entity_id}`).join(", ") : "—"}
                  </td>
                  <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.decision?.slice(0, 80) || "—"}</td>
                  <td style={{ color: "#7899b0" }}>{formatDate(item.decision_date || item.created_at)}</td>
                  <td>
                    <div className="row-actions">
                      <button className="btn-icon" onClick={() => openEdit(item)}>
                        {t("decisions.btn_edit")}
                      </button>
                      <button className="btn-icon btn-icon--danger" onClick={() => handleDelete(item.id)}>
                        {t("decisions.btn_del")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {total > SIZE && (
          <div className="mod-pagination">
            <span>
              {(page - 1) * SIZE + 1}–{Math.min(page * SIZE, total)} {t("decisions.pagination_of")} {total}
            </span>
            <div className="mod-pagination__btns">
              <button className="btn-page" disabled={page === 1} onClick={() => setPage((prev) => prev - 1)}>
                {t("decisions.btn_prev")}
              </button>
              <button className="btn-page" disabled={page * SIZE >= total} onClick={() => setPage((prev) => prev + 1)}>
                {t("decisions.btn_next")}
              </button>
            </div>
          </div>
        )}
      </div>

      {modal && (
        <div className="mod-overlay">
          <div className="mod-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 1080 }}>
            <div className="mod-modal__header">
              <div>
                <span className="mod-modal__eyebrow">{t("decisions.modal_eyebrow")}</span>
                <h3 className="mod-modal__title">
                  {modal === "create" ? t("decisions.modal_new") : t("decisions.modal_edit")} <span>{t("decisions.modal_subtitle")}</span>
                </h3>
              </div>
              <button className="mod-modal__close" onClick={closeModal}>✕</button>
            </div>

            <div className="mod-modal__body">
              <div className="mod-field">
                <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>
                  {t("decisions.field_title")} <span>*</span><InfoHint text={t("decisions.help_field_title")} />
                </label>
                <input className="mod-input" value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} placeholder={t("decisions.placeholder_title")} />
              </div>

              <div className="mod-field-row">
                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_status")}<InfoHint text={t("decisions.help_field_status")} /></label>
                  <select className="mod-select" value={form.status} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}>
                    {["draft", "proposed", "under_review", "approved", "rejected", "implemented", "deprecated", "superseded", "archived"].map((status) => (
                      <option key={status} value={status}>
                        {statusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_decision_type")}<InfoHint text={t("decisions.help_field_decision_type")} /></label>
                  <select className="mod-select" value={form.decision_type} onChange={(e) => setForm((prev) => ({ ...prev, decision_type: e.target.value }))}>
                    {["strategic", "tactical", "operational", "architecture", "product", "process", "financial", "compliance", "technology", "promotion_gate"].map((type) => (
                      <option key={type} value={type}>
                        {decisionTypeLabel(type)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mod-field">
                <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_decision_outcome", { defaultValue:"Decision outcome" })}<InfoHint text={t("decisions.help_field_decision_outcome", { defaultValue:"Use promotion outcomes to formalize Business Case or Initiative approvals." })} /></label>
                <select
                  className="mod-select"
                  value={form.decision_outcome}
                  onChange={(e) => setForm((prev) => ({
                    ...prev,
                    decision_outcome: e.target.value,
                    decision_type: e.target.value === "general" ? prev.decision_type : "promotion_gate",
                    status: e.target.value === "general" ? prev.status : "approved",
                  }))}
                >
                  {["general", "business_case_approved", "business_case_rejected", "initiative_approved", "initiative_rejected"].map((outcome) => (
                    <option key={outcome} value={outcome}>
                      {decisionOutcomeLabel(outcome)}
                    </option>
                  ))}
                </select>
              </div>

              {isPromotionGateOutcome && (
                <div style={{ marginBottom:12, padding:"10px 12px", border:"1px solid rgba(0,212,255,0.2)", background:"rgba(0,212,255,0.05)", color:"#9ccfe8", fontSize:11, lineHeight:1.5 }}>
                  {t("decisions.promotion_gate_guidance", { defaultValue:"For Promotion Gate approvals, keep the decision approved and link both the Opportunity and the related Business Case." })}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_priority")}<InfoHint text={t("decisions.help_field_priority")} /></label>
                  <select className="mod-select" value={form.priority} onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}>
                    {["low", "medium", "high", "critical"].map((level) => (
                      <option key={level} value={level}>
                        {priorityLabel(level)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_impact_level")}<InfoHint text={t("decisions.help_field_impact_level")} /></label>
                  <select className="mod-select" value={form.impact_level} onChange={(e) => setForm((prev) => ({ ...prev, impact_level: e.target.value }))}>
                    {["low", "medium", "high", "critical"].map((level) => (
                      <option key={level} value={level}>
                        {priorityLabel(level)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_urgency")}<InfoHint text={t("decisions.help_field_urgency")} /></label>
                  <select className="mod-select" value={form.urgency} onChange={(e) => setForm((prev) => ({ ...prev, urgency: e.target.value }))}>
                    {["low", "medium", "high", "critical"].map((level) => (
                      <option key={level} value={level}>
                        {priorityLabel(level)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mod-field">
                <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_context")}<InfoHint text={t("decisions.help_field_context")} /></label>
                <textarea className="mod-textarea" value={form.context} onChange={(e) => setForm((prev) => ({ ...prev, context: e.target.value }))} placeholder={t("decisions.placeholder_context")} />
              </div>

              <div className="mod-field">
                <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_decision")}<InfoHint text={t("decisions.help_field_decision")} /></label>
                <textarea className="mod-textarea" value={form.decision} onChange={(e) => setForm((prev) => ({ ...prev, decision: e.target.value }))} placeholder={t("decisions.placeholder_decision")} />
              </div>

              <div className="mod-field">
                <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_consequences")}<InfoHint text={t("decisions.help_field_consequences")} /></label>
                <textarea className="mod-textarea" value={form.consequences} onChange={(e) => setForm((prev) => ({ ...prev, consequences: e.target.value }))} placeholder={t("decisions.placeholder_consequences")} />
              </div>

              <div className="mod-field">
                <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_rationale")}<InfoHint text={t("decisions.help_field_rationale")} /></label>
                <textarea className="mod-textarea" value={form.rationale} onChange={(e) => setForm((prev) => ({ ...prev, rationale: e.target.value }))} placeholder={t("decisions.placeholder_rationale")} />
              </div>

              <div className="mod-field-row">
                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_responsible", { defaultValue: t("decisions.field_owner") })}<InfoHint text={t("decisions.help_field_responsible", { defaultValue: t("decisions.help_field_owner") })} /></label>
                  <select
                    className="mod-select"
                    value={form.owner}
                    onChange={(e) => setForm((prev) => ({ ...prev, owner: e.target.value }))}
                  >
                    <option value="">{t("decisions.select_responsible", { defaultValue: t("decisions.select_owner", { defaultValue: "Select responsible" }) })}</option>
                    {reviewerOptions.filter((r) => r.group === "stakeholder").length > 0 && (
                      <optgroup label={t("decisions.reviewer_group_stakeholder", { defaultValue: "Stakeholders" })}>
                        {reviewerOptions.filter((r) => r.group === "stakeholder").map((r) => (
                          <option key={r.id} value={r.name}>{r.name}</option>
                        ))}
                      </optgroup>
                    )}
                    {reviewerOptions.filter((r) => r.group === "team").length > 0 && (
                      <optgroup label={t("decisions.reviewer_group_team", { defaultValue: "Team" })}>
                        {reviewerOptions.filter((r) => r.group === "team").map((r) => (
                          <option key={r.id} value={r.name}>{r.name}</option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>
                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_approver")}<InfoHint text={t("decisions.help_field_approver")} /></label>
                  <select
                    className="mod-select"
                    value={form.approver}
                    onChange={(e) => setForm((prev) => ({ ...prev, approver: e.target.value }))}
                  >
                    <option value="">{t("decisions.select_approver", { defaultValue: "Select approver" })}</option>
                    {reviewerOptions.filter((r) => r.group === "stakeholder").length > 0 && (
                      <optgroup label={t("decisions.reviewer_group_stakeholder", { defaultValue: "Stakeholders" })}>
                        {reviewerOptions.filter((r) => r.group === "stakeholder").map((r) => (
                          <option key={r.id} value={r.name}>{r.name}</option>
                        ))}
                      </optgroup>
                    )}
                    {reviewerOptions.filter((r) => r.group === "team").length > 0 && (
                      <optgroup label={t("decisions.reviewer_group_team", { defaultValue: "Team" })}>
                        {reviewerOptions.filter((r) => r.group === "team").map((r) => (
                          <option key={r.id} value={r.name}>{r.name}</option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_decision_date")}<InfoHint text={t("decisions.help_field_decision_date")} /></label>
                  <input className="mod-input" type="date" value={form.decision_date ? form.decision_date.slice(0, 10) : ""} onChange={(e) => setForm((prev) => ({ ...prev, decision_date: e.target.value }))} />
                </div>
                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_expiration_date")}<InfoHint text={t("decisions.help_field_expiration_date")} /></label>
                  <input className="mod-input" type="date" value={form.expiration_date ? form.expiration_date.slice(0, 10) : ""} onChange={(e) => setForm((prev) => ({ ...prev, expiration_date: e.target.value }))} />
                </div>
                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_effective_date")}<InfoHint text={t("decisions.help_field_effective_date")} /></label>
                  <input className="mod-input" type="date" value={form.effective_date ? form.effective_date.slice(0, 10) : ""} onChange={(e) => setForm((prev) => ({ ...prev, effective_date: e.target.value }))} />
                </div>
              </div>

              <div className="mod-field">
                <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_alternatives_considered")}<InfoHint text={t("decisions.help_field_alternatives_considered")} /></label>
                <textarea className="mod-textarea" value={form.alternatives_considered} onChange={(e) => setForm((prev) => ({ ...prev, alternatives_considered: e.target.value }))} />
              </div>

              <div className="mod-field-row">
                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_assumptions")}<InfoHint text={t("decisions.help_field_assumptions")} /></label>
                  <textarea className="mod-textarea" value={form.assumptions} onChange={(e) => setForm((prev) => ({ ...prev, assumptions: e.target.value }))} />
                </div>
                <div className="mod-field">
                  <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_constraints")}<InfoHint text={t("decisions.help_field_constraints")} /></label>
                  <textarea className="mod-textarea" value={form.constraints} onChange={(e) => setForm((prev) => ({ ...prev, constraints: e.target.value }))} />
                </div>
              </div>

              <div className="mod-field">
                <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{t("decisions.field_evidence_summary")}<InfoHint text={t("decisions.help_field_evidence_summary")} /></label>
                <textarea className="mod-textarea" value={form.evidence_summary} onChange={(e) => setForm((prev) => ({ ...prev, evidence_summary: e.target.value }))} />
              </div>

              <div className="mod-field">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <label className="mod-field__label">{t("decisions.field_links")}</label>
                  <button type="button" className="btn-icon" onClick={addLink}>{t("decisions.btn_add_link")}</button>
                </div>
                <div style={{ display: "grid", gap: 8 }}>
                  {form.links.map((link, index) => {
                    const entityOptions = linkOptionsByType[link.entity_type] ?? [];
                    const relationshipOptions = getRelationshipOptions(link.entity_type);
                    return (
                      <div key={`${link.entity_type}-${index}`} style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1fr auto", gap: 8 }}>
                        <select className="mod-select" value={link.entity_type} onChange={(e) => updateLink(index, { entity_type: e.target.value })}>
                          {LINKABLE_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {decisionTypeLabel(type)}
                            </option>
                          ))}
                        </select>

                        {link.entity_type === "custom" ? (
                          <input
                            className="mod-input"
                            value={link.label ?? ""}
                            onChange={(e) => updateLink(index, { label: e.target.value, entity_id: e.target.value })}
                            placeholder={t("decisions.placeholder_link_label")}
                          />
                        ) : (
                          <select className="mod-select" value={link.entity_id} onChange={(e) => updateLink(index, { entity_id: e.target.value })}>
                            <option value="">{t("decisions.select_linked_record", { defaultValue: "Select a record" })}</option>
                            {entityOptions.map((option) => (
                              <option key={option.id} value={option.id}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        )}

                        <select className="mod-select" value={link.relationship_type} onChange={(e) => updateLink(index, { relationship_type: e.target.value })}>
                          {relationshipOptions.map((relationship) => (
                            <option key={relationship} value={relationship}>
                              {t(`decisions.relationship_${relationship}`, { defaultValue: relationship.replace(/_/g, " ").toUpperCase() })}
                            </option>
                          ))}
                        </select>

                        <button type="button" className="btn-icon btn-icon--danger" onClick={() => removeLink(index)}>
                          {t("decisions.btn_del")}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mod-field">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <label className="mod-field__label">{t("decisions.field_reviews")}</label>
                  <button type="button" className="btn-icon" onClick={addReview}>{t("decisions.btn_add_review")}</button>
                </div>
                <div style={{ display: "grid", gap: 8 }}>
                  {form.reviews.map((review, index) => (
                    <div key={`${review.review_type}-${index}`} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1.2fr auto", gap: 8 }}>
                      <select
                        className="mod-select"
                        value={review.review_type}
                        onChange={(e) => updateReview(index, "review_type", e.target.value)}
                      >
                        {REVIEW_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {reviewTypeLabel(type)}
                          </option>
                        ))}
                      </select>

                      <select
                        className="mod-select"
                        value={review.reviewer ?? ""}
                        onChange={(e) => updateReview(index, "reviewer", e.target.value)}
                      >
                        <option value="">{t("decisions.select_reviewer", { defaultValue: "Select reviewer" })}</option>
                        {reviewerOptions.length > 0 && (
                          <>
                            {reviewerOptions.filter((r) => r.group === "stakeholder").length > 0 && (
                              <optgroup label={t("decisions.reviewer_group_stakeholder", { defaultValue: "Stakeholders" })}>
                                {reviewerOptions.filter((r) => r.group === "stakeholder").map((r) => (
                                  <option key={r.id} value={r.name}>{r.name}</option>
                                ))}
                              </optgroup>
                            )}
                            {reviewerOptions.filter((r) => r.group === "team").length > 0 && (
                              <optgroup label={t("decisions.reviewer_group_team", { defaultValue: "Team" })}>
                                {reviewerOptions.filter((r) => r.group === "team").map((r) => (
                                  <option key={r.id} value={r.name}>{r.name}</option>
                                ))}
                              </optgroup>
                            )}
                          </>
                        )}
                      </select>

                      <select
                        className="mod-select"
                        value={review.status}
                        onChange={(e) => updateReview(index, "status", e.target.value)}
                      >
                        {REVIEW_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {reviewStatusLabel(s)}
                          </option>
                        ))}
                      </select>

                      <input className="mod-input" type="datetime-local" value={review.due_date ?? ""} onChange={(e) => updateReview(index, "due_date", e.target.value)} />

                      <button type="button" className="btn-icon btn-icon--danger" onClick={() => removeReview(index)}>
                        {t("decisions.btn_del")}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {modal === "edit" && editing && (
              <div style={{ padding: "0 16px 8px" }}>
                <RaciPanel objectType="DECISION" objectId={Number(editing.id)} productId={productId} />
              </div>
            )}

            <div className="mod-modal__footer">
              <button className="btn-cancel" onClick={closeModal}>{t("decisions.btn_cancel")}</button>
              <button className="btn-save" onClick={handleSave} disabled={isSaveDisabled}>
                {saving ? t("decisions.btn_saving") : t("decisions.btn_save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </ModuleLayout>
  );
}
