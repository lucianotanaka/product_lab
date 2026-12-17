import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";
import ModuleLayout from "../../../shared/components/ModuleLayout";
import { apiGet, apiPost } from "../../../shared/services/api";

type Intake = {
  id: string;
  product_id: number;
  integration_connection_id?: string | null;
  opportunity_id?: string | null;
  roadmap_item_id?: string | null;
  responsible_member_id?: number | null;
  raw_payload?: {
    id?: number | string;
    rev?: number;
    url?: string;
    fields?: Record<string, unknown>;
    relations?: Array<Record<string, unknown>>;
    _links?: Record<string, unknown>;
  } | null;
  source_system: string;
  sync_status: string;
  processing_stage: string;
  decision_status: string;
  transition_sync_status?: string;
  ado_work_item_id: string;
  ado_work_item_type: string;
  title: string;
  description?: string | null;
  ado_state?: string | null;
  ado_url?: string | null;
  ado_changed_date?: string | null;
  triage_notes?: string | null;
  dismissed_reason?: string | null;
  last_transition_from_state?: string | null;
  last_transition_to_state?: string | null;
  last_transition_actor?: string | null;
  last_transition_error?: string | null;
  last_synced_at?: string | null;
  last_state_synced_at?: string | null;
  created_at: string;
  updated_at: string;
};

type Opportunity = {
  id: string;
  title: string;
  journey_stage?: string;
  status: string;
};

type RoadmapItem = {
  id: string;
  title: string;
  status: string;
  type?: string | null;
};

type TeamMember = {
  member_id: number;
  full_name: string;
  email?: string | null;
};

type Transition = {
  id: string;
  intake_id: string;
  actor_name?: string | null;
  from_ado_state?: string | null;
  to_ado_state: string;
  from_processing_stage?: string | null;
  to_processing_stage?: string | null;
  from_decision_status?: string | null;
  to_decision_status?: string | null;
  sync_status: string;
  sync_error?: string | null;
  created_at: string;
  synced_at?: string | null;
};

type DiscussionEntry = {
  id: string;
  intake_id: string;
  source: string;
  entry_type: string;
  external_comment_id?: string | null;
  author_name?: string | null;
  author_email?: string | null;
  content: string;
  published_at?: string | null;
  synced_at?: string | null;
  created_at: string;
  updated_at: string;
};

const STATE_OPTIONS = [
  "Novo",
  "Em Avaliação",
  "Aguardando Informações",
  "Aprovado",
  "Convertido em Iniciativa",
  "Rejeitado",
] as const;

const DECISION_OPTIONS = [
  { value: "pending_triage", labelKey: "intakes.detail.options.decision.pending_triage" },
  { value: "under_review", labelKey: "intakes.detail.options.decision.under_review" },
  { value: "dismissed", labelKey: "intakes.detail.options.decision.dismissed" },
  { value: "invalid", labelKey: "intakes.detail.options.decision.invalid" },
  { value: "test_record", labelKey: "intakes.detail.options.decision.test_record" },
  { value: "linked_to_opportunity", labelKey: "intakes.detail.options.decision.linked_to_opportunity" },
  { value: "converted_to_roadmap", labelKey: "intakes.detail.options.decision.converted_to_roadmap" },
] as const;

const PROCESSING_OPTIONS = [
  { value: "triage", labelKey: "intakes.detail.options.processing.triage" },
  { value: "opportunity", labelKey: "intakes.detail.options.processing.opportunity" },
  { value: "roadmap", labelKey: "intakes.detail.options.processing.roadmap" },
  { value: "dismissed", labelKey: "intakes.detail.options.processing.dismissed" },
] as const;

const STATE_LABEL_KEYS: Record<string, string> = {
  Novo: "intakes.detail.options.adoState.Novo",
  "Em Avaliação": "intakes.detail.options.adoState.Em Avaliação",
  "Aguardando Informações": "intakes.detail.options.adoState.Aguardando Informações",
  Aprovado: "intakes.detail.options.adoState.Aprovado",
  "Convertido em Iniciativa": "intakes.detail.options.adoState.Convertido em Iniciativa",
  Rejeitado: "intakes.detail.options.adoState.Rejeitado",
};

const fmt = (value?: string | null, locale = "pt-BR") => {
  if (!value) return "—";
  const utc = value.includes("Z") || value.includes("+") ? value : value.replace(" ", "T") + "Z";
  return new Date(utc).toLocaleString(locale);
};

const badgeColor = (value?: string | null) => {
  const v = String(value || "").toLowerCase();
  if (v.includes("triage") || v === "novo" || v.includes("pending")) return "#8b5cf6";
  if (v.includes("roadmap") || v.includes("convertido") || v.includes("synced")) return "#00d4ff";
  if (v.includes("opportunity") || v.includes("aprovado")) return "#00ff88";
  if (v.includes("dismiss") || v.includes("reject") || v.includes("rejeitado") || v.includes("invalid") || v.includes("test") || v.includes("failed")) return "#ff4466";
  if (v.includes("review") || v.includes("avalia") || v.includes("info")) return "#ff9900";
  return "#7899b0";
};

function Badge({ value, label }: { value?: string | null; label?: string | null }) {
  const color = badgeColor(value);
  const labelText = label || (value ? value.replace(/_/g, " ").toUpperCase() : "—");
  return (
    <span
      style={{
        fontSize: 9,
        letterSpacing: 1,
        padding: "2px 7px",
        borderRadius: 2,
        border: `1px solid ${color}44`,
        color,
        background: `${color}0d`,
        whiteSpace: "nowrap",
      }}
    >
      {labelText}
    </span>
  );
}

type IntakeDetailTab = "overview" | "promotion" | "history" | "discussion" | "description";

type DescriptionSection = {
  title: string;
  content: string;
};

type DescriptionFieldDefinition = {
  title: string;
  aliases: string[];
  adoFieldKeys?: string[];
};

type PendingPromotionAction =
  | null
  | { type: "link_opportunity"; message: string }
  | { type: "link_initiative"; message: string }
  | { type: "create_opportunity"; message: string }
  | { type: "dismiss"; message: string };

const DESCRIPTION_SECTION_DEFINITIONS: DescriptionFieldDefinition[] = [
  {
    title: "Necessidade",
    aliases: ["Necessidade"],
  },
  {
    title: "Como é o processo atual",
    aliases: ["Como é o processo atual"],
  },
  {
    title: "Frequência que ocorre a atividade",
    aliases: ["Frequencia que ocorre a atividade", "Frequência que ocorre a atividade"],
  },
  {
    title: "Tempo que atividade consome",
    aliases: ["Termpo que atividade consome", "Tempo que atividade consome"],
  },
  {
    title: "Quem é impactado por essa atividade",
    aliases: ["Quem é impactado por essa atividade"],
  },
  {
    title: "Quais são os benefícios esperados",
    aliases: ["Quais são os beneficios esperados", "Quais são os benefícios esperados"],
  },
  {
    title: "Qual resultado esperado",
    aliases: ["Qual resultado esperado"],
  },
  {
    title: "Informações adicionais",
    aliases: ["Informções adicionais", "Informações adicionais"],
  },
  {
    title: "Prazo ou Marco relevante para essa solicitação",
    aliases: ["Prazo ou Marco relevante para essa solicitação"],
  },
  {
    title: "Tipo Solicitação",
    aliases: ["Tipo Solicitação", "TipoSolicitacao"],
    adoFieldKeys: ["Custom.TipoSolicitacao", "TipoSolicitacao"],
  },
  {
    title: "Área Solicitante",
    aliases: ["Área Solicitante", "AreaSolicitante"],
    adoFieldKeys: ["Custom.AreaSolicitante", "AreaSolicitante"],
  },
  {
    title: "Gestor",
    aliases: ["Gestor"],
    adoFieldKeys: ["Custom.Gestor", "Gestor"],
  },
  {
    title: "Email Solicitante",
    aliases: ["Email Solicitante", "EmailSolicitante"],
    adoFieldKeys: ["Custom.EmailSolicitante", "EmailSolicitante"],
  },
  {
    title: "Wiki URL",
    aliases: ["Wiki URL", "WikiURL"],
    adoFieldKeys: ["Custom.WikiURL", "WikiURL"],
  },
  {
    title: "SharePoint URL",
    aliases: ["SharePoint URL", "SharePointURL"],
    adoFieldKeys: ["Custom.SharePointURL", "SharePointURL"],
  },
  {
    title: "Perfil Envolvido",
    aliases: ["Perfil Envolvido", "PerfilEnvolvido"],
    adoFieldKeys: ["Custom.PerfilEnvolvido", "PerfilEnvolvido"],
  },
  {
    title: "Função Envolvida",
    aliases: ["Função Envolvida", "FuncaoEnvolvida"],
    adoFieldKeys: ["Custom.FuncaoEnvolvida", "FuncaoEnvolvida"],
  },
  {
    title: "Sistemas Envolvidos",
    aliases: ["Sistemas Envolvidos", "SistemasEnvolvidos"],
    adoFieldKeys: ["Custom.SistemasEnvolvidos", "SistemasEnvolvidos"],
  },
  {
    title: "Prazo Desejado",
    aliases: ["Prazo Desejado"],
    adoFieldKeys: ["Custom.PrazoDesejado", "PrazoDesejado"],
  },
];

function parseDescriptionSections(
  description?: string | null,
  fields?: Record<string, unknown> | null,
): DescriptionSection[] {
  const sections: DescriptionSection[] = [];
  const seenTitles = new Set<string>();

  if (description?.trim()) {
    const normalized = description.replace(/\r\n/g, "\n").trim();
    const aliasToCanonical = new Map(
      DESCRIPTION_SECTION_DEFINITIONS.flatMap((definition) =>
        definition.aliases.map((alias) => [alias.toLowerCase(), definition.title] as const),
      ),
    );

    const knownAliases = DESCRIPTION_SECTION_DEFINITIONS.flatMap((definition) => definition.aliases);
    const escapedKnownAliases = knownAliases.map((title) => title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const knownMarkerPattern = escapedKnownAliases.join("|");
    const genericMarkerPattern = "[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9 /()_-]{2,80}";
    const markerRegex = new RegExp(
      `(^|\\n)(?:#+\\s*)?(${knownMarkerPattern}|${genericMarkerPattern})\\s*:`,
      "g",
    );

    const matches = Array.from(normalized.matchAll(markerRegex))
      .map((match) => {
        const rawTitle = (match[2] ?? "").trim();
        const title = aliasToCanonical.get(rawTitle.toLowerCase()) ?? rawTitle;
        const markerText = match[0];
        const markerStart = match.index ?? 0;
        return { rawTitle, title, markerText, markerStart };
      })
      .filter((match) => Boolean(match.rawTitle));

    if (matches.length === 0) {
      sections.push({ title: "Descrição", content: normalized });
      seenTitles.add("Descrição");
    } else {
      matches.forEach((match, index) => {
        const contentStart = match.markerStart + match.markerText.length;
        const contentEnd = index + 1 < matches.length ? matches[index + 1].markerStart : normalized.length;
        const content = normalized.slice(contentStart, contentEnd).trim();

        sections.push({
          title: match.title,
          content: content || "—",
        });
        seenTitles.add(match.title);
      });
    }
  }

  const adoFields = fields || {};
  DESCRIPTION_SECTION_DEFINITIONS.forEach((definition) => {
    if (seenTitles.has(definition.title) || !definition.adoFieldKeys?.length) return;

    const values = definition.adoFieldKeys
      .map((fieldKey) => adoFields[fieldKey])
      .filter((value) => value != null && value !== "")
      .map((value) => formatAdoFieldValue(value))
      .filter((value) => value !== "—");

    if (values.length === 0) return;

    sections.push({
      title: definition.title,
      content: values.join("\n"),
    });
    seenTitles.add(definition.title);
  });

  return sections;
}

function formatAdoFieldValue(value: unknown): string {
  if (value == null || value === "") return "—";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return JSON.stringify(value, null, 2);
}

export default function IntakeDetailPage() {
  const { t, i18n } = useTranslation();
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const [productId, setProductId] = useState(localStorage.getItem("pl_product") ?? "");
  const [intake, setIntake] = useState<Intake | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [roadmapItems, setRoadmapItems] = useState<RoadmapItem[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [transitions, setTransitions] = useState<Transition[]>([]);
  const [discussion, setDiscussion] = useState<DiscussionEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingRelated, setLoadingRelated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [triageNotes, setTriageNotes] = useState("");
  const [decisionStatus, setDecisionStatus] = useState("under_review");
  const [processingStage, setProcessingStage] = useState("triage");
  const [adoState, setAdoState] = useState("Em Avaliação");
  const [dismissReason, setDismissReason] = useState("");
  const [selectedOpportunityId, setSelectedOpportunityId] = useState("");
  const [selectedRoadmapItemId, setSelectedRoadmapItemId] = useState("");
  const [responsibleMemberId, setResponsibleMemberId] = useState("");
  const [activeTab, setActiveTab] = useState<IntakeDetailTab>("overview");
  const [pendingPromotionAction, setPendingPromotionAction] = useState<PendingPromotionAction>(null);
  const [newDiscussionContent, setNewDiscussionContent] = useState("");
  const descriptionSections = parseDescriptionSections(intake?.description, intake?.raw_payload?.fields);
  const rawAdoFields = intake?.raw_payload?.fields || {};
  const overviewId = formatAdoFieldValue(rawAdoFields["System.Id"]);
  const overviewTitle = formatAdoFieldValue(rawAdoFields["System.Title"]);
  const overviewIterationPath = formatAdoFieldValue(rawAdoFields["System.IterationPath"]);
  const overviewCreatedAt = formatAdoFieldValue(rawAdoFields["System.CreatedDate"]);
  const overviewUpdatedAt = formatAdoFieldValue(rawAdoFields["System.ChangedDate"]);
  const requiresRejectionNote = adoState === "Rejeitado";
  const isResponsibleRequired = !responsibleMemberId;
  const isSaveTriageDisabled = busy || isResponsibleRequired || (requiresRejectionNote && !triageNotes.trim());
  const locale = i18n.language?.toLowerCase().startsWith("pt")
    ? "pt-BR"
    : i18n.language?.toLowerCase().startsWith("es")
      ? "es-ES"
      : "en-US";
  const getDecisionLabel = (value?: string | null) =>
    value ? t(`intakes.detail.options.decision.${value}`, value.replace(/_/g, " ")) : "—";
  const getProcessingLabel = (value?: string | null) =>
    value ? t(`intakes.detail.options.processing.${value}`, value.replace(/_/g, " ")) : "—";
  const getAdoStateLabel = (value?: string | null) =>
    value ? t(STATE_LABEL_KEYS[value] || "", value) : "—";
  const getDiscussionAuthorLabel = (entry: DiscussionEntry) =>
    entry.author_name || entry.author_email || t("intakes.detail.labels.adoUser");
  const hasOpportunityAndRoadmap = Boolean(intake?.opportunity_id && intake?.roadmap_item_id);
  const isOpportunityLinked = Boolean(intake?.opportunity_id);
  const effectiveProcessingStage =
    hasOpportunityAndRoadmap || intake?.processing_stage === "roadmap" ? "roadmap" : processingStage;
  const effectiveDecisionStatus =
    hasOpportunityAndRoadmap || intake?.decision_status === "converted_to_roadmap"
      ? "converted_to_roadmap"
      : decisionStatus;
  const isConvertedToOpportunity =
    !hasOpportunityAndRoadmap &&
    (intake?.processing_stage === "opportunity" || intake?.decision_status === "linked_to_opportunity");
  const canLinkInitiative = !isConvertedToOpportunity;
  const opportunityChanged = (selectedOpportunityId || "") !== (intake?.opportunity_id || "");
  const roadmapChanged = (selectedRoadmapItemId || "") !== (intake?.roadmap_item_id || "");
  const hasPromotionChanges = opportunityChanged || roadmapChanged;
  const canSavePromotion =
    !busy &&
    hasPromotionChanges &&
    (
      (selectedOpportunityId !== "" && opportunityChanged) ||
      (canLinkInitiative && selectedRoadmapItemId !== "" && roadmapChanged)
    );

  const loadDetail = async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const item = await apiGet<Intake>(`/intakes/${id}`);
      setIntake(item);
      setProductId(String(item.product_id ?? localStorage.getItem("pl_product") ?? ""));
      setTriageNotes(item.triage_notes || "");
      setDecisionStatus(item.decision_status || "under_review");
      setProcessingStage(item.processing_stage || "triage");
      setAdoState(item.ado_state || "Em Avaliação");
      setDismissReason(item.dismissed_reason || "");
      setSelectedOpportunityId(item.opportunity_id || "");
      setSelectedRoadmapItemId(item.roadmap_item_id || "");
      setResponsibleMemberId(item.responsible_member_id ? String(item.responsible_member_id) : "");

      const [opps, roadmapResponse, members] = item.product_id
        ? await Promise.all([
            apiGet<Opportunity[]>(`/opportunities/opportunities?product_id=${encodeURIComponent(String(item.product_id))}`).catch(() => []),
            apiGet<{ items: RoadmapItem[] }>(`/roadmap?product_id=${encodeURIComponent(String(item.product_id))}&page=1&size=200`).catch(() => ({ items: [] })),
            apiGet<TeamMember[]>(`/team-members/by-product/${encodeURIComponent(String(item.product_id))}`).then((rows) =>
              rows.filter((member) => {
                const role = String((member as unknown as { products?: Array<{ product_id: number; role?: string | null }> }).products?.find((p) => p.product_id === item.product_id)?.role || "").toLowerCase();
                return role === "po" || role === "product owner";
              }),
            ).catch(() => []),
          ])
        : [[], { items: [] }, []];
      setOpportunities(opps);
      setRoadmapItems(roadmapResponse.items || []);
      setTeamMembers(members);
    } catch (e: any) {
      setError(e?.message || t("intakes.detail.errors.load"));
      setIntake(null);
    } finally {
      setLoading(false);
    }
  };

  const loadRelated = async () => {
    if (!id) return;
    setLoadingRelated(true);
    try {
      const [transitionRows, discussionRows] = await Promise.all([
        apiGet<Transition[]>(`/intakes/${id}/transitions`).catch(() => []),
        apiGet<DiscussionEntry[]>(`/intakes/${id}/discussion`).catch(() => []),
      ]);
      setTransitions(transitionRows);
      setDiscussion(discussionRows);
    } finally {
      setLoadingRelated(false);
    }
  };

  useEffect(() => {
    loadDetail();
    loadRelated();
  }, [id]);

  const handleProductChange = (nextId: string) => {
    localStorage.setItem("pl_product", nextId);
    setProductId(nextId);
  };

  const runAction = async (action: () => Promise<void>) => {
    if (!intake) return;
    setBusy(true);
    setError("");
    try {
      await action();
      await loadDetail();
      await loadRelated();
    } catch (e: any) {
      setError(e?.message || t("intakes.detail.errors.action"));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTriage = async () => {
    if (!intake) return;
    if (requiresRejectionNote && !triageNotes.trim()) {
      setError(t("intakes.detail.errors.rejectionNotesRequired"));
      return;
    }

    await runAction(async () => {
      await apiPost(`/intakes/${intake.id}/triage`, {
        processing_stage: processingStage,
        decision_status: decisionStatus,
        triage_notes: triageNotes || null,
        ado_state: adoState,
        responsible_member_id: responsibleMemberId ? Number(responsibleMemberId) : null,
      });
    });
  };

  const handleCreateDiscussion = async () => {
    if (!intake || !newDiscussionContent.trim()) return;

    await runAction(async () => {
      await apiPost(`/intakes/${intake.id}/discussion`, {
        content: newDiscussionContent.trim(),
      });
      setNewDiscussionContent("");
      setActiveTab("discussion");
    });
  };

  const handleSavePromotion = async () => {
    if (!intake) return;
    if (!hasPromotionChanges) return;

    if (selectedOpportunityId && opportunityChanged) {
      await runAction(async () => {
        await apiPost(`/intakes/${intake.id}/link-opportunity`, {
          opportunity_id: selectedOpportunityId,
        });
      });
      return;
    }

    if (canLinkInitiative && selectedRoadmapItemId && roadmapChanged) {
      await runAction(async () => {
        await apiPost(`/intakes/${intake.id}/link-roadmap-item`, {
          roadmap_item_id: selectedRoadmapItemId,
        });
      });
    }
  };

  const confirmPendingPromotionAction = async () => {
    if (!intake || !pendingPromotionAction) return;

    switch (pendingPromotionAction.type) {
      case "link_opportunity":
        await runAction(async () => {
          await apiPost(`/intakes/${intake.id}/link-opportunity`, {
            opportunity_id: selectedOpportunityId,
          });
        });
        break;
      case "link_initiative":
        await runAction(async () => {
          await apiPost(`/intakes/${intake.id}/link-roadmap-item`, {
            roadmap_item_id: selectedRoadmapItemId,
          });
        });
        break;
      case "create_opportunity":
        await runAction(async () => {
          await apiPost(`/intakes/${intake.id}/create-opportunity`, {});
        });
        break;
      case "dismiss":
        await runAction(async () => {
          await apiPost(`/intakes/${intake.id}/dismiss`, {
            decision_status: decisionStatus,
            dismissed_reason: dismissReason,
            triage_notes: triageNotes || null,
            ado_state: "Rejeitado",
          });
        });
        break;
    }

    setPendingPromotionAction(null);
  };

  return (
    <ModuleLayout
      moduleIcon="◎"
      moduleName="INTAKES"
      moduleAccent="TRIAGE"
      selectedProductId={productId}
      onProductChange={handleProductChange}
    >
      <div className="mod-header">
        <div className="mod-header__left">
          <span className="mod-header__eyebrow">{t("intakes.detail.header.eyebrow")}</span>
          <h1 className="mod-header__title">{loading ? t("intakes.detail.loading.title") : intake?.title ?? t("intakes.detail.header.fallbackTitle")}</h1>
          {!loading && intake && (
            <p className="mod-header__meta">
              #{intake.ado_work_item_id} • {intake.ado_work_item_type} • {t("intakes.detail.meta.lastSync")} {fmt(intake.last_synced_at, locale)}
            </p>
          )}
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn-cancel" onClick={() => navigate("/modules/intakes")}>{t("intakes.detail.actions.back")}</button>
          <button className="btn-add" onClick={() => { loadDetail(); loadRelated(); }}>{t("intakes.detail.actions.refresh")}</button>
        </div>
      </div>

      {error && <div className="mod-error">⚠ {error}</div>}

      {loading || !intake ? (
        <div className="mod-table-wrap">
          <div className="mod-loading">{t("intakes.detail.loading.item")}</div>
        </div>
      ) : (
        <div className="mod-table-wrap" style={{ padding: 16 }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
            <Badge value={intake.ado_state} label={getAdoStateLabel(intake.ado_state)?.toUpperCase()} />
            <Badge value={intake.processing_stage} label={getProcessingLabel(intake.processing_stage)?.toUpperCase()} />
            <Badge value={intake.decision_status} label={getDecisionLabel(intake.decision_status)?.toUpperCase()} />
            <Badge value={intake.transition_sync_status} />
          </div>

          <div style={{ fontSize: 10, color: "#556677", marginBottom: 18 }}>
            {t("intakes.detail.meta.lastTransition")}: {getAdoStateLabel(intake.last_transition_from_state) || "—"} → {getAdoStateLabel(intake.last_transition_to_state) || "—"} • {t("intakes.detail.meta.actor")}: {intake.last_transition_actor || "—"}
          </div>

          {intake.opportunity_id && (
            <div style={{ marginBottom: 18 }}>
              <Link to={`/modules/opportunity-journey/${intake.opportunity_id}`} className="btn-icon" style={{ textDecoration: "none" }}>
                {t("intakes.detail.actions.openLinkedOpportunity")}
              </Link>
            </div>
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
            {[
              { key: "overview", label: t("intakes.detail.tabs.overview") },
              { key: "promotion", label: t("intakes.detail.tabs.promotion") },
              { key: "history", label: t("intakes.detail.tabs.history") },
              { key: "discussion", label: t("intakes.detail.tabs.discussion") },
              ...(descriptionSections.length > 0 ? [{ key: "description", label: t("intakes.detail.tabs.description") }] : []),
            ].map((tab) => (
              <button
                key={tab.key}
                className={activeTab === tab.key ? "btn-save" : "btn-cancel"}
                onClick={() => setActiveTab(tab.key as IntakeDetailTab)}
                style={{ minWidth: 140 }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <>
              <div
                className="mod-field-row"
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(110px, 0.7fr) minmax(240px, 1.65fr) minmax(240px, 1.65fr)",
                  gap: 12,
                  alignItems: "start",
                }}
              >
                <div className="mod-field">
                  <label className="mod-field__label">{t("intakes.detail.overview.id")}</label>
                  <input className="mod-input" value={overviewId} readOnly disabled />
                </div>
                <div className="mod-field">
                  <label className="mod-field__label">{t("intakes.detail.overview.adoTitle")}</label>
                  <input className="mod-input" value={overviewTitle} readOnly disabled />
                </div>
                <div className="mod-field">
                  <label className="mod-field__label">{t("intakes.detail.overview.iterationPath")}</label>
                  <input className="mod-input" value={overviewIterationPath} readOnly disabled />
                </div>
              </div>

              <div
                className="mod-field-row"
                style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12, alignItems: "start" }}
              >
                <div className="mod-field">
                  <label className="mod-field__label">{t("intakes.detail.overview.createdAt")}</label>
                  <input className="mod-input" value={overviewCreatedAt} readOnly disabled />
                </div>
                <div className="mod-field">
                  <label className="mod-field__label">{t("intakes.detail.overview.updatedAt")}</label>
                  <input className="mod-input" value={overviewUpdatedAt} readOnly disabled />
                </div>
              </div>

              <div
                className="mod-field-row"
                style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12, alignItems: "start" }}
              >
                <div className="mod-field">
                  <label className="mod-field__label">{t("intakes.detail.fields.processingStage")}</label>
                  <select
                    className="mod-select"
                    value={effectiveProcessingStage}
                    onChange={(e) => setProcessingStage(e.target.value)}
                  >
                    {PROCESSING_OPTIONS
                      .filter((opt) => {
                        if (opt.value === "roadmap" && !intake.roadmap_item_id) return false;
                        return true;
                      })
                      .map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(opt.labelKey)}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="mod-field">
                  <label className="mod-field__label">{t("intakes.detail.fields.decisionStatus")}</label>
                  <select
                    className="mod-select"
                    value={effectiveDecisionStatus}
                    onChange={(e) => setDecisionStatus(e.target.value)}
                  >
                    {DECISION_OPTIONS
                      .filter((opt) => {
                        if (opt.value === "converted_to_roadmap" && !intake.roadmap_item_id) return false;
                        return true;
                      })
                      .map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(opt.labelKey)}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div
                className="mod-field-row"
                style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12, alignItems: "start" }}
              >
                <div className="mod-field">
                  <label className="mod-field__label">
                    {t("intakes.detail.fields.adoState")} {requiresRejectionNote ? <span style={{ color: "#ff4466" }}>*</span> : null}
                  </label>
                  <select className="mod-select" value={adoState} onChange={(e) => setAdoState(e.target.value)}>
                    {STATE_OPTIONS.map((state) => (
                      <option key={state} value={state}>
                        {getAdoStateLabel(state)}
                      </option>
                    ))}
                  </select>
                  <div style={{ fontSize: 9, color: "#556677", marginTop: 4 }}>
                    {t("intakes.detail.meta.lastStateSync")}: {fmt(intake.last_state_synced_at, locale)}
                  </div>
                  {intake.last_transition_error && (
                    <div style={{ fontSize: 9, color: "#ff4466", marginTop: 4 }}>
                      {t("intakes.detail.meta.lastSyncError")}: {intake.last_transition_error}
                    </div>
                  )}
                </div>

                <div className="mod-field">
                  <label className="mod-field__label">{t("intakes.detail.fields.responsible")}</label>
                  <select className="mod-select" value={responsibleMemberId} onChange={(e) => setResponsibleMemberId(e.target.value)}>
                    <option value="">{t("intakes.detail.placeholders.selectResponsible")}</option>
                    {teamMembers.map((member) => (
                      <option key={member.member_id} value={String(member.member_id)}>
                        {member.full_name}{member.email ? ` • ${member.email}` : ""}
                      </option>
                    ))}
                  </select>
                  <div style={{ fontSize: 9, color: "#556677", marginTop: 4 }}>
                    {isResponsibleRequired ? t("intakes.detail.hints.responsibleRequired") : t("intakes.detail.hints.responsible")}
                  </div>
                </div>
              </div>

              {requiresRejectionNote && (
                <div className="mod-field">
                  <label className="mod-field__label">
                    {t("intakes.detail.fields.triageNotes")} <span style={{ color: "#ff4466" }}>*</span>
                  </label>
                  <textarea className="mod-input" rows={6} value={triageNotes} onChange={(e) => setTriageNotes(e.target.value)} style={{ resize: "vertical" }} />
                  <div style={{ fontSize: 9, color: "#ff4466", marginTop: 4 }}>
                    {t("intakes.detail.rejectionNoteHint")}
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                <button className="btn-save" disabled={isSaveTriageDisabled} onClick={() => void handleSaveTriage()}>
                  {busy ? t("intakes.detail.actions.saving") : t("intakes.detail.actions.saveTriage")}
                </button>
              </div>
            </>
          )}

          {activeTab === "promotion" && (
            <>
              <div className="mod-field">
                <label className="mod-field__label">{t("intakes.detail.fields.linkOpportunity")}</label>
                <select className="mod-select" value={selectedOpportunityId} onChange={(e) => setSelectedOpportunityId(e.target.value)}>
                  <option value="">{t("intakes.detail.placeholders.selectOpportunity")}</option>
                  {opportunities.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.title} • {getDecisionLabel(o.status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mod-field">
                <label className="mod-field__label">{t("intakes.detail.fields.linkInitiative")}</label>
                <select
                  className="mod-select"
                  value={selectedRoadmapItemId}
                  onChange={(e) => setSelectedRoadmapItemId(e.target.value)}
                  disabled={busy || !canLinkInitiative}
                >
                  <option value="">{t("intakes.detail.placeholders.selectInitiative")}</option>
                  {roadmapItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} • {item.status}
                    </option>
                  ))}
                </select>
              </div>

              {pendingPromotionAction && (
                <div
                  style={{
                    marginBottom: 12,
                    border: "1px solid rgba(255,153,0,0.35)",
                    background: "rgba(255,153,0,0.08)",
                    padding: 12,
                    display: "grid",
                    gap: 10,
                  }}
                >
                  <div style={{ fontSize: 11, color: "#ffd089", lineHeight: 1.5 }}>
                    {pendingPromotionAction.message}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button className="btn-save" disabled={busy} onClick={() => void confirmPendingPromotionAction()}>
                      {busy ? t("intakes.detail.actions.processing") : t("intakes.detail.actions.confirm")}
                    </button>
                    <button className="btn-cancel" disabled={busy} onClick={() => setPendingPromotionAction(null)}>
                      {t("intakes.detail.actions.cancel")}
                    </button>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                <button
                  className="btn-icon"
                  disabled={busy || isOpportunityLinked}
                  onClick={() =>
                    setPendingPromotionAction({
                      type: "create_opportunity",
                      message: t("intakes.detail.confirmations.createOpportunity"),
                    })
                  }
                >
                  {t("intakes.detail.actions.createOpportunity")}
                </button>
              </div>

              {isOpportunityLinked && !intake.roadmap_item_id && (
                <div
                  style={{
                    marginBottom: 12,
                    border: "1px solid rgba(0,212,255,0.2)",
                    background: "rgba(0,212,255,0.06)",
                    padding: 12,
                    fontSize: 11,
                    color: "#9fd9f6",
                    lineHeight: 1.5,
                  }}
                >
                  {t("intakes.detail.hints.initiativeCreationMovedToPromotionGate", {
                    defaultValue:
                      "A criação de initiative foi movida para Opportunity Journey > Journey > Promotion Gate.",
                  })}
                </div>
              )}

              <div className="mod-field">
                <label className="mod-field__label">{t("intakes.detail.fields.dismissReason")}</label>
                <input className="mod-input" value={dismissReason} onChange={(e) => setDismissReason(e.target.value)} />
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  className="btn-icon btn-icon--danger"
                  disabled={busy || !dismissReason.trim()}
                  onClick={() =>
                    setPendingPromotionAction({
                      type: "dismiss",
                      message: t("intakes.detail.confirmations.dismiss"),
                    })
                  }
                >
                  {t("intakes.detail.actions.dismiss")}
                </button>

                {intake.ado_url && (
                  <a href={intake.ado_url} target="_blank" rel="noreferrer" className="btn-icon" style={{ textDecoration: "none" }}>
                    {t("intakes.detail.actions.openInAdo")}
                  </a>
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
                <button
                  className="btn-save"
                  disabled={!canSavePromotion}
                  onClick={() => void handleSavePromotion()}
                >
                  {busy ? t("intakes.detail.actions.processing") : t("intakes.detail.actions.save")}
                </button>
              </div>
            </>
          )}

          {activeTab === "history" && (
            <>
              {loadingRelated ? (
                <div style={{ fontSize: 10, color: "#7899b0" }}>{t("intakes.detail.history.loading")}</div>
              ) : transitions.length === 0 ? (
                <div style={{ fontSize: 10, color: "#556677" }}>{t("intakes.detail.history.empty")}</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {transitions.map((transition) => (
                    <div key={transition.id} style={{ border: "1px solid rgba(0,212,255,0.08)", padding: "8px 10px", background: "rgba(0,212,255,0.03)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                        <div style={{ fontSize: 10, color: "#c8dce8" }}>
                      {getAdoStateLabel(transition.from_ado_state) || "—"} → {getAdoStateLabel(transition.to_ado_state)}
                        </div>
                        <Badge value={transition.sync_status} label={t(`intakes.detail.options.sync.${transition.sync_status}`, transition.sync_status)?.toUpperCase()} />
                      </div>
                      <div style={{ fontSize: 9, color: "#7899b0", marginTop: 4 }}>
                        {fmt(transition.created_at, locale)} • {t("intakes.detail.meta.actor")}: {transition.actor_name || "—"}
                      </div>
                      <div style={{ fontSize: 9, color: "#556677", marginTop: 2 }}>
                        {t("intakes.detail.meta.stage")}: {getProcessingLabel(transition.from_processing_stage) || "—"} → {getProcessingLabel(transition.to_processing_stage) || "—"} • {t("intakes.detail.meta.decision")}: {getDecisionLabel(transition.from_decision_status) || "—"} → {getDecisionLabel(transition.to_decision_status) || "—"}
                      </div>
                      {transition.sync_error && <div style={{ fontSize: 9, color: "#ff4466", marginTop: 4 }}>{transition.sync_error}</div>}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === "discussion" && (
            <>
              <div className="mod-field" style={{ marginBottom: 16 }}>
                <label className="mod-field__label">{t("intakes.detail.tabs.discussion")}</label>
                <textarea
                  className="mod-input"
                  rows={4}
                  value={newDiscussionContent}
                  onChange={(e) => setNewDiscussionContent(e.target.value)}
                  style={{ resize: "vertical" }}
                  placeholder={t("intakes.detail.discussion.placeholder")}
                />
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                  <button className="btn-save" disabled={busy || !newDiscussionContent.trim()} onClick={() => void handleCreateDiscussion()}>
                    {busy ? t("intakes.detail.actions.saving") : t("intakes.detail.actions.addNote")}
                  </button>
                  <button className="btn-cancel" disabled={busy || !newDiscussionContent} onClick={() => setNewDiscussionContent("")}>
                    {t("intakes.detail.actions.cancel")}
                  </button>
                </div>
              </div>

              {loadingRelated ? (
                <div style={{ fontSize: 10, color: "#7899b0" }}>{t("intakes.detail.discussion.loading")}</div>
              ) : discussion.length === 0 ? (
                <div style={{ fontSize: 10, color: "#556677" }}>{t("intakes.detail.discussion.empty")}</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {discussion.map((entry) => (
                    <div key={entry.id} style={{ border: "1px solid rgba(192,132,252,0.12)", padding: "8px 10px", background: "rgba(192,132,252,0.04)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                        <div style={{ fontSize: 10, color: "#c8dce8" }}>{getDiscussionAuthorLabel(entry)}</div>
                        <div style={{ fontSize: 9, color: "#7899b0" }}>{fmt(entry.published_at || entry.created_at, locale)}</div>
                      </div>
                      <div style={{ fontSize: 11, color: "#9fb3c8", marginTop: 6, whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{entry.content}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === "description" && (
            <div
              style={{
                display: "grid",
                gap: 12,
                maxHeight: "65vh",
                overflowY: "auto",
                paddingRight: 8,
              }}
            >
              {descriptionSections.length === 0 ? (
                <div style={{ fontSize: 10, color: "#556677" }}>{t("intakes.detail.empty.adoFields")}</div>
              ) : (
                descriptionSections.map((section) => (
                  <div
                    key={section.title}
                    style={{
                      border: "1px solid rgba(0,212,255,0.12)",
                      background: "rgba(0,212,255,0.03)",
                      padding: 12,
                    }}
                  >
                    <div style={{ fontSize: 10, letterSpacing: 1.2, color: "#00d4ff", marginBottom: 8 }}>
                      {t(`intakes.detail.descriptionSections.${section.title}`, section.title).toUpperCase()}
                    </div>
                    <div style={{ fontSize: 11, color: "#9fb3c8", whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
                      {section.content}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </ModuleLayout>
  );
}
