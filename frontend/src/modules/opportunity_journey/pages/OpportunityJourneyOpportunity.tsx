import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { apiGet, apiPatch, apiPost } from "../../../shared/services/api";
import { Badge, Fld, FldView, StageSection } from "./OpportunityJourneyShared";

export interface OppArea { id:string; opportunity_id:string; area_id:number; area_name?:string; impact_type:string; is_primary:boolean; notes?:string; }
export interface OppSource { id:string; opportunity_id:string; source_type:string; source_system?:string; external_reference?:string; external_url?:string; requester_reference?:string; requester_name?:string; sponsor_reference?:string; sponsor_name?:string; original_context?:string; received_at?:string; is_primary:boolean; }
export interface OppAssessmentSummary { id:string; assessment_type:string; recommendation?:string; assessed_by?:string; assessed_at?:string; created_at:string; }
export interface Opp { id:string; product_id:number; title:string; description?:string; origin?:string; source_type?:string; source_system?:string; external_reference?:string; external_url?:string; requester_reference?:string; requester_name?:string; sponsor_reference?:string; sponsor_name?:string; received_at?:string; original_context?:string; impacted_area_id?:number; impacted_area_name?:string; impacted_areas?:OppArea[]; responsible_stakeholder_id?:number; responsible_name?:string; identified_at?:string; status:string; journey_stage?:string; lifecycle_status?:string; priority:number; primary_source?:OppSource|null; latest_assessment?:OppAssessmentSummary|null; created_at:string; updated_at:string; }
export interface BizArea { id:number; area_name:string; area_type:string; }
export interface OppStakeholder { stakeholder_id:number; full_name:string; position_title?:string; }
interface AreaLeaderStakeholder { stakeholder_id: number; full_name: string; position_title?: string; areas: { area_name: string; leadership_level?: string }[]; }

const ORIGIN_KEYS = ["intake","customer_feedback","internal_analysis","market_research","stakeholder_request","support_tickets","competitive_analysis","data_analysis","team_suggestion","regulatory_compliance","user_interview","nps_survey","other"] as const;

function isIntakeOriginOpportunity(opp?:Opp|null) {
  if (!opp) return false;
  return opp.source_type === "external_demand_system"
    && opp.source_system === "azure_devops"
    && !!opp.external_reference;
}

export function OppDetailModal({ opp, initialMode, onClose, onSaved, bizAreas, oppStakeholders }:{
  opp:Opp; initialMode:"view"|"edit"; onClose:()=>void; onSaved:(o:Opp)=>void;
  bizAreas:BizArea[]; oppStakeholders:OppStakeholder[];
}) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<"view"|"edit">(initialMode);
  const [form, setForm] = useState({ title:opp.title, description:opp.description??"", origin:opp.origin??"", impacted_area_id:opp.impacted_area_id?String(opp.impacted_area_id):"", responsible_stakeholder_id:opp.responsible_stakeholder_id?String(opp.responsible_stakeholder_id):"", identified_at:opp.identified_at??"", status:opp.status, priority:opp.priority });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const save = async () => {
    if (!form.title.trim()) return;
    setSaving(true); setErr("");
    const body = { ...form, identified_at:form.identified_at||null, description:form.description||null, origin:form.origin||null, impacted_area_id:form.impacted_area_id?Number(form.impacted_area_id):null, responsible_stakeholder_id:form.responsible_stakeholder_id?Number(form.responsible_stakeholder_id):null };
    try {
      const updated = await apiPatch<Opp>(`/opportunities/opportunities/${opp.id}`, body);
      onSaved(updated); onClose();
    } catch {
      setErr(t("discovery.err_save"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mod-overlay" onClick={onClose}>
      <div className="mod-modal" style={{ maxWidth:780 }} onClick={e=>e.stopPropagation()}>
        <div className="mod-modal__header">
          <div>
            <span className="mod-modal__eyebrow">{t("discovery.opportunity_journey_eyebrow")}</span>
            <h3 className="mod-modal__title">
              {mode==="view" ? t("discovery.modal_view_opp","OPPORTUNITY") : t("discovery.modal_edit_opp")} <span>{t("discovery.modal_opp_subtitle")}</span>
            </h3>
          </div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            {mode==="view" && <button className="btn-icon" style={{ fontSize:9 }} onClick={e=>{ e.stopPropagation(); setMode("edit"); }}>{t("discovery.btn_edit")}</button>}
            <button className="mod-modal__close" onClick={onClose}>✕</button>
          </div>
        </div>
        <div className="mod-modal__body" style={{ overflowY:"auto", maxHeight:"70vh" }}>
          {err && <div className="mod-error" style={{ marginBottom:12 }}>⚠ {err}</div>}
          {mode === "view" ? (
            <div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 }}>
                <h2 style={{ fontSize:18, fontWeight:700, color:"#00d4ff", margin:0, flex:1 }}>{opp.title}</h2>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginLeft:16 }}>
                  <Badge v={opp.status} />
                  <span style={{ fontSize:11, color:"#7899b0", fontWeight:700 }}>P{opp.priority}</span>
                </div>
              </div>
              {opp.description && <div style={{ fontSize:12, color:"#7899b0", lineHeight:1.6, marginBottom:20, padding:"10px 14px", background:"rgba(0,212,255,0.03)", border:"1px solid rgba(0,212,255,0.1)", borderRadius:3 }}>{opp.description}</div>}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 24px" }}>
                <FldView lbl={t("discovery.field_origin")} val={opp.origin ? t(`discovery.origin_${opp.origin}`, {defaultValue:opp.origin}) : undefined} />
                <FldView lbl={t("discovery.field_impacted_area")} val={opp.impacted_area_name} />
                <FldView lbl={t("discovery.field_responsible")} val={opp.responsible_name} />
                <FldView lbl={t("discovery.field_identified_at")} val={opp.identified_at} />
              </div>
            </div>
          ) : (
            <div>
              <Fld lbl={t("discovery.field_title")}><input className="mod-input" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} /></Fld>
              <Fld lbl={t("discovery.field_description")}><textarea className="mod-textarea" style={{ minHeight:64 }} value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} /></Fld>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
                <Fld lbl={t("discovery.field_origin")}><select className="mod-select" value={form.origin} onChange={e=>setForm(p=>({...p,origin:e.target.value}))}><option value="">—</option>{ORIGIN_KEYS.map(k=><option key={k} value={k}>{t(`discovery.origin_${k}`)}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_impacted_area")}><select className="mod-select" value={form.impacted_area_id} onChange={e=>setForm(p=>({...p,impacted_area_id:e.target.value}))}><option value="">—</option>{bizAreas.map(a=><option key={a.id} value={a.id}>{a.area_name}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_responsible")}><select className="mod-select" value={form.responsible_stakeholder_id} onChange={e=>setForm(p=>({...p,responsible_stakeholder_id:e.target.value}))}><option value="">—</option>{oppStakeholders.map(s=><option key={s.stakeholder_id} value={s.stakeholder_id}>{s.full_name}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_identified_at")}><input className="mod-input" type="date" value={form.identified_at} onChange={e=>setForm(p=>({...p,identified_at:e.target.value}))} /></Fld>
                <Fld lbl={t("discovery.field_status")}><select className="mod-select" value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))}>{["identified","under_investigation","validated","paused","discarded","forwarded_to_roadmap"].map(v=><option key={v} value={v}>{t(`discovery.opp_status_${v}`)}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_priority")}><div className="influence-grid">{[1,2,3,4,5].map(n=><button key={n} type="button" className={`influence-btn ${form.priority===n?"influence-btn--active":""}`} onClick={()=>setForm(p=>({...p,priority:n}))}>{n}</button>)}</div></Fld>
              </div>
            </div>
          )}
        </div>
        <div className="mod-modal__footer">
          <button className="btn-cancel" onClick={onClose}>{t("discovery.btn_cancel")}</button>
          {mode==="view"
            ? <button className="btn-save" onClick={()=>setMode("edit")}>{t("discovery.btn_edit")} →</button>
            : <button className="btn-save" onClick={save} disabled={saving}>{saving?t("discovery.btn_saving"):t("discovery.btn_save")}</button>
          }
        </div>
      </div>
    </div>
  );
}

export function OppInlineForm({ opp, bizAreas, oppStakeholders, onSaved, saveRef }:{ opp:Opp; bizAreas:BizArea[]; oppStakeholders:OppStakeholder[]; onSaved:(o:Opp)=>void; saveRef?:React.MutableRefObject<(()=>Promise<void>)|null> }) {
  const { t } = useTranslation();
  const intakeOrigin = isIntakeOriginOpportunity(opp);
  const normalizedOrigin = intakeOrigin ? "intake" : (opp.origin ?? "");
  const [form, setForm] = useState({ title:opp.title, description:opp.description??"", origin:normalizedOrigin, impacted_area_id:opp.impacted_area_id?String(opp.impacted_area_id):"", responsible_stakeholder_id:opp.responsible_stakeholder_id?String(opp.responsible_stakeholder_id):"", identified_at:opp.identified_at??"", status:opp.status, priority:opp.priority });
  useEffect(()=>{ setForm({ title:opp.title, description:opp.description??"", origin:isIntakeOriginOpportunity(opp) ? "intake" : (opp.origin ?? ""), impacted_area_id:opp.impacted_area_id?String(opp.impacted_area_id):"", responsible_stakeholder_id:opp.responsible_stakeholder_id?String(opp.responsible_stakeholder_id):"", identified_at:opp.identified_at??"", status:opp.status, priority:opp.priority }); },[opp.id, opp.origin, opp.impacted_area_id, opp.responsible_stakeholder_id, opp.identified_at, opp.status, opp.priority]);
  const save = useCallback(async()=>{
    const body = { ...form, origin:intakeOrigin ? "intake" : (form.origin||null), identified_at:form.identified_at||null, description:form.description||null, impacted_area_id:form.impacted_area_id?Number(form.impacted_area_id):null, responsible_stakeholder_id:form.responsible_stakeholder_id?Number(form.responsible_stakeholder_id):null };
    const updated = await apiPatch<Opp>(`/opportunities/opportunities/${opp.id}`, body);
    onSaved(updated);
  },[form, intakeOrigin, opp.id, onSaved]);
  useEffect(()=>{ if(saveRef) saveRef.current = save; },[save, saveRef]);

  return (
    <div>
      <Fld lbl={t("discovery.field_title")}><input className="mod-input" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} /></Fld>
      <Fld lbl={t("discovery.field_description")}><textarea className="mod-textarea" style={{ minHeight:64 }} value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} /></Fld>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
        <Fld lbl={t("discovery.field_origin")}><select className="mod-select" value={form.origin} disabled={intakeOrigin} onChange={e=>setForm(p=>({...p,origin:e.target.value}))}><option value="">—</option>{ORIGIN_KEYS.map(k=><option key={k} value={k}>{k==="intake" ? "Intake" : t(`discovery.origin_${k}`, { defaultValue:k })}</option>)}</select></Fld>
        <Fld lbl={t("discovery.field_impacted_area")}><select className="mod-select" value={form.impacted_area_id} onChange={e=>setForm(p=>({...p,impacted_area_id:e.target.value}))}><option value="">—</option>{bizAreas.map(a=><option key={a.id} value={a.id}>{a.area_name}</option>)}</select></Fld>
        <Fld lbl={t("discovery.field_responsible")}><select className="mod-select" value={form.responsible_stakeholder_id} onChange={e=>setForm(p=>({...p,responsible_stakeholder_id:e.target.value}))}><option value="">—</option>{oppStakeholders.map(s=><option key={s.stakeholder_id} value={s.stakeholder_id}>{s.full_name}</option>)}</select></Fld>
        <Fld lbl={t("discovery.field_identified_at")}><input className="mod-input" type="date" value={form.identified_at} onChange={e=>setForm(p=>({...p,identified_at:e.target.value}))} /></Fld>
        <Fld lbl={t("discovery.field_status")}><select className="mod-select" value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))}>{["identified","under_investigation","validated","paused","discarded","forwarded_to_roadmap"].map(v=><option key={v} value={v}>{t(`discovery.opp_status_${v}`)}</option>)}</select></Fld>
        <Fld lbl={t("discovery.field_priority")}><div style={{ display:"flex", gap:4 }}>{[1,2,3,4,5].map(n=><button key={n} type="button" style={{ padding:"2px 8px", cursor:"pointer", fontFamily:"var(--font-mono,monospace)", fontSize:9, letterSpacing:1, background:form.priority===n?"#1a4a6b":"transparent", border:"1px solid "+(form.priority===n?"#2d7aad":"rgba(0,212,255,0.2)"), color:form.priority===n?"#e0f0ff":"#7899b0", borderRadius:2 }} onClick={()=>setForm(p=>({...p,priority:n}))}>{n}</button>)}</div></Fld>
      </div>
    </div>
  );
}

export function TabSources({ oppId, sources, onReload, saveRef }:{ oppId:string; sources:OppSource[]; onReload:()=>Promise<void>|void; saveRef?:React.MutableRefObject<(()=>Promise<void>)|null> }) {
  const { t } = useTranslation();
  const SOURCE_TYPES = ["stakeholder_request","customer_feedback","data_analysis","market_research","consultant_discovery","external_demand_system","workshop","regulatory_requirement","internal_analysis","other"];
  const primary = sources.find(s=>s.is_primary) ?? sources[0] ?? null;
  const intakeLocked = primary?.source_type === "external_demand_system" && primary?.source_system === "azure_devops" && !!primary?.external_reference;
  const EMPTY = { source_type:"other", source_system:"", external_reference:"", external_url:"", requester_reference:"", requester_name:"", sponsor_reference:"", sponsor_name:"", received_at:"", original_context:"", is_primary:true };
  const [form, setForm] = useState({ ...EMPTY, ...(primary ? { source_type:primary.source_type, source_system:primary.source_system??"", external_reference:primary.external_reference??"", external_url:primary.external_url??"", requester_reference:primary.requester_reference??"", requester_name:primary.requester_name??"", sponsor_reference:primary.sponsor_reference??"", sponsor_name:primary.sponsor_name??"", received_at:primary.received_at??"", original_context:primary.original_context??"", is_primary:primary.is_primary } : {}) });
  const [areaLeaders, setAreaLeaders] = useState<AreaLeaderStakeholder[]>([]);

  useEffect(()=>{
    apiGet<{items:AreaLeaderStakeholder[]}>("/stakeholders?leaders_only=true&size=200")
      .then(r=>setAreaLeaders(r.items ?? []))
      .catch(()=>setAreaLeaders([]));
  },[]);

  useEffect(()=>{
    const p = sources.find(s=>s.is_primary) ?? sources[0] ?? null;
    if (p) setForm({ source_type:p.source_type, source_system:p.source_system??"", external_reference:p.external_reference??"", external_url:p.external_url??"", requester_reference:p.requester_reference??"", requester_name:p.requester_name??"", sponsor_reference:p.sponsor_reference??"", sponsor_name:p.sponsor_name??"", received_at:p.received_at??"", original_context:p.original_context??"", is_primary:p.is_primary });
    else setForm({...EMPTY});
  },[sources]);

  const save = useCallback(async () => {
    const payload = { ...form, source_system:form.source_system||null, external_reference:form.external_reference||null, external_url:form.external_url||null, requester_reference:form.requester_reference||null, requester_name:form.requester_name||null, sponsor_reference:form.sponsor_reference||null, sponsor_name:form.sponsor_name||null, received_at:form.received_at||null, original_context:form.original_context||null };
    if (primary) await apiPatch(`/opportunities/opportunity-sources/${primary.id}`, payload);
    else await apiPost(`/opportunities/opportunities/${oppId}/sources`, { ...payload, is_primary:true });
    await onReload();
  },[form, primary, oppId, onReload]);

  useEffect(()=>{ if(saveRef) saveRef.current = save; },[save, saveRef]);

  const handleSponsorSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    if (!selectedId) { setForm(p=>({...p, sponsor_name:"", sponsor_reference:""})); return; }
    const leader = areaLeaders.find(l=>String(l.stakeholder_id)===selectedId);
    if (leader) {
      setForm(p=>({...p, sponsor_name:leader.full_name, sponsor_reference:String(leader.stakeholder_id)}));
    }
  };

  const selectedSponsorId = areaLeaders.find(l=>l.full_name===form.sponsor_name)?.stakeholder_id ?? (form.sponsor_reference && !isNaN(Number(form.sponsor_reference)) ? Number(form.sponsor_reference) : "");

  return (
    <StageSection title={t("discovery.sources_title")} subtitle={t("discovery.assess_sources_subtitle")}>
      <div>
        <div style={{ marginBottom:14, display:"flex", alignItems:"center", gap:8 }}>
          <span className="mod-header__eyebrow" style={{ fontSize:10 }}>{t("discovery.sources_title")}</span>
          {primary && <span style={{ fontSize:8, letterSpacing:1, padding:"1px 5px", border:"1px solid rgba(0,212,255,0.3)", color:"#7899b0" }}>{t("discovery.editing_primary_source")}</span>}
        </div>
        <Fld lbl={t("discovery.source_field_type")}><select className="mod-select" value={form.source_type} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,source_type:e.target.value}))}>{SOURCE_TYPES.map(v=><option key={v} value={v}>{t(`discovery.source_type_${v}`,{defaultValue:v.replace(/_/g," ").toUpperCase()})}</option>)}</select></Fld>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
          <Fld lbl={t("discovery.source_field_system")}><input className="mod-input" value={form.source_system} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,source_system:e.target.value}))} /></Fld>
          <Fld lbl={t("discovery.source_field_external_reference")}><input className="mod-input" value={form.external_reference} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,external_reference:e.target.value}))} /></Fld>
          <Fld lbl={t("discovery.source_field_requester_name")}><input className="mod-input" value={form.requester_name} onChange={e=>setForm(p=>({...p,requester_name:e.target.value}))} /></Fld>
          <Fld lbl={t("discovery.source_field_received_at")}><input className="mod-input" type="datetime-local" value={form.received_at} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,received_at:e.target.value}))} /></Fld>
          <Fld lbl={t("discovery.source_field_sponsor_name")} help={areaLeaders.length === 0 ? t("discovery.sponsor_no_leaders_hint","Nenhum líder de área cadastrado") : undefined}>
            <select className="mod-select" value={String(selectedSponsorId)} onChange={handleSponsorSelect}>
              <option value="">— {t("discovery.source_field_sponsor_name")} —</option>
              {areaLeaders.map(leader=>{
                const areaNames = leader.areas?.slice(0,2).map(a=>a.area_name).join(", ") ?? "";
                return (
                  <option key={leader.stakeholder_id} value={String(leader.stakeholder_id)}>
                    {leader.full_name}{areaNames ? ` · ${areaNames}` : ""}{leader.position_title ? ` (${leader.position_title})` : ""}
                  </option>
                );
              })}
            </select>
          </Fld>
          {form.sponsor_name && !areaLeaders.find(l=>l.full_name===form.sponsor_name) && (
            <Fld lbl={t("discovery.source_field_sponsor_name") + " (legado)"}>
              <input className="mod-input" value={form.sponsor_name} readOnly disabled style={{ color:"#7899b0", fontStyle:"italic" }} />
            </Fld>
          )}
        </div>
        <Fld lbl={t("discovery.source_field_external_url")}><input className="mod-input" value={form.external_url} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,external_url:e.target.value}))} /></Fld>
        <Fld lbl={t("discovery.source_field_context")}><textarea className="mod-textarea" value={form.original_context} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,original_context:e.target.value}))} /></Fld>
      </div>
    </StageSection>
  );
}
