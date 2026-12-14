import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import ModuleLayout from "../../../shared/components/ModuleLayout";
import { apiDelete, apiGet } from "../../../shared/services/api";
import type { Paginated } from "../../../shared/services/api";

interface StakeholderProduct {
  id: number;
  product_id: number;
  role?: string;
  influence: number;
  interest: number;
  is_active: boolean;
  created_at: string;
}

interface StakeholderArea {
  id: number;
  company_id: number;
  company_name: string;
  business_area_id: number;
  area_name: string;
  area_type: string;
  area_color?: string;
  role_in_area?: string;
  leadership_level?: string;
  is_active: boolean;
  is_current: boolean;
  started_at?: string;
}

interface Stakeholder {
  stakeholder_id: number;
  full_name: string;
  position_title?: string;
  company_id?: number;
  email?: string;
  notes?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  products: StakeholderProduct[];
  areas: StakeholderArea[];
}

interface BusinessAreaOption {
  id: number;
  area_name: string;
  area_type: string;
  area_color?: string;
}

const PAGE_SIZE_OPTIONS = [10, 20, 50];
const TCOLORS: Record<string, string> = {
  STRATEGIC: "#c084fc",
  OPERATIONAL: "#00d4ff",
  SUPPORT: "#00ff88",
  TECHNOLOGY: "#00e5cc",
  COMMERCIAL: "#ff9900",
};

const quadrant = (influence: number, interest: number) => {
  if (influence >= 3 && interest >= 3) return { label: "GERENCIE DE PERTO", color: "#ff6b6b" };
  if (influence >= 3 && interest < 3) return { label: "MANTENHA SATISFEITO", color: "#ff9900" };
  if (influence < 3 && interest >= 3) return { label: "MANTENHA INFORMADO", color: "#00d4ff" };
  return { label: "MONITORE", color: "#7899b0" };
};

export default function StakeholdersPage() {
  const { t } = useTranslation();

  const [productId, setProductId] = useState(localStorage.getItem("pl_product") ?? "");
  const [items, setItems] = useState<Stakeholder[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [filterArea, setFilterArea] = useState("");
  const [search, setSearch] = useState("");
  const [leadersOnly, setLeadersOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"" | "active" | "inactive">("active");

  const pid = productId ? parseInt(productId, 10) : undefined;
  const [products, setProducts] = useState<{ product_id: number; name: string }[]>([]);
  const [areas, setAreas] = useState<BusinessAreaOption[]>([]);

  useEffect(() => {
    apiGet<{ total: number; items: { product_id: number; name: string }[] }>("/products?size=100")
      .then((r) => setProducts(r.items ?? []))
      .catch(() => setProducts([]));
  }, []);

  useEffect(() => {
    apiGet<{ total?: number; items?: BusinessAreaOption[] }>("/business-areas?active_only=true&size=200")
      .then((r) => setAreas(r.items ?? []))
      .catch(() => setAreas([]));
  }, []);

  const load = async (targetPage = page, overrideProductId?: number | null) => {
    setLoading(true);
    setError("");
    try {
      const effectiveProductId = overrideProductId === null ? undefined : (overrideProductId ?? pid);
      const params = new URLSearchParams();
      params.set("page", String(targetPage));
      params.set("size", String(size));
      if (effectiveProductId) params.set("product_id", String(effectiveProductId));
      if (filterArea) params.set("area_id", filterArea);
      if (search.trim()) params.set("search", search.trim());
      if (leadersOnly) params.set("leaders_only", "true");
      if (statusFilter === "active") params.set("is_active", "true");
      if (statusFilter === "inactive") params.set("is_active", "false");

      const r = await apiGet<Paginated<Stakeholder>>(`/stakeholders?${params.toString()}`);
      setItems(r.items ?? []);
      setTotal(r.total ?? 0);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t("stakeholders.err_load"));
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    load(1);
  }, [productId, filterArea, search, leadersOnly, statusFilter, size]);

  useEffect(() => {
    load(page);
  }, [page]);

  const handleDelete = async (id: number) => {
    if (!confirm(t("stakeholders.confirm_delete"))) return;
    try {
      await apiDelete(`/stakeholders/${id}`);
      load(page);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t("stakeholders.err_delete"));
    }
  };

  const getQuadrant = (item: Stakeholder) => {
    if (pid) {
      const assoc = item.products.find((p) => p.product_id === pid && p.is_active);
      if (assoc) return quadrant(assoc.influence, assoc.interest);
    }
    const fallback = item.products.find((p) => p.is_active);
    return fallback ? quadrant(fallback.influence, fallback.interest) : quadrant(3, 3);
  };

  const areaName = filterArea
    ? areas.find((area) => String(area.id) === filterArea)?.area_name ?? null
    : null;

  const totalPages = Math.max(1, Math.ceil(total / size));
  const pageStart = total === 0 ? 0 : (page - 1) * size + 1;
  const pageEnd = Math.min(page * size, total);

  const pageNumbers = useMemo(() => {
    const maxVisible = 5;
    const start = Math.max(1, page - Math.floor(maxVisible / 2));
    const end = Math.min(totalPages, start + maxVisible - 1);
    const adjustedStart = Math.max(1, end - maxVisible + 1);
    return Array.from({ length: end - adjustedStart + 1 }, (_, index) => adjustedStart + index);
  }, [page, totalPages]);

  return (
    <ModuleLayout
      moduleIcon="◉"
      moduleName={t("stakeholders.module_name")}
      moduleAccent={t("stakeholders.module_accent")}
      selectedProductId={productId}
      onProductChange={(id) => {
        localStorage.setItem("pl_product", id);
        setProductId(id);
      }}
    >
      <div className="mod-header">
        <div className="mod-header__left">
          <span className="mod-header__eyebrow">{t("stakeholders.eyebrow")}</span>
          <h1 className="mod-header__title">
            {t("stakeholders.title")} <span>{t("stakeholders.title_accent")}</span>
          </h1>
          <p className="mod-header__meta">
            {t("stakeholders.meta", { count: total })}
            {areaName && <span style={{ color: "#00d4ff", marginLeft: 10 }}>| {areaName}</span>}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>
          <button
            className="btn-add"
            type="button"
            onClick={() => setError(t("stakeholders.msg_edit_unavailable"))}
          >
            {t("stakeholders.btn_new")}
          </button>
        </div>
      </div>

      {error && <div className="mod-error">⚠ {error}</div>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(220px, 1.4fr) repeat(4, minmax(140px, 0.8fr))",
          gap: 8,
          marginBottom: 12,
        }}
      >
        <input
          className="mod-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("stakeholders.filter_search_placeholder")}
        />

        <select className="mod-select" value={filterArea} onChange={(e) => setFilterArea(e.target.value)}>
          <option value="">{t("stakeholders.filter_all_areas")}</option>
          {areas.map((area) => (
            <option key={area.id} value={String(area.id)}>
              {area.area_name}
            </option>
          ))}
        </select>

        <select
          className="mod-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "" | "active" | "inactive")}
        >
          <option value="">{t("stakeholders.filter_all_status")}</option>
          <option value="active">{t("stakeholders.filter_status_active")}</option>
          <option value="inactive">{t("stakeholders.filter_status_inactive")}</option>
        </select>

        <select
          className="mod-select"
          value={leadersOnly ? "leaders" : "all"}
          onChange={(e) => setLeadersOnly(e.target.value === "leaders")}
        >
          <option value="all">{t("stakeholders.filter_all_people")}</option>
          <option value="leaders">{t("stakeholders.filter_leaders_only")}</option>
        </select>

        <select className="mod-select" value={String(size)} onChange={(e) => setSize(Number(e.target.value))}>
          {PAGE_SIZE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t("stakeholders.filter_page_size", { count: option })}
            </option>
          ))}
        </select>
      </div>

      <div className="mod-table-wrap">
        {loading ? (
          <div className="mod-loading">{t("stakeholders.loading")}</div>
        ) : items.length === 0 ? (
          <div className="mod-empty">
            <div className="mod-empty__icon">◉</div>
            <div className="mod-empty__title">{t("stakeholders.empty_title")}</div>
            <div className="mod-empty__sub">{t("stakeholders.empty_sub")}</div>
          </div>
        ) : (
          <table className="mod-table">
            <thead>
              <tr>
                <th>{t("stakeholders.col_name")}</th>
                <th>{t("stakeholders.col_position")}</th>
                <th>{t("stakeholders.col_areas")}</th>
                <th>{t("stakeholders.col_quadrant")}</th>
                <th>{t("stakeholders.col_status")}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const q = getQuadrant(item);
                const activeAreas = [...new Set((item.areas ?? []).filter((area) => area.is_active).map((area) => area.area_name).filter(Boolean))];

                return (
                  <tr key={item.stakeholder_id} style={{ opacity: item.is_active ? 1 : 0.55 }}>
                    <td><strong>{item.full_name}</strong></td>
                    <td style={{ color: "#7899b0" }}>{item.position_title || "—"}</td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {activeAreas.length === 0 ? (
                          <span style={{ color: "#7899b0", fontSize: 10 }}>—</span>
                        ) : (
                          activeAreas.map((name) => {
                            const area = item.areas.find((entry) => entry.area_name === name);
                            const accent = area?.area_color || (area?.area_type ? TCOLORS[area.area_type] : undefined) || "#7899b0";
                            return (
                              <span
                                key={name}
                                style={{
                                  fontSize: 9,
                                  letterSpacing: 1,
                                  color: "#c8dce8",
                                  border: `1px solid ${accent}55`,
                                  padding: "1px 5px",
                                }}
                              >
                                {name}
                              </span>
                            );
                          })
                        )}
                      </div>
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: 9,
                          letterSpacing: 1,
                          color: q.color,
                          border: `1px solid ${q.color}40`,
                          padding: "2px 6px",
                        }}
                      >
                        {q.label}
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: 9,
                          letterSpacing: 1,
                          color: item.is_active ? "#00c853" : "#7899b0",
                          border: `1px solid ${item.is_active ? "rgba(0,200,83,0.35)" : "rgba(120,153,176,0.35)"}`,
                          padding: "2px 6px",
                        }}
                      >
                        {item.is_active ? t("stakeholders.filter_status_active") : t("stakeholders.filter_status_inactive")}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="btn-icon"
                          type="button"
                          onClick={() => setError(t("stakeholders.msg_edit_unavailable"))}
                        >
                          {t("stakeholders.btn_edit")}
                        </button>
                        <button
                          className="btn-icon btn-icon--danger"
                          type="button"
                          onClick={() => handleDelete(item.stakeholder_id)}
                        >
                          {t("stakeholders.btn_del")}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {total > 0 && (
          <div className="mod-pagination" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span>
              {pageStart}–{pageEnd} {t("stakeholders.pagination_of")} {total}
            </span>

            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <button className="btn-page" disabled={page === 1} onClick={() => setPage(1)}>
                «
              </button>
              <button className="btn-page" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>
                {t("stakeholders.btn_prev")}
              </button>

              {pageNumbers.map((pageNumber) => (
                <button
                  key={pageNumber}
                  className="btn-page"
                  onClick={() => setPage(pageNumber)}
                  style={{
                    minWidth: 34,
                    background: pageNumber === page ? "rgba(0,212,255,0.18)" : undefined,
                    borderColor: pageNumber === page ? "rgba(0,212,255,0.45)" : undefined,
                    color: pageNumber === page ? "#00d4ff" : undefined,
                  }}
                >
                  {pageNumber}
                </button>
              ))}

              <button className="btn-page" disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}>
                {t("stakeholders.btn_next")}
              </button>
              <button className="btn-page" disabled={page >= totalPages} onClick={() => setPage(totalPages)}>
                »
              </button>
            </div>
          </div>
        )}
      </div>
    </ModuleLayout>
  );
}
