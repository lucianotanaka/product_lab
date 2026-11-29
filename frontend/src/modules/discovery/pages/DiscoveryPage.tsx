import { useEffect, useState, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import ModuleLayout from "../../../shared/components/ModuleLayout";
import { useAuth } from "../../../contexts/AuthContext";
import { apiGet, apiPost, apiPatch } from "../../../shared/services/api";

interface OppArea { id:string; opportunity_id:string; area_id:number; area_name?:string; impact_type:string; is_primary:boolean; notes?:string; }
interface OppSource { id:string; opportunity_id:string; source_type:string; source_system?:string; external_reference?:string; external_url?:string; requester_reference?:string; requester_name?:string; sponsor_reference?:string; sponsor_name?:string; original_context?:string; received_at?:string; is_primary:boolean; }
interface OppAssessmentSummary { id:string; assessment_type:string; recommendation?:string; assessed_by?:string; assessed_at?:string; created_at:string; }
interface OppAssessment {
  id:string; opportunity_id:string; assessment_type:string;
  problem_clarity:string; evidence_strength:string; business_impact:string;
  expected_outcome_clarity:string; potential_business_value:string; strategic_alignment:string;
  urgency:string; business_uncertainty:string; solution_uncertainty:string; initial_viability:string;
  recommendation?:string; rationale?:string; assessed_by?:string; assessed_at?:string; created_at:string; updated_at:string;
}
interface OppDecision {
  id:string; product_id:string; title:string; context?:string; decision?:string; consequences?:string;
  status:string; tags:string[]; discovery_opportunity_id?:string|null; business_case_id?:string|null;
  decided_by?:string|null; decision_date?:string|null; created_at:string; updated_at:string;
}
interface ProjectCharter { id:string; business_case_id?:string|null; opportunity_id?:string|null; roadmap_item_id?:string|null; product_id:number; project_name:string; project_purpose?:string; business_objective?:string; objectives?:string; scope_in?:string; scope_out?:string; success_criteria?:string; high_level_requirements?:string; major_deliverables?:string; high_level_timeline?:string; budget_summary?:string; risks_summary?:string; assumptions_constraints?:string; sponsor_name?:string; project_manager_name?:string; status:string; }
interface Opp { id:string; product_id:number; title:string; description?:string; origin?:string; impacted_area_id?:number; impacted_area_name?:string; impacted_areas?:OppArea[]; responsible_stakeholder_id?:number; responsible_name?:string; identified_at?:string; status:string; journey_stage?:string; lifecycle_status?:string; priority:number; primary_source?:OppSource|null; latest_assessment?:OppAssessmentSummary|null; created_at:string; updated_at:string; }
interface BizArea { id:number; area_name:string; area_type:string; }
interface OppStakeholder { stakeholder_id:number; full_name:string; position_title?:string; }
interface BusinessCase { id:string; opportunity_id:string; product_id:number; title:string; executive_summary?:string; problem_statement?:string; current_scenario?:string; proposed_solution?:string; expected_benefits?:string; strategic_alignment?:string; financial_impact?:string; estimated_cost?:string; estimated_effort?:string; risks_summary?:string; dependencies_summary?:string; assumptions?:string; constraints?:string; go_no_go_recommendation?:string; status:string; }

const ORIGIN_KEYS = ["intake","customer_feedback","internal_analysis","market_research","stakeholder_request","support_tickets","competitive_analysis","data_analysis","team_suggestion","regulatory_compliance","user_interview","nps_survey","other"] as const;

const SC: Record<string,string> = {
  identified:"#7899b0",
  under_investigation:"#00d4ff",
  validated:"#00ff88",
  paused:"#ff9900",
  discarded:"#ff4466",
  forwarded_to_roadmap:"#c084fc",
  triage:"#8b5cf6",
  discover:"#00d4ff",
  evaluate:"#f59e0b",
  decide:"#00ff88",
  active:"#00d4ff",
  on_hold:"#ff9900",
  closed:"#7899b0",
  discovery_required:"#00d4ff",
  ready_for_evaluation:"#00ff88",
  more_information_required:"#f59e0b",
  hold:"#ff9900",
  merge:"#8b5cf6",
  do_not_pursue:"#ff4466",
  unvalidated:"#7899b0",
  in_progress:"#00d4ff",
  invalidated:"#ff4466",
  planned:"#7899b0",
  completed:"#00ff88",
  cancelled:"#ff4466",
  idea:"#7899b0",
  under_evaluation:"#00d4ff",
  selected:"#00ff88",
  proposed:"#7899b0",
  accepted:"#00ff88",
  deprecated:"#ff9900",
  superseded:"#c084fc",
  primary:"#00d4ff"
};
const sClr = (s:string) => SC[s] ?? "#7899b0";
const statusColor = (s:string) => ({ identified:"#7899b0", under_investigation:"#00d4ff", validated:"#00ff88", paused:"#ff9900", discarded:"#ff4466", forwarded_to_roadmap:"#c084fc", active:"#00d4ff", on_hold:"#ff9900", closed:"#7899b0", triage:"#8b5cf6", discover:"#00d4ff", evaluate:"#f59e0b", decide:"#00ff88" }[s] ?? "#7899b0");

function Badge({ v }:{ v:string }) { const c=sClr(v); return <span style={{ fontSize:9, letterSpacing:1, padding:"2px 7px", borderRadius:2, border:`1px solid ${c}55`, color:c, background:`${c}12` }}>{v.toUpperCase().replace(/_/g," ")}</span>; }
function Fld({ lbl, children, help }:{ lbl:string; children:React.ReactNode; help?:string }) { return <div className="mod-field"><label className="mod-field__label">{lbl}</label>{help&&<div style={{ fontSize:10, color:"#7899b0", margin:"-2px 0 6px" }}>{help}</div>}{children}</div>; }
function FldView({ lbl, val }:{ lbl:string; val?:string }) { return <div style={{ borderBottom:"1px solid #0d2535", paddingBottom:8, marginBottom:8 }}><div style={{ fontSize:9, color:"#7899b0", letterSpacing:1, marginBottom:3 }}>{lbl}</div><div style={{ fontSize:12, color:val?"#c8dce8":"#334455" }}>{val||"—"}</div></div>; }
function StageSection({ title, subtitle, children }:{ title:string; subtitle:string; children:React.ReactNode }) {
  return (
    <section style={{ border:"1px solid rgba(0,212,255,0.12)", background:"rgba(0,212,255,0.02)", padding:16, borderRadius:3 }}>
      <div style={{ marginBottom:14 }}>
        <div style={{ fontSize:10, color:"#00d4ff", letterSpacing:2, marginBottom:4 }}>{title}</div>
        <div style={{ fontSize:11, color:"#7899b0", lineHeight:1.5 }}>{subtitle}</div>
      </div>
      {children}
    </section>
  );
}
function SummaryCard({ label, value, tone }:{ label:string; value:string; tone?:string }) {
  return <div style={{ border:"1px solid rgba(0,212,255,0.12)", padding:"10px 12px", background:"rgba(0,212,255,0.03)" }}><div style={{ fontSize:9, color:"#7899b0", letterSpacing:1, marginBottom:4 }}>{label}</div><div style={{ fontSize:11, color:tone||"#c8dce8" }}>{value}</div></div>;
}

type JourneyStage = "triage" | "discover" | "evaluate" | "decide";
type ViewStage = "discover" | "evaluate" | "decide" | "promotion_gate" | "intakes";
type TabStatus = "empty" | "partial" | "complete";

const JOURNEY_STAGES: ViewStage[] = ["discover","evaluate","decide"];
const JOURNEY_STAGE_TO_VIEW: Record<JourneyStage, ViewStage> = {
  triage:"discover",
  discover:"discover",
  evaluate:"evaluate",
  decide:"decide",
};

function isIntakeOriginOpportunity(opp?:Opp|null) {
  const source = opp?.primary_source;
  if (!source) return false;
  return source.source_type === "external_demand_system"
    && source.source_system === "azure_devops"
    && !!source.external_reference;
}

function normalizeJourneyStage(stage?:string): JourneyStage {
  if (stage === "discover" || stage === "evaluate" || stage === "decide") return stage;
  return "triage";
}

function getDisplayedJourneyStage(opp?:Opp|null): JourneyStage {
  const normalized = normalizeJourneyStage(opp?.journey_stage);
  return normalized;
}
function hasIntakeOrigin(opp?:Opp|null) {
  return isIntakeOriginOpportunity(opp);
}
function deriveReadiness(opp?:Opp|null) {
  return opp?.latest_assessment?.recommendation || "not_assessed";
}
function formatStageLabel(t:(k:string, opts?:any)=>string, stage:ViewStage) {
  if (stage === "promotion_gate") return t("discovery.promotion_gate_label");
  return t(`discovery.journey_${stage}`, { defaultValue: stage.toUpperCase() });
}
function getTabIndicatorColor(status?:TabStatus) {
  if (status === "complete") return "#00ff88";
  if (status === "partial") return "#ff9900";
  return "rgba(0,212,255,0.15)";
}

function OppDetailModal({ opp, initialMode, onClose, onSaved, bizAreas, oppStakeholders }:{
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

function OppInlineForm({ opp, bizAreas, oppStakeholders, onSaved, saveRef }:{ opp:Opp; bizAreas:BizArea[]; oppStakeholders:OppStakeholder[]; onSaved:(o:Opp)=>void; saveRef?:React.MutableRefObject<(()=>Promise<void>)|null> }) {
  const { t } = useTranslation();
  const intakeOrigin = hasIntakeOrigin(opp);
  const normalizedOrigin = intakeOrigin ? "intake" : (opp.origin ?? "");
  const [form, setForm] = useState({ title:opp.title, description:opp.description??"", origin:normalizedOrigin, impacted_area_id:opp.impacted_area_id?String(opp.impacted_area_id):"", responsible_stakeholder_id:opp.responsible_stakeholder_id?String(opp.responsible_stakeholder_id):"", identified_at:opp.identified_at??"", status:opp.status, priority:opp.priority });
  useEffect(()=>{ setForm({ title:opp.title, description:opp.description??"", origin:hasIntakeOrigin(opp) ? "intake" : (opp.origin ?? ""), impacted_area_id:opp.impacted_area_id?String(opp.impacted_area_id):"", responsible_stakeholder_id:opp.responsible_stakeholder_id?String(opp.responsible_stakeholder_id):"", identified_at:opp.identified_at??"", status:opp.status, priority:opp.priority }); },[opp.id, opp.origin, opp.impacted_area_id, opp.responsible_stakeholder_id, opp.identified_at, opp.status, opp.priority]);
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

function TabSources({ oppId, sources, onReload, saveRef }:{ oppId:string; sources:OppSource[]; onReload:()=>Promise<void>|void; saveRef?:React.MutableRefObject<(()=>Promise<void>)|null> }) {
  const { t } = useTranslation();
  const SOURCE_TYPES = ["stakeholder_request","customer_feedback","data_analysis","market_research","consultant_discovery","external_demand_system","workshop","regulatory_requirement","internal_analysis","other"];
  const primary = sources.find(s=>s.is_primary) ?? sources[0] ?? null;
  const intakeLocked = primary?.source_type === "external_demand_system" && primary?.source_system === "azure_devops" && !!primary?.external_reference;
  const EMPTY = { source_type:"other", source_system:"", external_reference:"", external_url:"", requester_reference:"", requester_name:"", sponsor_reference:"", sponsor_name:"", received_at:"", original_context:"", is_primary:true };
  const [form, setForm] = useState({ ...EMPTY, ...(primary ? { source_type:primary.source_type, source_system:primary.source_system??"", external_reference:primary.external_reference??"", external_url:primary.external_url??"", requester_reference:primary.requester_reference??"", requester_name:primary.requester_name??"", sponsor_reference:primary.sponsor_reference??"", sponsor_name:primary.sponsor_name??"", received_at:primary.received_at??"", original_context:primary.original_context??"", is_primary:primary.is_primary } : {}) });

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

  return (
    <div>
      <div style={{ marginBottom:14, display:"flex", alignItems:"center", gap:8 }}>
        <span className="mod-header__eyebrow" style={{ fontSize:10 }}>{t("discovery.sources_title","DEMAND ORIGINS")}</span>
        {primary && <span style={{ fontSize:8, letterSpacing:1, padding:"1px 5px", border:"1px solid rgba(0,212,255,0.3)", color:"#7899b0" }}>EDITING PRIMARY SOURCE</span>}
      </div>
      <Fld lbl={t("discovery.source_field_type","Source Type")}><select className="mod-select" value={form.source_type} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,source_type:e.target.value}))}>{SOURCE_TYPES.map(v=><option key={v} value={v}>{t(`discovery.source_type_${v}`,{defaultValue:v.replace(/_/g," ").toUpperCase()})}</option>)}</select></Fld>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
        <Fld lbl={t("discovery.source_field_system","System")}><input className="mod-input" value={form.source_system} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,source_system:e.target.value}))} /></Fld>
        <Fld lbl={t("discovery.source_field_external_reference","External Ref")}><input className="mod-input" value={form.external_reference} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,external_reference:e.target.value}))} /></Fld>
        <Fld lbl={t("discovery.source_field_requester_name","Requester Name")}><input className="mod-input" value={form.requester_name} onChange={e=>setForm(p=>({...p,requester_name:e.target.value}))} /></Fld>
        <Fld lbl={t("discovery.source_field_requester_reference","Requester Ref")}><input className="mod-input" value={form.requester_reference} onChange={e=>setForm(p=>({...p,requester_reference:e.target.value}))} /></Fld>
        <Fld lbl={t("discovery.source_field_sponsor_name","Sponsor Name")}><input className="mod-input" value={form.sponsor_name} onChange={e=>setForm(p=>({...p,sponsor_name:e.target.value}))} /></Fld>
        <Fld lbl={t("discovery.source_field_sponsor_reference","Sponsor Ref")}><input className="mod-input" value={form.sponsor_reference} onChange={e=>setForm(p=>({...p,sponsor_reference:e.target.value}))} /></Fld>
        <Fld lbl={t("discovery.source_field_received_at","Received At")}><input className="mod-input" type="datetime-local" value={form.received_at} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,received_at:e.target.value}))} /></Fld>
      </div>
      <Fld lbl={t("discovery.source_field_external_url","External URL")}><input className="mod-input" value={form.external_url} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,external_url:e.target.value}))} /></Fld>
      <Fld lbl={t("discovery.source_field_context","Context")}><textarea className="mod-textarea" value={form.original_context} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,original_context:e.target.value}))} /></Fld>
    </div>
  );
}

export default function DiscoveryPage() {
  const { t }=useTranslation();
  const navigate = useNavigate();
  const { id: routeOppId } = useParams();
  const { user }=useAuth();
  const dark=user?.user_theme!=="light";
  const [productId, setProductId]=useState(localStorage.getItem("pl_product")??"");
  const [opps, setOpps]=useState<Opp[]>([]);
  const [bizAreas, setBizAreas]=useState<BizArea[]>([]);
  const [oppStakeholders, setOppStakeholders]=useState<OppStakeholder[]>([]);
  const [selectedOpp, setSelectedOpp]=useState<Opp|null>(null);
  const [viewStage, setViewStage]=useState<ViewStage>("discover");
  const [sources, setSources] = useState<OppSource[]>([]);
  const [assessments, setAssessments] = useState<OppAssessment[]>([]);
  const [tabHasContent, setTabHasContent]=useState<Partial<Record<ViewStage,TabStatus>>>({});
  const [hintOpen, setHintOpen]=useState(false);
  const [oppModal, setOppModal]=useState<"new"|null>(null);
  const [detailModal, setDetailModal]=useState<{opp:Opp;mode:"view"|"edit"}|null>(null);
  const [error, setError]=useState("");
  const [saving, setSaving]=useState(false);
  const [oppPage, setOppPage]=useState(1);
  const [oppSaving, setOppSaving]=useState(false);
  const [oppSaved, setOppSaved]=useState(false);
  const sourceSaveRef = useRef<(() => Promise<void>) | null>(null);
  const detailSaveRef = useRef<(() => Promise<void>) | null>(null);
  const oppPageSize = 8;
  const [oppForm, setOppForm]=useState({ title:"", description:"", origin:"", impacted_area_id:"", responsible_stakeholder_id:"", identified_at:"", status:"identified", priority:3 });
  const [mainTab, setMainTab]=useState<"opportunity"|"journey">("opportunity");

  const currentStage = getDisplayedJourneyStage(selectedOpp);
  const readiness = deriveReadiness(selectedOpp);
  const totalOppPages = Math.max(1, Math.ceil(opps.length / oppPageSize));
  const pagedOpps = opps.slice((oppPage - 1) * oppPageSize, oppPage * oppPageSize);

  useEffect(()=>{ if(selectedOpp) loadStageCounts(selectedOpp.id); },[selectedOpp?.id]);

  const reloadAssessData = useCallback(async()=>{
    if(!selectedOpp){ setSources([]); setAssessments([]); return; }
    try{
      const [srcs, ass] = await Promise.all([
        apiGet<OppSource[]>(`/opportunities/opportunities/${selectedOpp.id}/sources`).catch(()=>[]),
        apiGet<OppAssessment[]>(`/opportunities/opportunities/${selectedOpp.id}/assessments`).catch(()=>[]),
      ]);
      setSources(srcs);
      setAssessments(ass);
    }catch{
      setSources([]);
      setAssessments([]);
    }
  },[selectedOpp?.id]);

  useEffect(()=>{ reloadAssessData(); },[reloadAssessData]);

  useEffect(()=>{
    if(!selectedOpp)return;
    const k=`opportunities_hint_${viewStage}_${selectedOpp.id}`;
    setHintOpen(localStorage.getItem(k)!=="1");
  },[viewStage, selectedOpp?.id]);

  useEffect(()=>{
    if (selectedOpp) {
      setViewStage(JOURNEY_STAGE_TO_VIEW[getDisplayedJourneyStage(selectedOpp)]);
    }
  },[selectedOpp?.id]);

  useEffect(()=>{
    if(!routeOppId || opps.length===0) return;
    const match = opps.find(o=>o.id===routeOppId);
    if(match) setSelectedOpp(match);
  },[routeOppId, opps]);

  const handleHintDismiss=()=>{ if(!selectedOpp)return; const k=`opportunities_hint_${viewStage}_${selectedOpp.id}`; localStorage.setItem(k,"1"); setHintOpen(false); };

  const loadStageCounts=useCallback(async(oppId:string)=>{
    try {
      const [jtbd,research,insights,assumptions,solutions,experiments,metrics,vpc,problem,businessCase,projectCharter,decisions]=await Promise.allSettled([
        apiGet<unknown[]>(`/discovery/opportunities/${oppId}/jtbd`), apiGet<unknown[]>(`/discovery/opportunities/${oppId}/research`),
        apiGet<unknown[]>(`/discovery/opportunities/${oppId}/insights`), apiGet<unknown[]>(`/discovery/opportunities/${oppId}/assumptions`),
        apiGet<unknown[]>(`/discovery/opportunities/${oppId}/solution-ideas`), apiGet<unknown[]>(`/discovery/opportunities/${oppId}/experiments`),
        apiGet<unknown[]>(`/discovery/opportunities/${oppId}/success-metrics`), apiGet<unknown[]>(`/vpc/canvas?opportunity_id=${oppId}`),
        apiGet<Record<string,string>|null>(`/discovery/opportunities/${oppId}/problem-statement`),
        apiGet<BusinessCase | null>(`/discovery/opportunities/${oppId}/business-case`),
        apiGet<ProjectCharter | null>(`/discovery/opportunities/${oppId}/project-charter`),
        apiGet<OppDecision[]>(`/opportunities/opportunities/${oppId}/decisions`),
      ]);
      const hi=(r:PromiseSettledResult<unknown[]>):TabStatus=>r.status==="fulfilled"&&Array.isArray(r.value)&&r.value.length>0?"complete":"empty";
      let pStatus:TabStatus="empty";
      if(problem.status==="fulfilled"&&problem.value!==null){
        const TEXT_KEYS=["observed_problem","who_is_affected","current_impact","available_evidence","consequence_of_inaction"];
        const ps=problem.value as Record<string,unknown>;
        const filled=TEXT_KEYS.filter(k=>typeof ps[k]==="string"&&(ps[k] as string).trim().length>0).length;
        pStatus=filled===0?"empty":filled>=TEXT_KEYS.length?"complete":"partial";
      }
      const discoverParts = [pStatus, hi(jtbd), hi(research), hi(insights), hi(assumptions), hi(solutions), hi(experiments), hi(metrics), hi(vpc as PromiseSettledResult<unknown[]>)];
      const completeCount = discoverParts.filter(x=>x==="complete").length;
      const partialCount = discoverParts.filter(x=>x==="partial").length;
      const discoverStatus:TabStatus = completeCount>0 ? (partialCount>0 || completeCount<discoverParts.length ? "partial" : "complete") : partialCount>0 ? "partial" : "empty";
      setTabHasContent({
        discover: discoverStatus,
        evaluate: businessCase.status==="fulfilled"&&businessCase.value ? "complete" : "empty",
        decide: decisions.status==="fulfilled"&&decisions.value.length>0 ? "complete" : "empty",
        promotion_gate: projectCharter.status==="fulfilled"&&projectCharter.value ? "partial" : "empty",
      });
    } catch{/***/}
  },[assessments.length, sources.length, selectedOpp]);

  const loadOpps=useCallback(async(pid=productId)=>{
    if(!pid){setOpps([]);return;}
    try{
      setError("");
      const loaded = await apiGet<Opp[]>(`/opportunities/opportunities?product_id=${pid}`);
      setOpps(loaded);
      setOppPage(1);
    }catch(e){
      const msg = e instanceof Error ? e.message : t("discovery.err_load");
      setError(msg || t("discovery.err_load"));
      setOpps([]);
      setOppPage(1);
    }
  },[productId,t]);
  useEffect(()=>{ loadOpps(); },[loadOpps]);

  useEffect(()=>{ apiGet<{total:number;items:BizArea[]}>("/business-areas?active_only=true&size=200").then(r=>setBizAreas(r.items??[])).catch(()=>setBizAreas([])); },[]);
  useEffect(()=>{ const pid=productId; if(!pid){setOppStakeholders([]);return;} apiGet<{items:OppStakeholder[]}>(`/stakeholders?product_id=${pid}&size=200`).then(r=>setOppStakeholders(r.items??[])).catch(()=>setOppStakeholders([])); },[productId]);

  const handleProductChange=(id:string)=>{ localStorage.setItem("pl_product",id); setProductId(id); setSelectedOpp(null); setOppPage(1); };
  const openNewOpp=()=>{ setError(""); setOppForm({ title:"", description:"", origin:"", impacted_area_id:"", responsible_stakeholder_id:"", identified_at:"", status:"identified", priority:3 }); setOppModal("new"); };
  const saveNewOpp=async()=>{
    if(!oppForm.title.trim())return; setSaving(true);
    const body={ ...oppForm, identified_at:oppForm.identified_at||null, description:oppForm.description||null, origin:oppForm.origin||null, impacted_area_id:oppForm.impacted_area_id?Number(oppForm.impacted_area_id):null, responsible_stakeholder_id:oppForm.responsible_stakeholder_id?Number(oppForm.responsible_stakeholder_id):null };
    try{ const created=await apiPost<Opp>("/opportunities/opportunities",{...body,product_id:Number(productId)}); await loadOpps(); setSelectedOpp(created); setViewStage("discover"); setOppModal(null); }
    catch{ setError(t("discovery.err_save")); }finally{ setSaving(false); }
  };
  const bdr=dark?"#0d2535":"#d0dde8";

  const handleSaveOpportunity = async()=>{
    setOppSaving(true);
    try{
      await Promise.all([
        sourceSaveRef.current?.(),
        detailSaveRef.current?.(),
      ]);
      if (selectedOpp) {
        await reloadAssessData();
        await loadOpps();
      }
      setOppSaved(true);
      setTimeout(()=>setOppSaved(false), 2000);
    }catch{
      setError(t("discovery.err_save"));
    }finally{
      setOppSaving(false);
    }
  };

  const renderStageContent = () => {
    if (!selectedOpp) return null;

    if (viewStage === "discover") {
      return (
        <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
          <StageSection title={t("discovery.sources_title","DEMAND ORIGINS")} subtitle={t("discovery.assess_sources_subtitle","Register where this opportunity came from — stakeholder request, customer feedback, external system, etc.")}>
            <TabSources oppId={selectedOpp.id} sources={sources} onReload={reloadAssessData} />
          </StageSection>
          <StageSection title={t("discovery.group_understand")} subtitle={t("discovery.group_understand_subtitle")}>
            <div style={{ fontSize:11, color:"#7899b0" }}>{t("discovery.discover_process_mapping_hint")}</div>
          </StageSection>

          <StageSection title={t("discovery.group_learn")} subtitle={t("discovery.group_learn_subtitle")}>
            <div style={{ fontSize:11, color:"#7899b0" }}>{t("discovery.tab_hint_discover")}</div>
          </StageSection>

          <StageSection title={t("discovery.group_explore")} subtitle={t("discovery.group_explore_subtitle")}>
            <div style={{ marginBottom:16, padding:"10px 12px", border:`1px solid ${bdr}`, background:"rgba(0,212,255,0.02)" }}>
              <div style={{ fontSize:11, color:"#7899b0" }}>{t("discovery.discover_vpc_hint")}</div>
            </div>
          </StageSection>

          <StageSection title={t("discovery.group_validate")} subtitle={t("discovery.group_validate_subtitle")}>
            <div style={{ fontSize:11, color:"#7899b0" }}>{t("discovery.tab_hint_discover")}</div>
          </StageSection>
        </div>
      );
    }

    if (viewStage === "evaluate") {
      return <StageSection title={t("discovery.evaluate_title")} subtitle={t("discovery.evaluate_subtitle")}><div style={{ fontSize:11, color:"#7899b0" }}>{t("discovery.evaluate_subtitle")}</div></StageSection>;
    }

    if (viewStage === "decide") {
      return <StageSection title={t("discovery.decide_title")} subtitle={t("discovery.decide_stage_subtitle")}><div style={{ fontSize:11, color:"#7899b0" }}>{t("discovery.decide_stage_subtitle")}</div></StageSection>;
    }

    return <StageSection title={t("discovery.promotion_gate_label")} subtitle={t("discovery.promotion_gate_stage_subtitle")}><div style={{ fontSize:11, color:"#7899b0" }}>{t("discovery.promotion_gate_stage_subtitle")}</div></StageSection>;
  };

  const tabBtnStyle = (active:boolean):React.CSSProperties => ({
    fontSize:10, padding:"9px 20px", cursor:"pointer", letterSpacing:1,
    fontFamily:"var(--font-mono,monospace)", borderRadius:2, border:"none",
    fontWeight:active?700:400,
    background:active?"#1a4a6b":"transparent",
    color:active?"#e0f0ff":"#7899b0",
    borderBottom:active?"2px solid #2d7aad":"2px solid transparent",
    transition:"all 0.15s",
  });

  if (routeOppId && selectedOpp) {
    const stageButtons: ViewStage[] = [...JOURNEY_STAGES, "promotion_gate"];

    return (
      <ModuleLayout moduleIcon="◎" moduleName="OPPORTUNITY JOURNEY" moduleAccent="OPPORTUNITY JOURNEY" selectedProductId={productId} onProductChange={handleProductChange}>
        <div className="mod-header">
          <div className="mod-header__left">
            <span className="mod-header__eyebrow">{t("discovery.eyebrow")}</span>
            <h1 className="mod-header__title" style={{ fontSize:16 }}>{selectedOpp.title}</h1>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:4, flexWrap:"wrap" }}>
              <span style={{ fontSize:9, letterSpacing:1, padding:"2px 7px", borderRadius:2, border:`1px solid ${statusColor(selectedOpp.status)}44`, color:statusColor(selectedOpp.status), background:`${statusColor(selectedOpp.status)}0d` }}>{selectedOpp.status.replace(/_/g," ").toUpperCase()}</span>
              <span style={{ fontSize:9, color:"#7899b0" }}>P{selectedOpp.priority}</span>
              {hasIntakeOrigin(selectedOpp) && <span style={{ fontSize:8, letterSpacing:1, padding:"1px 5px", border:"1px solid rgba(139,92,246,0.4)", color:"#8b5cf6", background:"rgba(139,92,246,0.08)" }}>VIA INTAKE</span>}
            </div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button className="btn-cancel" onClick={()=>navigate("/modules/discovery")}>{t("discovery.back_to_journey_button")}</button>
            <button className="btn-add" onClick={()=>setDetailModal({opp:selectedOpp,mode:"edit"})}>{t("discovery.btn_edit")}</button>
          </div>
        </div>

        <div style={{ display:"flex", gap:0, marginBottom:20, borderBottom:"1px solid rgba(0,212,255,0.12)" }}>
          <button style={tabBtnStyle(mainTab==="opportunity")} onClick={()=>setMainTab("opportunity")}>◎ OPPORTUNITY</button>
          <button style={tabBtnStyle(mainTab==="journey")} onClick={()=>setMainTab("journey")}>◈ JOURNEY</button>
        </div>

        {mainTab==="opportunity" && (
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3, minmax(0,1fr))", gap:10 }}>
              <SummaryCard label={t("discovery.entry_label")} value={hasIntakeOrigin(selectedOpp) ? "INTAKE" : "—"} />
              <SummaryCard label={t("discovery.current_stage_label")} value={formatStageLabel(t, JOURNEY_STAGE_TO_VIEW[currentStage])} />
              <SummaryCard label={t("discovery.readiness_label")} value={readiness.replace(/_/g," ").toUpperCase()} />
            </div>

            <div style={{ position:"relative", border:`1px solid ${bdr}`, borderRadius:3, background:"rgba(0,212,255,0.01)" }}>
              <div style={{ overflowY:"auto", maxHeight:"calc(100vh - 340px)", padding:"0 4px 72px 0", display:"flex", flexDirection:"column", gap:14 }}>
                <StageSection title={t("discovery.sources_title","DEMAND ORIGINS")} subtitle={t("discovery.assess_sources_subtitle","Register where this opportunity came from — stakeholder request, customer feedback, external system, etc.")}>
                  <TabSources oppId={selectedOpp.id} sources={sources} onReload={reloadAssessData} saveRef={sourceSaveRef} />
                </StageSection>

                <StageSection title="OPPORTUNITY DETAILS" subtitle="Core information about this opportunity — description, origin, impacted area and responsible.">
                  <OppInlineForm opp={selectedOpp} bizAreas={bizAreas} oppStakeholders={oppStakeholders} onSaved={(updated)=>{ setSelectedOpp(updated); setOpps(p=>p.map(o=>o.id===updated.id?updated:o)); }} saveRef={detailSaveRef} />
                </StageSection>
              </div>

              <div style={{ position:"sticky", bottom:0, zIndex:5, display:"flex", justifyContent:"flex-end", alignItems:"center", gap:10, padding:"10px 14px", background:"linear-gradient(180deg, rgba(10,25,41,0.2), rgba(10,25,41,0.96))", borderTop:"1px solid rgba(0,212,255,0.12)" }}>
                {oppSaved && <span style={{ fontSize:10, color:"#00ff88" }}>✓</span>}
                <button className="btn-save" onClick={handleSaveOpportunity} disabled={oppSaving}>{oppSaving ? t("discovery.btn_saving") : t("discovery.problem_btn_save","SAVE")}</button>
              </div>
            </div>
          </div>
        )}

        {mainTab==="journey" && (
          <div>
            <div style={{ display:"grid", gridTemplateColumns:`repeat(${stageButtons.length}, minmax(0,1fr))`, gap:8, marginBottom:16 }}>
              {stageButtons.map(stage=>{
                const activeLed = tabHasContent[stage];
                return (
                  <button key={stage} onClick={()=>setViewStage(stage)} style={{
                    fontSize:9, padding:"8px 6px", display:"flex", alignItems:"center", justifyContent:"center", gap:6,
                    background:viewStage===stage?"#1a4a6b":"transparent",
                    border:`1px solid ${viewStage===stage?"#2d7aad":"rgba(0,212,255,0.2)"}`,
                    color:viewStage===stage?"#e0f0ff":"#c8dce8",
                    fontWeight:viewStage===stage?700:400,
                    cursor:"pointer", letterSpacing:1, fontFamily:"var(--font-mono,monospace)", borderRadius:2, transition:"background 0.15s",
                  }}>
                    <span>{formatStageLabel(t, stage)}</span>
                    <span style={{ width:6, height:6, borderRadius:"50%", background:getTabIndicatorColor(activeLed as TabStatus|undefined), boxShadow:activeLed==="complete"?"0 0 4px #00ff88":activeLed==="partial"?"0 0 4px #ff9900":"none" }} />
                  </button>
                );
              })}
            </div>
            {hintOpen&&(
              <div style={{ display:"flex", alignItems:"flex-start", gap:12, marginBottom:16, padding:"10px 14px", borderRadius:3, background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)" }}>
                <span style={{ fontSize:14, color:"rgba(0,212,255,0.6)", flexShrink:0 }}>ℹ</span>
                <span style={{ flex:1, fontSize:11, color:"#7899b0", lineHeight:1.6 }}>{t(`discovery.tab_hint_${viewStage}`,{defaultValue:""})}</span>
                <button onClick={handleHintDismiss} style={{ background:"rgba(0,212,255,0.08)", border:"1px solid rgba(0,212,255,0.3)", borderRadius:2, color:"rgba(0,212,255,0.7)", fontFamily:"var(--font-mono,monospace)", fontSize:8, letterSpacing:2, padding:"3px 8px", cursor:"pointer", flexShrink:0 }}>{t("discovery.tab_hint_dismiss")}</button>
              </div>
            )}
            <div style={{ minHeight:300 }}>
              {renderStageContent()}
            </div>
            <div style={{ marginTop:12, padding:"10px 12px", border:`1px solid ${bdr}`, background:"rgba(0,212,255,0.03)", color:"#7899b0", fontSize:11 }}>
              {t("discovery.value_canvas_process_mapping_independent_hint")}
            </div>
          </div>
        )}

        {detailModal&&(
          <OppDetailModal
            opp={detailModal.opp}
            initialMode={detailModal.mode}
            onClose={()=>setDetailModal(null)}
            onSaved={(updated)=>{ setSelectedOpp(updated); setOpps(p=>p.map(o=>o.id===updated.id?updated:o)); setDetailModal(null); }}
            bizAreas={bizAreas}
            oppStakeholders={oppStakeholders}
          />
        )}
      </ModuleLayout>
    );
  }

  return (
    <ModuleLayout moduleIcon="◎" moduleName="OPPORTUNITY JOURNEY" moduleAccent="OPPORTUNITY JOURNEY" selectedProductId={productId} onProductChange={handleProductChange}>
      <div className="mod-header">
        <div className="mod-header__left">
          <span className="mod-header__eyebrow">{t("discovery.eyebrow")}</span>
          <h1 className="mod-header__title">{t("discovery.opportunity_journey_title")}</h1>
          <p style={{ margin:"6px 0 0", fontSize:11, color:"#7899b0", lineHeight:1.5 }}>{t("discovery.page_intro")}</p>
          {productId&&<p className="mod-header__meta">{opps.length} {t("discovery.sidebar_title").toLowerCase()}</p>}
        </div>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {productId&&<button className="btn-icon" onClick={()=>navigate("/modules/intakes")}>{t("discovery.open_intakes")}</button>}
          {productId&&<button className="btn-add" onClick={openNewOpp}>{t("discovery.btn_new_opp")}</button>}
        </div>
      </div>
      {error&&<div className="mod-error">⚠ {error}</div>}
      {!productId&&<div className="mod-empty"><div className="mod-empty__icon">◎</div><div className="mod-empty__title">{t("discovery.no_product")}</div></div>}

      {productId&&opps.length===0&&(
        <>
          <div style={{ marginBottom:16, padding:"12px 14px", border:"1px solid rgba(139,92,246,0.18)", background:"rgba(139,92,246,0.05)", borderLeft:"3px solid #8b5cf6", borderRadius:3 }}>
            <div style={{ display:"flex", justifyContent:"space-between", gap:12, alignItems:"center", flexWrap:"wrap" }}>
              <div>
                <div style={{ fontSize:10, color:"#8b5cf6", letterSpacing:2, marginBottom:4 }}>{t("discovery.opportunities_entry_eyebrow")}</div>
                <div style={{ fontSize:12, color:"#c8dce8", fontWeight:600 }}>{t("discovery.opportunities_entry_title")}</div>
                <div style={{ fontSize:11, color:"#7899b0", lineHeight:1.5, marginTop:4 }}>
                  {t("discovery.opportunities_entry_desc")}
                </div>
              </div>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                <button className="btn-icon" onClick={()=>navigate("/modules/intakes")}>{t("discovery.manage_intakes")}</button>
              </div>
            </div>
          </div>
          <div className="mod-empty"><div className="mod-empty__icon">◎</div><div className="mod-empty__title">{t("discovery.sidebar_empty")}</div><div className="mod-empty__sub">{t("discovery.sidebar_empty_sub")}</div></div>
        </>
      )}
      {productId&&opps.length>0&&(
        <div>
          <div style={{ marginBottom:16, padding:"12px 14px", border:"1px solid rgba(139,92,246,0.18)", background:"rgba(139,92,246,0.05)", borderLeft:"3px solid #8b5cf6", borderRadius:3 }}>
            <div style={{ display:"flex", justifyContent:"space-between", gap:12, alignItems:"center", flexWrap:"wrap" }}>
              <div>
                <div style={{ fontSize:10, color:"#8b5cf6", letterSpacing:2, marginBottom:4 }}>{t("discovery.opportunities_entry_eyebrow")}</div>
                <div style={{ fontSize:12, color:"#c8dce8", fontWeight:600 }}>{t("discovery.opportunities_entry_title")}</div>
                <div style={{ fontSize:11, color:"#7899b0", lineHeight:1.5, marginTop:4 }}>
                  {t("discovery.opportunities_entry_desc")}
                </div>
              </div>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                <button className="btn-icon" onClick={()=>navigate("/modules/intakes")}>{t("discovery.manage_intakes")}</button>
              </div>
            </div>
          </div>
          <div className="mod-table-wrap" style={{ marginBottom:10, overflowX:"auto", border:`1px solid ${bdr}`, borderRadius:3 }}>
            <table className="mod-table" style={{ tableLayout:"fixed", width:"100%" }}>
              <thead><tr>
                <th style={{ width:18 }}></th>
                <th style={{ width:"48%" }}>{t("discovery.field_title")}</th>
                <th style={{ width:"14%", textAlign:"center" }}>{t("discovery.capture_source_label")}</th>
                <th style={{ width:"12%", textAlign:"center" }}>{t("discovery.capture_journey_stage_label")}</th>
                <th style={{ width:"10%", textAlign:"center" }}>{t("discovery.capture_lifecycle_label")}</th>
                <th style={{ width:"4%", textAlign:"center" }}>P</th>
                <th style={{ width:"12%", textAlign:"center", fontSize:8, letterSpacing:1 }}>{t("discovery.capture_readiness_label")}</th>
              </tr></thead>
              <tbody>
                {pagedOpps.map(o=>{
                  const isActive=selectedOpp?.id===o.id; const sc=statusColor(o.status);
                  return <tr key={o.id} style={{ cursor:"pointer", background:isActive?`${sc}12`:"transparent", borderLeft:isActive?`3px solid ${sc}`:"3px solid transparent", transition:"background 0.15s" }} onClick={()=>{ setSelectedOpp(o); setViewStage(JOURNEY_STAGE_TO_VIEW[getDisplayedJourneyStage(o)]); navigate(`/modules/discovery/${o.id}`); }}>
                    <td style={{ padding:"0 6px" }}><div style={{ width:8, height:8, borderRadius:"50%", background:isActive?sc:"rgba(120,153,176,0.25)", boxShadow:isActive?`0 0 8px ${sc}88`:"none", transition:"all 0.2s" }} /></td>
                    <td style={{ overflow:"hidden" }}>
                      <strong style={{ display:"block", fontSize:12, color:isActive?"#e0eaff":"#c8dce8", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{o.title}</strong>
                      {o.identified_at&&<div style={{ fontSize:9, color:"#556677", marginTop:1 }}>{o.identified_at}</div>}
                    </td>
                    <td style={{ color:"#7899b0", fontSize:10, textAlign:"center", wordBreak:"break-word" }}>{o.primary_source?.source_type?.replace(/_/g," ").toUpperCase() ?? (o.origin?t(`discovery.origin_${o.origin}`,{defaultValue:o.origin}):"—")}</td>
                    <td style={{ whiteSpace:"nowrap", textAlign:"center" }}><span style={{ fontSize:9, letterSpacing:1, padding:"2px 7px", borderRadius:2, border:`1px solid ${statusColor(getDisplayedJourneyStage(o))}44`, color:statusColor(getDisplayedJourneyStage(o)), background:`${statusColor(getDisplayedJourneyStage(o))}0d` }}>{formatStageLabel(t, JOURNEY_STAGE_TO_VIEW[getDisplayedJourneyStage(o)])}</span></td>
                    <td style={{ whiteSpace:"nowrap", textAlign:"center" }}><span style={{ fontSize:9, letterSpacing:1, padding:"2px 7px", borderRadius:2, border:`1px solid ${statusColor(o.lifecycle_status || "active")}44`, color:statusColor(o.lifecycle_status || "active"), background:`${statusColor(o.lifecycle_status || "active")}0d` }}>{(o.lifecycle_status || "active").replace(/_/g," ").toUpperCase()}</span></td>
                    <td style={{ textAlign:"center", color:isActive?"#e0eaff":"#7899b0", fontSize:12, fontWeight:700 }}>{o.priority}</td>
                    <td style={{ textAlign:"center", fontSize:9, color:"#7899b0", wordBreak:"break-word" }}>{o.latest_assessment?.recommendation ? o.latest_assessment.recommendation.replace(/_/g," ").toUpperCase() : t("discovery.readiness_not_assessed")}</td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>

          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, marginBottom:16, fontSize:10, color:"#7899b0" }}>
            <span>
              {((oppPage - 1) * oppPageSize) + 1}-{Math.min(oppPage * oppPageSize, opps.length)} / {opps.length}
            </span>
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              <button className="btn-icon" style={{ fontSize:9, padding:"4px 8px" }} disabled={oppPage===1} onClick={()=>setOppPage(p=>Math.max(1,p-1))}>
                {t("backlog.btn_prev")}
              </button>
              <span style={{ minWidth:70, textAlign:"center" }}>{oppPage} {t("backlog.pagination_of")} {totalOppPages}</span>
              <button className="btn-icon" style={{ fontSize:9, padding:"4px 8px" }} disabled={oppPage===totalOppPages} onClick={()=>setOppPage(p=>Math.min(totalOppPages,p+1))}>
                {t("backlog.btn_next")}
              </button>
            </div>
          </div>

        </div>
      )}

      {oppModal==="new"&&(
        <div className="mod-overlay" onClick={()=>setOppModal(null)}>
          <div className="mod-modal" style={{ maxWidth:780 }} onClick={e=>e.stopPropagation()}>
            <div className="mod-modal__header"><div><span className="mod-modal__eyebrow">// OPPORTUNITY JOURNEY //</span><h3 className="mod-modal__title">{t("discovery.modal_new_opp")} <span>{t("discovery.modal_opp_subtitle")}</span></h3></div><button className="mod-modal__close" onClick={()=>setOppModal(null)}>✕</button></div>
            <div className="mod-modal__body" style={{ overflowY:"auto", maxHeight:"70vh" }}>
              <Fld lbl={t("discovery.field_title")}><input className="mod-input" value={oppForm.title} onChange={e=>setOppForm(p=>({...p,title:e.target.value}))} placeholder={t("discovery.placeholder_title")} /></Fld>
              <Fld lbl={t("discovery.field_description")}><textarea className="mod-textarea" style={{ minHeight:64 }} value={oppForm.description} onChange={e=>setOppForm(p=>({...p,description:e.target.value}))} placeholder={t("discovery.placeholder_description")} /></Fld>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
                <Fld lbl={t("discovery.field_origin")}><select className="mod-select" value={oppForm.origin} onChange={e=>setOppForm(p=>({...p,origin:e.target.value}))}><option value="">— {t("discovery.placeholder_origin")} —</option>{ORIGIN_KEYS.map(k=><option key={k} value={k}>{t(`discovery.origin_${k}`)}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_impacted_area")}><select className="mod-select" value={oppForm.impacted_area_id} onChange={e=>setOppForm(p=>({...p,impacted_area_id:e.target.value}))}><option value="">—</option>{bizAreas.map(a=><option key={a.id} value={a.id}>{a.area_name}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_responsible")}><select className="mod-select" value={oppForm.responsible_stakeholder_id} onChange={e=>setOppForm(p=>({...p,responsible_stakeholder_id:e.target.value}))}><option value="">—</option>{oppStakeholders.map(s=><option key={s.stakeholder_id} value={s.stakeholder_id}>{s.full_name}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_identified_at")}><input className="mod-input" type="date" value={oppForm.identified_at} onChange={e=>setOppForm(p=>({...p,identified_at:e.target.value}))} /></Fld>
                <Fld lbl={t("discovery.field_status")}><select className="mod-select" value={oppForm.status} onChange={e=>setOppForm(p=>({...p,status:e.target.value}))}>{["identified","under_investigation","validated","paused","discarded","forwarded_to_roadmap"].map(v=><option key={v} value={v}>{t(`discovery.opp_status_${v}`)}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_priority")}><div className="influence-grid">{[1,2,3,4,5].map(n=><button key={n} type="button" className={`influence-btn ${oppForm.priority===n?"influence-btn--active":""}`} onClick={()=>setOppForm(p=>({...p,priority:n}))}>{n}</button>)}</div></Fld>
              </div>
            </div>
            <div className="mod-modal__footer">
              <button className="btn-cancel" onClick={()=>setOppModal(null)}>{t("discovery.btn_cancel")}</button>
              <button className="btn-save" onClick={saveNewOpp} disabled={saving}>{saving?t("discovery.btn_saving"):t("discovery.btn_save")}</button>
            </div>
          </div>
        </div>
      )}

      {detailModal&&(
        <OppDetailModal
          opp={detailModal.opp}
          initialMode={detailModal.mode}
          onClose={()=>setDetailModal(null)}
          onSaved={(updated)=>{ setSelectedOpp(updated); setOpps(p=>p.map(o=>o.id===updated.id?updated:o)); setDetailModal(null); }}
          bizAreas={bizAreas}
          oppStakeholders={oppStakeholders}
        />
      )}
    </ModuleLayout>
  );
}
