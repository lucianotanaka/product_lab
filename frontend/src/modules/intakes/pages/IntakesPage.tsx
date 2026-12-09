import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import ModuleLayout from "../../../shared/components/ModuleLayout";
import { apiGet, apiPost } from "../../../shared/services/api";

type IntakeSla = {
  tracked: boolean;
  paused: boolean;
  has_sla: boolean;
  business_days_elapsed: number;
  business_days_paused: number;
  business_days_active: number;
  target_business_days: number;
  max_business_days: number;
  progress_pct: number;
  status: string;
  deadline_at?: string | null;
  started_at?: string | null;
};

type Intake = {
  id: string;
  product_id: number;
  opportunity_id?: string | null;
  roadmap_item_id?: string | null;
  responsible_member_id?: number | null;
  processing_stage: string;
  decision_status: string;
  transition_sync_status?: string;
  ado_work_item_id: string;
  ado_work_item_type: string;
  title: string;
  ado_state?: string | null;
  sla: IntakeSla;
};

const DEFAULT_ADO_STATE_FILTERS = ["Novo", "Em Avaliação", "Aguardando Informações"] as const;
const INTAKE_SYNC_TYPES = new Set(["intake"]);
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];
const PAGE_SIZE_STORAGE_KEY = "pl_intakes_page_size";

type TeamMemberLite = {
  member_id: number;
  full_name: string;
};

const loadStoredPageSize = (): number => {
  try {
    const stored = parseInt(localStorage.getItem(PAGE_SIZE_STORAGE_KEY) ?? "", 10);
    return PAGE_SIZE_OPTIONS.includes(stored) ? stored : 5;
  } catch {
    return 5;
  }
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
  const resolvedLabel = label || (value ? value.replace(/_/g, " ").toUpperCase() : "—");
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
      {resolvedLabel}
    </span>
  );
}

const slaColor = (sla?: IntakeSla | null) => {
  if (!sla?.has_sla) return "#445566";
  if (sla.status === "breached") return "#ff4466";
  if (sla.status === "warning") return "#ff9900";
  if (sla.status === "paused") return "#00d4ff";
  return "#00ff88";
};

function formatTimelineDate(value?: string | null) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("pt-BR");
}

function SlaTimeline({ sla, t }: { sla?: IntakeSla | null; t: (key: string, defaultValue?: string) => string }) {
  const color = slaColor(sla);
  const startLabel = formatTimelineDate(sla?.started_at);
  const endLabel = formatTimelineDate(sla?.deadline_at);
  const activeDays = sla?.business_days_active ?? 0;
  const targetDays = sla?.target_business_days ?? 0;
  const progress = sla?.has_sla ? Math.max(6, Math.min(sla.progress_pct, 100)) : 6;
  const statusLabel =
    sla?.status === "breached"
      ? t("intakes.list.sla.statusBreached")
      : sla?.status === "warning"
      ? t("intakes.list.sla.statusWarning")
      : sla?.status === "paused"
      ? t("intakes.list.sla.statusPaused")
      : sla?.has_sla
      ? t("intakes.list.sla.statusOnTrack")
      : t("intakes.list.sla.statusNa");
  const ratioLabel = sla?.has_sla ? `${activeDays}/${targetDays}` : t("intakes.list.sla.statusNa");

  return (
    <div style={{ minWidth: 290 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "70px 70px minmax(120px, 1fr) 70px",
          gap: 10,
          alignItems: "center",
        }}
      >
        <div>
          <div style={{ fontSize: 9, color: "#556677", marginBottom: 3, letterSpacing: 0.8 }}>{t("intakes.list.sla.start", "START")}</div>
          <div style={{ fontSize: 10, color: "#9cb3c7" }}>{startLabel}</div>
        </div>
        <div>
          <div style={{ fontSize: 9, color: "#556677", marginBottom: 3, letterSpacing: 0.8 }}>{t("intakes.list.sla.end", "END")}</div>
          <div style={{ fontSize: 10, color: "#9cb3c7" }}>{endLabel}</div>
        </div>
        <div>
          <div style={{ fontSize: 9, color: "#556677", marginBottom: 5, letterSpacing: 0.8 }}>{t("intakes.list.sla.timeline", "TIMELINE")}</div>
          <div
            style={{
              width: "100%",
              height: 16,
              borderRadius: 999,
              background: "rgba(91, 52, 27, 0.45)",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                background: color,
                borderRadius: 999,
                boxShadow: `0 0 12px ${color}55`,
              }}
            />
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 11, color, fontWeight: 700 }}>{ratioLabel}</div>
          <div style={{ fontSize: 8, color: "#7899b0", letterSpacing: 0.8 }}>{statusLabel}</div>
        </div>
      </div>
    </div>
  );
}

type Connection = {
  id: string;
  name: string;
  provider: string;
  scope: string;
  company_id?: number;
  product_id?: number;
  params: Record<string, string>;
  is_active: boolean;
};

const normalizeSyncTypes = (rawValue: unknown): string[] => {
  if (Array.isArray(rawValue)) {
    return rawValue
      .map((item) => String(item || "").trim().toLowerCase())
      .filter(Boolean);
  }
  return String(rawValue || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
};

export default function IntakesPage() {
  const { t: rawT } = useTranslation();
  const navigate = useNavigate();
  const [productId, setProductId] = useState(localStorage.getItem("pl_product") ?? "");
  const [rows, setRows] = useState<Intake[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshToken, setRefreshToken] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(loadStoredPageSize);
  const [memberNames, setMemberNames] = useState<Record<number, string>>({});
  const [selectedAdoStates, setSelectedAdoStates] = useState<string[]>([...DEFAULT_ADO_STATE_FILTERS]);

  const t = (
    key: string,
    fallbackOrOptions?: string | Record<string, unknown>,
    maybeOptions?: Record<string, unknown>,
  ) => {
    if (typeof fallbackOrOptions === "string") {
      return rawT(key, { ...(maybeOptions ?? {}), defaultValue: fallbackOrOptions });
    }
    return rawT(key, fallbackOrOptions);
  };

  const getDecisionLabel = (value?: string | null) =>
    value ? t(`intakes.detail.options.decision.${value}`, value.replace(/_/g, " ")) : "—";
  const getProcessingLabel = (value?: string | null) =>
    value ? t(`intakes.detail.options.processing.${value}`, value.replace(/_/g, " ")) : "—";
  const getAdoStateLabel = (value?: string | null) =>
    value ? t(`intakes.detail.options.adoState.${value}`, value) : "—";

  const reload = async () => {
    setLoading(true);
    setError("");
    try {
      const qs = productId ? `?product_id=${encodeURIComponent(productId)}` : "";
      const intakesData = await apiGet<Intake[]>(`/intakes${qs}`);
      setRows(intakesData);
      setPage(1);

      const productIds = Array.from(new Set(intakesData.map((item) => item.product_id).filter((id) => id != null)));
      const memberLists = await Promise.all(
        productIds.map((pid) =>
          apiGet<TeamMemberLite[]>(`/team-members/by-product/${encodeURIComponent(String(pid))}`).catch(() => [] as TeamMemberLite[]),
        ),
      );
      const names: Record<number, string> = {};
      memberLists.flat().forEach((member) => {
        if (member?.member_id != null) names[member.member_id] = member.full_name;
      });
      setMemberNames(names);
    } catch (e: any) {
      setError(e?.message || t("intakes.list.errors.load"));
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, [productId, refreshToken]);

  const handleSync = async () => {
    if (!productId || syncing) return;
    setSyncing(true);
    setError("");
    try {
      const productScopeConnections = await apiGet<Connection[]>(`/integrations/connections?product_id=${encodeURIComponent(productId)}`);
      const globalConnections = await apiGet<Connection[]>("/integrations/connections?scope=global");
      const dedupedConnections = [...productScopeConnections, ...globalConnections.filter((connection) => !productScopeConnections.some((item) => item.id === connection.id))];

      const eligibleConnections = dedupedConnections.filter((connection) => {
        if (!connection.is_active) return false;
        if (connection.provider !== "azure_devops") return false;
        const syncTypes = normalizeSyncTypes(connection.params?.sync_types);
        return syncTypes.length > 0 && syncTypes.every((item) => INTAKE_SYNC_TYPES.has(item));
      });

      if (!eligibleConnections.length) {
        throw new Error("Nenhuma conexão ativa do ADO configurada para Work Item Type = Intake foi encontrada.");
      }

      for (const connection of eligibleConnections) {
        await apiPost(`/integrations/connections/${connection.id}/sync`, {});
      }

      setRefreshToken((value) => value + 1);
    } catch (e: any) {
      const detail = e?.detail;
      const message =
        typeof detail === "string"
          ? detail
          : detail?.message || e?.message || "Erro ao executar sync de intakes.";
      setError(message);
    } finally {
      setSyncing(false);
    }
  };

  const grouped = useMemo(
    () => ({
      triage: rows.filter((r) => r.processing_stage === "triage"),
      opportunity: rows.filter((r) => r.processing_stage === "opportunity"),
      roadmap: rows.filter((r) => r.processing_stage === "roadmap"),
      dismissed: rows.filter((r) => r.processing_stage === "dismissed"),
    }),
    [rows],
  );

  const availableAdoStates = useMemo(() => {
    const seen = new Set<string>();
    const orderedDefaults = DEFAULT_ADO_STATE_FILTERS.filter((state) =>
      rows.some((row) => row.ado_state === state),
    );
    const others = rows
      .map((row) => row.ado_state?.trim())
      .filter((state): state is string => Boolean(state))
      .filter((state) => {
        if (seen.has(state)) return false;
        seen.add(state);
        return !DEFAULT_ADO_STATE_FILTERS.includes(state as (typeof DEFAULT_ADO_STATE_FILTERS)[number]);
      });

    return [...orderedDefaults, ...others];
  }, [rows]);

  const filteredRows = useMemo(() => {
    if (!selectedAdoStates.length) return rows;
    return rows.filter((row) => row.ado_state && selectedAdoStates.includes(row.ado_state));
  }, [rows, selectedAdoStates]);

  const total = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, currentPage, pageSize]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  useEffect(() => {
    setSelectedAdoStates((current) => {
      const validCurrent = current.filter((state) => availableAdoStates.includes(state));
      if (validCurrent.length) return validCurrent;

      const fallbackDefaults = DEFAULT_ADO_STATE_FILTERS.filter((state) => availableAdoStates.includes(state));
      return fallbackDefaults.length ? fallbackDefaults : availableAdoStates;
    });
  }, [availableAdoStates]);

  const toggleAdoState = (state: string) => {
    setSelectedAdoStates((current) => {
      if (current.includes(state)) {
        return current.filter((item) => item !== state);
      }
      return [...current, state];
    });
    setPage(1);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
    try {
      localStorage.setItem(PAGE_SIZE_STORAGE_KEY, String(size));
    } catch {
      /* ignore storage errors */
    }
  };

  const getResponsibleLabel = (memberId?: number | null) => {
    const name = memberId != null ? memberNames[memberId] : undefined;
    return name || t("intakes.list.table.responsiblePending");
  };

  const handleProductChange = (id: string) => {
    localStorage.setItem("pl_product", id);
    setProductId(id);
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
          <span className="mod-header__eyebrow">{t("intakes.list.header.eyebrow")}</span>
          <h1 className="mod-header__title">
            {t("intakes.list.header.title")} <span>{t("intakes.list.header.titleAccent")}</span>
          </h1>
          <p className="mod-header__meta">{t("intakes.list.header.meta", { count: rows.length })}</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button className="btn-add" onClick={handleSync} disabled={!productId || syncing}>
            {syncing ? t("intakes.list.actions.syncing", "⟳ SYNCING...") : t("intakes.list.actions.sync", "⟳ SYNC")}
          </button>
          <button className="btn-add" onClick={() => setRefreshToken((v) => v + 1)}>
            {t("intakes.list.actions.refresh")}
          </button>
        </div>
      </div>

      {error && <div className="mod-error">⚠ {error}</div>}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        <Badge value={`triage (${grouped.triage.length})`} label={t("intakes.list.badges.triage", { count: grouped.triage.length }).toUpperCase()} />
        <Badge value={`opportunity (${grouped.opportunity.length})`} label={t("intakes.list.badges.opportunity", { count: grouped.opportunity.length }).toUpperCase()} />
        <Badge value={`roadmap (${grouped.roadmap.length})`} label={t("intakes.list.badges.roadmap", { count: grouped.roadmap.length }).toUpperCase()} />
        <Badge value={`dismissed (${grouped.dismissed.length})`} label={t("intakes.list.badges.dismissed", { count: grouped.dismissed.length }).toUpperCase()} />
      </div>

      {!loading && availableAdoStates.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
          <div style={{ fontSize: 10, color: "#7899b0", letterSpacing: 1 }}>
            {t("intakes.list.filters.adoState").toUpperCase()}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {availableAdoStates.map((state) => {
              const active = selectedAdoStates.includes(state);
              return (
                <button
                  key={state}
                  type="button"
                  className="btn-page"
                  onClick={() => toggleAdoState(state)}
                  style={{
                    opacity: active ? 1 : 0.55,
                    borderColor: active ? `${badgeColor(state)}66` : undefined,
                    color: active ? badgeColor(state) : undefined,
                  }}
                >
                  {getAdoStateLabel(state).toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {loading ? (
        <div className="mod-empty">
          <div className="mod-empty__icon">◎</div>
          <div className="mod-empty__title">{t("intakes.list.loading.title")}</div>
          <div className="mod-empty__sub">{t("intakes.list.loading.subtitle")}</div>
        </div>
      ) : rows.length === 0 ? (
        <div className="mod-empty">
          <div className="mod-empty__icon">◎</div>
          <div className="mod-empty__title">{t("intakes.list.empty.title")}</div>
          <div className="mod-empty__sub">{t("intakes.list.empty.subtitle")}</div>
        </div>
      ) : filteredRows.length === 0 ? (
        <div className="mod-empty">
          <div className="mod-empty__icon">◎</div>
          <div className="mod-empty__title">{t("intakes.list.empty.filteredTitle")}</div>
          <div className="mod-empty__sub">{t("intakes.list.empty.filteredSubtitle")}</div>
        </div>
      ) : (
        <div className="mod-table-wrap" style={{ overflowX: "auto" }}>
          <table className="mod-table">
            <thead>
              <tr>
                <th>{t("intakes.list.table.title")}</th>
                <th style={{ width: 320, textAlign: "center" }}>{t("intakes.list.table.slaTimeline")}</th>
                <th style={{ width: 100, textAlign: "center" }}>{t("intakes.list.table.adoState")}</th>
                <th style={{ width: 110, textAlign: "center" }}>{t("intakes.list.table.processing")}</th>
                <th style={{ width: 120, textAlign: "center" }}>{t("intakes.list.table.decision")}</th>
                <th style={{ width: 90, textAlign: "center" }}>{t("intakes.list.table.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => navigate(`/modules/intakes/${row.id}`)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(`/modules/intakes/${row.id}`);
                    }
                  }}
                  tabIndex={0}
                  style={{ cursor: "pointer" }}
                >
                  <td>
                    <div style={{ fontWeight: 600, color: "#c8dce8", fontSize: 12 }}>{row.title}</div>
                    <div style={{ fontSize: 10, color: "#7899b0" }}>
                      {t("intakes.list.table.adoItem", { id: row.ado_work_item_id, type: row.ado_work_item_type })}
                    </div>
                    <div style={{ fontSize: 9, color: "#556677", marginTop: 2 }}>
                      {t("intakes.list.table.links", { opportunity: row.opportunity_id || "—", roadmap: row.roadmap_item_id || "—" })}
                    </div>
                    <div style={{ fontSize: 10, marginTop: 3, color: row.responsible_member_id && memberNames[row.responsible_member_id] ? "#9cb3c7" : "#ff9900" }}>
                      {t("intakes.list.table.responsible", { name: getResponsibleLabel(row.responsible_member_id) })}
                    </div>
                  </td>
                  <td style={{ textAlign: "left" }}>
                    <SlaTimeline sla={row.sla} t={t} />
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <Badge value={row.ado_state} label={getAdoStateLabel(row.ado_state)?.toUpperCase()} />
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <Badge value={row.processing_stage} label={getProcessingLabel(row.processing_stage)?.toUpperCase()} />
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <Badge value={row.decision_status} label={getDecisionLabel(row.decision_status)?.toUpperCase()} />
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <Link
                      to={`/modules/intakes/${row.id}`}
                      className="btn-icon"
                      style={{ fontSize: 9, padding: "2px 7px", textDecoration: "none" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {t("intakes.list.actions.open")}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {total > 0 && (
            <div className="mod-pagination" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginTop: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <span>
                  {t("intakes.list.pagination.range", {
                    start: (currentPage - 1) * pageSize + 1,
                    end: Math.min(currentPage * pageSize, total),
                    total,
                  })}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 10, color: "#7899b0" }}>{t("intakes.list.pagination.itemsPerPage")}</span>
                  <select
                    className="mod-select"
                    style={{ width: 110, fontSize: 10, padding: "8px 26px 8px 10px" }}
                    value={pageSize}
                    onChange={(e) => handlePageSizeChange(parseInt(e.target.value, 10))}
                  >
                    {PAGE_SIZE_OPTIONS.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mod-pagination__btns" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 10, color: "#7899b0" }}>
                  {t("intakes.list.pagination.pageOf", { page: currentPage, totalPages })}
                </span>
                <button className="btn-page" disabled={currentPage === 1} onClick={() => setPage((p) => p - 1)}>
                  {t("intakes.list.pagination.previous")}
                </button>
                <button className="btn-page" disabled={currentPage >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  {t("intakes.list.pagination.next")}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </ModuleLayout>
  );
}
