import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import ModuleLayout from "../../../shared/components/ModuleLayout";
import { apiDelete, apiGet, apiPatch, apiPost } from "../../../shared/services/api";
import type { Paginated } from "../../../shared/services/api";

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
  role?: string;
  influence: number;
  interest: number;
  power_level?: number;
  alignment_level?: number;
  risk_level?: number;
  sentiment?: string;
  expectation?: string;
  concern?: string;
  strategy?: string;
  created_at: string;
  updated_at: string;
  areas: StakeholderArea[];
}

interface BusinessAreaOption {
  id: number;
  area_name: string;
  area_type: string;
  area_color?: string;
}

interface CompanyOption {
  company_id: number;
  company_name: string;
  is_active?: boolean;
}

interface StakeholderForm {
  full_name: string;
  position_title: string;
  company_id: string;
  email: string;
  notes: string;
  is_active: boolean;
  role: string;
  influence: string;
  interest: string;
}

const PAGE_SIZE_OPTIONS = [10, 20, 50];
const TCOLORS: Record<string, string> = {
  STRATEGIC: "#c084fc",
  OPERATIONAL: "#00d4ff",
  SUPPORT: "#00ff88",
  TECHNOLOGY: "#00e5cc",
  COMMERCIAL: "#ff9900",
};

const EMPTY_FORM: StakeholderForm = {
  full_name: "",
  position_title: "",
  company_id: "",
  email: "",
  notes: "",
  is_active: true,
  role: "",
  influence: "3",
  interest: "3",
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
  const [statusFilter, setStatusFilter] = useState<"" | "active" | "inactive">("");

  const [areas, setAreas] = useState<BusinessAreaOption[]>([]);
  const [companies, setCompanies] = useState<CompanyOption[]>([]);

  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [editing, setEditing] = useState<Stakeholder | null>(null);
  const [form, setForm] = useState<StakeholderForm>({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiGet<{ total?: number; items?: BusinessAreaOption[] }>("/business-areas?active_only=true&size=200")
      .then((r) => setAreas(r.items ?? []))
      .catch(() => setAreas([]));

    apiGet<Paginated<CompanyOption>>("/companies?page=1&size=200")
      .then((r) => setCompanies((r.items ?? []).filter((company) => company.is_active !== false)))
      .catch(() => setCompanies([]));
  }, []);

  const load = async (targetPage = page) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("page", String(targetPage));
      params.set("size", String(size));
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
  }, [filterArea, search, leadersOnly, statusFilter, size]);

  useEffect(() => {
    load(page);
  }, [page]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setError("");
    setModal("create");
  };

  const openEdit = (item: Stakeholder) => {
    setEditing(item);
    setForm({
      full_name: item.full_name ?? "",
      position_title: item.position_title ?? "",
      company_id: item.company_id ? String(item.company_id) : "",
      email: item.email ?? "",
      notes: item.notes ?? "",
      is_active: item.is_active,
      role: item.role ?? "",
      influence: String(item.influence ?? 3),
      interest: String(item.interest ?? 3),
    });
    setError("");
    setModal("edit");
  };

  const closeModal = () => {
    setModal(null);
    setEditing(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleSave = async () => {
    if (!form.full_name.trim()) {
      setError(t("stakeholders.err_save"));
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload = {
        full_name: form.full_name.trim(),
        position_title: form.position_title.trim() || null,
        company_id: form.company_id ? Number(form.company_id) : null,
        email: form.email.trim() || null,
        notes: form.notes.trim() || null,
        is_active: form.is_active,
        role: form.role.trim() || null,
        influence: Number(form.influence || 3),
        interest: Number(form.interest || 3),
      };

      const wasCreate = modal === "create";

      if (wasCreate) {
        await apiPost<Stakeholder>("/stakeholders", payload);
      } else if (editing) {
        await apiPatch<Stakeholder>(`/stakeholders/${editing.stakeholder_id}`, payload);
      }

      closeModal();
      if (wasCreate) {
        setPage(1);
        await load(1);
      } else {
        await load(page);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t("stakeholders.err_save"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t("stakeholders.confirm_delete"))) return;
    try {
      await apiDelete(`/stakeholders/${id}`);
      load(page);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t("stakeholders.err_delete"));
    }
  };

  const getQuadrant = (item: Stakeholder) => quadrant(item.influence ?? 3, item.interest ?? 3);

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
          <button className="btn-add" type="button" onClick={openCreate}>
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
                        <button className="btn-icon" type="button" onClick={() => openEdit(item)}>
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

      {modal && (
        <div className="mod-overlay" onClick={closeModal}>
          <div className="mod-modal" style={{ maxWidth: 720, width: "95vw" }} onClick={(e) => e.stopPropagation()}>
            <div className="mod-modal__header">
              <div>
                <span className="mod-modal__eyebrow">// STAKEHOLDER //</span>
                <h3 className="mod-modal__title">
                  {modal === "create" ? t("stakeholders.modal_new") : t("stakeholders.modal_edit")} <span>STAKEHOLDER</span>
                </h3>
              </div>
              <button className="mod-modal__close" onClick={closeModal}>✕</button>
            </div>

            <div className="mod-modal__body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label className="mod-label">{t("stakeholders.field_full_name")}</label>
                  <input
                    className="mod-input"
                    value={form.full_name}
                    onChange={(e) => setForm((current) => ({ ...current, full_name: e.target.value }))}
                    placeholder={t("stakeholders.placeholder_full_name")}
                  />
                </div>

                <div>
                  <label className="mod-label">{t("stakeholders.field_position")}</label>
                  <input
                    className="mod-input"
                    value={form.position_title}
                    onChange={(e) => setForm((current) => ({ ...current, position_title: e.target.value }))}
                    placeholder={t("stakeholders.placeholder_position")}
                  />
                </div>

                <div>
                  <label className="mod-label">{t("stakeholders.field_company")}</label>
                  <select
                    className="mod-select"
                    value={form.company_id}
                    onChange={(e) => setForm((current) => ({ ...current, company_id: e.target.value }))}
                  >
                    <option value="">{t("stakeholders.select_company")}</option>
                    {companies.map((company) => (
                      <option key={company.company_id} value={String(company.company_id)}>
                        {company.company_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label className="mod-label">{t("stakeholders.field_email")}</label>
                  <input
                    className="mod-input"
                    value={form.email}
                    onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))}
                    placeholder={t("stakeholders.placeholder_email")}
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label className="mod-label">{t("stakeholders.field_notes")}</label>
                  <textarea
                    className="mod-input"
                    rows={5}
                    value={form.notes}
                    onChange={(e) => setForm((current) => ({ ...current, notes: e.target.value }))}
                    placeholder={t("stakeholders.placeholder_notes")}
                  />
                </div>

                <div>
                  <label className="mod-label">{t("stakeholders.products_role_label")}</label>
                  <input
                    className="mod-input"
                    value={form.role}
                    onChange={(e) => setForm((current) => ({ ...current, role: e.target.value }))}
                    placeholder={t("stakeholders.products_role_placeholder")}
                  />
                </div>

                <div>
                  <label className="mod-label">INFLUÊNCIA (1–5)</label>
                  <select
                    className="mod-select"
                    value={form.influence}
                    onChange={(e) => setForm((current) => ({ ...current, influence: e.target.value }))}
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <option key={value} value={String(value)}>
                        {value}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mod-label">INTERESSE (1–5)</label>
                  <select
                    className="mod-select"
                    value={form.interest}
                    onChange={(e) => setForm((current) => ({ ...current, interest: e.target.value }))}
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <option key={value} value={String(value)}>
                        {value}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    id="stakeholder-active"
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm((current) => ({ ...current, is_active: e.target.checked }))}
                  />
                  <label htmlFor="stakeholder-active" className="mod-label" style={{ margin: 0 }}>
                    {t("stakeholders.col_status")}
                  </label>
                </div>
              </div>
            </div>

            <div className="mod-modal__footer">
              <button className="btn-cancel" onClick={closeModal}>
                {t("stakeholders.btn_cancel")}
              </button>
              <button className="btn-save" onClick={handleSave} disabled={saving || !form.full_name.trim()}>
                {saving ? t("stakeholders.btn_saving") : t("stakeholders.btn_save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </ModuleLayout>
  );
}
