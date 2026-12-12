import { useEffect, useState, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import ModuleLayout from "../../../shared/components/ModuleLayout";
import { useAuth } from "../../../contexts/AuthContext";
import { apiGet, apiPost, apiPatch, apiPut, apiDelete } from "../../../shared/services/api";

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
interface LinkEntityOption {
  id:string;
  label:string;
}

interface OppDecisionLink {
  id?:string;
  entity_type:string;
  entity_id:string;
  relationship_type:string;
  label?:string;
  is_primary?:boolean;
}

interface OppDecisionReview {
  id?:string;
  review_type:string;
  reviewer?:string|null;
  status:string;
  notes?:string|null;
  due_date?:string|null;
  reviewed_at?:string|null;
}

interface OppDecision {
  id:string; product_id:string; title:string; context?:string; decision?:string; consequences?:string;
  status:string; decision_type:string; priority:string; impact_level:string; urgency:string;
  tags:string[]; links:OppDecisionLink[]; reviews:OppDecisionReview[]; legacy_business_case_id?:string|null;
  decided_by?:string|null; decision_date?:string|null; rationale?:string|null;
  owner?:string|null; approver?:string|null; decision_forum?:string|null;
  effective_date?:string|null; review_date?:string|null; expiration_date?:string|null;
  alternatives_considered?:string|null; assumptions?:string|null; constraints?:string|null; evidence_summary?:string|null;
  created_at:string; updated_at:string;
}
interface ProjectCharter { id:string; business_case_id?:string|null; opportunity_id?:string|null; roadmap_item_id?:string|null; product_id:number; project_name:string; project_purpose?:string; problem_statement?:string; business_objective?:string; objectives?:string; expected_outcomes?:string; scope_in?:string; scope_out?:string; out_of_scope?:string; impacted_stakeholders?:string; success_criteria?:string; success_measures?:string; high_level_requirements?:string; major_deliverables?:string; high_level_timeline?:string; execution_approach?:string; budget_summary?:string; risks_summary?:string; key_dependencies?:string; key_restrictions?:string; assumptions_constraints?:string; sponsor_name?:string; project_manager_name?:string; status:string; charter_completion_status?:string; }
interface Opp { id:string; product_id:number; title:string; description?:string; origin?:string; source_type?:string; source_system?:string; external_reference?:string; external_url?:string; requester_reference?:string; requester_name?:string; sponsor_reference?:string; sponsor_name?:string; received_at?:string; original_context?:string; impacted_area_id?:number; impacted_area_name?:string; impacted_areas?:OppArea[]; responsible_stakeholder_id?:number; responsible_name?:string; identified_at?:string; status:string; journey_stage?:string; lifecycle_status?:string; priority:number; primary_source?:OppSource|null; latest_assessment?:OppAssessmentSummary|null; created_at:string; updated_at:string; }
interface BizArea { id:number; area_name:string; area_type:string; }
interface OppStakeholder { stakeholder_id:number; full_name:string; position_title?:string; }
interface BusinessCase { id:string; opportunity_id:string; product_id:number; title:string; executive_summary?:string; problem_statement?:string; current_scenario?:string; proposed_solution?:string; expected_benefits?:string; strategic_alignment?:string; financial_impact?:string; estimated_cost?:string; estimated_effort?:string; risks_summary?:string; dependencies_summary?:string; assumptions?:string; constraints?:string; go_no_go_recommendation?:string; success_metrics?:string; baseline?:string; target_outcome?:string; alternatives_considered?:string; recommended_option?:string; why_this_option?:string; consequence_of_inaction?:string; cost_of_delay?:string; key_stakeholders?:string; critical_dependencies?:string; dependency_readiness?:string; risk_mitigation_plan?:string; contingency_plan?:string; implementation_horizon?:string; time_to_value?:string; decision_rationale?:string; evidence_strength?:string; confidence_level?:string; owner_name?:string; sponsor_name?:string; status:string; }
interface ProblemAffectedArea { id:string; problem_statement_id:string; area_id:number; area_name?:string; impact_type:string; description?:string; created_at?:string; }
interface DiscoveryProblemStatement { id:string; observed_problem?:string; who_is_affected?:string; current_impact?:string; available_evidence?:string; consequence_of_inaction?:string; affected_areas?:ProblemAffectedArea[]; }
interface LinkedRiskItem {
  id:string;
  title:string;
  description?:string;
  probability:number;
  impact:number;
  risk_score:number;
  status:string;
  mitigation_plan?:string;
  created_at?:string;
  updated_at?:string;
}
interface DiscoveryItem { id:string; title?:string; name?:string; content?:string; description?:string; summary?:string; hypothesis?:string; metric_name?:string; metric?:string; idea?:string; insight?:string; status?:string; priority?:number; created_at?:string; linked_risks?:LinkedRiskItem[]; }
interface ResearchTemplateSummary { id:string; research_type:string; name:string; description?:string|null; objective?:string|null; when_to_use?:string|null; expected_outputs?:string|null; opening_script?:string|null; reference?:string|null; version?:string; is_active?:boolean; sort_order?:number; }
interface ResearchAnswerOut { id:string; research_id:string; question_id?:string|null; custom_question?:string|null; answer?:string|null; status:string; section?:string|null; question_text?:string|null; hint?:string|null; question_type?:string|null; sort_order?:number|null; }
interface VpcCanvasSummary { id:string; name:string; description?:string; opportunity_id?:string|null; created_at?:string; }
interface PhaseSkipOut { id:string; phase:string; skipped_at:string; skipped_by?:string|null; reason?:string|null; }

const ORIGIN_KEYS = ["intake","customer_feedback","internal_analysis","market_research","stakeholder_request","support_tickets","competitive_analysis","data_analysis","team_suggestion","regulatory_compliance","user_interview","nps_survey","other"] as const;
const EMPTY_BUSINESS_CASE = { title:"", executive_summary:"", problem_statement:"", current_scenario:"", proposed_solution:"", expected_benefits:"", strategic_alignment:"", financial_impact:"", estimated_cost:"", estimated_effort:"", risks_summary:"", dependencies_summary:"", assumptions:"", constraints:"", go_no_go_recommendation:"", success_metrics:"", baseline:"", target_outcome:"", alternatives_considered:"", recommended_option:"", why_this_option:"", consequence_of_inaction:"", cost_of_delay:"", key_stakeholders:"", critical_dependencies:"", dependency_readiness:"", risk_mitigation_plan:"", contingency_plan:"", implementation_horizon:"", time_to_value:"", decision_rationale:"", evidence_strength:"", confidence_level:"", owner_name:"", sponsor_name:"", status:"draft" };
const EMPTY_PROJECT_CHARTER = { business_case_id:"", roadmap_item_id:"", project_name:"", project_purpose:"", problem_statement:"", business_objective:"", objectives:"", expected_outcomes:"", scope_in:"", scope_out:"", out_of_scope:"", impacted_stakeholders:"", success_criteria:"", success_measures:"", high_level_requirements:"", major_deliverables:"", high_level_timeline:"", execution_approach:"", budget_summary:"", risks_summary:"", key_dependencies:"", key_restrictions:"", assumptions_constraints:"", sponsor_name:"", project_manager_name:"", status:"draft", charter_completion_status:"draft" };
const EMPTY_DECISION = {
  title:"", context:"", decision:"", consequences:"", status:"draft",
  decision_type:"product", priority:"medium", impact_level:"medium", urgency:"medium",
  tags:"", decided_by:"", decision_date:"", rationale:"",
  owner:"", approver:"", decision_forum:"",
  effective_date:"", review_date:"", expiration_date:"",
  alternatives_considered:"", assumptions:"", constraints:"", evidence_summary:"",
  links:[{ entity_type:"opportunity", entity_id:"", relationship_type:"origin", label:"", is_primary:true }],
  reviews:[{ review_type:"governance_review", reviewer:"", status:"pending", notes:"", due_date:"", reviewed_at:"" }]
};
const EMPTY_PROBLEM_FORM = { observed_problem:"", who_is_affected:"", current_impact:"", available_evidence:"", consequence_of_inaction:"" };
const EMPTY_JTBD_FORM = { description:"", job_type:"functional", priority:3, frequency:"", context:"", expected_result:"", impacted_area_id:"" };
const EMPTY_RESEARCH_FORM = { research_type:"interview", template_id:"", participants:"", objective:"", findings:"", evidence:"", summary:"", reliability:"medium", session_status:"planned" };
const EMPTY_SESSION_QUESTION_FORM = { question:"", section:"during", sort_order:"0", hint:"", save_to_template:false, is_required:false };
const EMPTY_INSIGHT_FORM = { insight:"", research_id:"", affected_audience:"", impact:"medium", observed_frequency:"", confidence:"medium", product_implication:"" };
const EMPTY_SOLUTION_FORM = { idea:"", description:"", related_problem:"", expected_benefit:"", estimated_complexity:"medium", dependencies:"", status:"idea" };
const EMPTY_ASSUMPTION_FORM = { hypothesis:"", assumption_type:"business", impact:"medium", uncertainty_level:"high", existing_evidence:"", validation_method:"", status:"unvalidated" };
const EMPTY_EXPERIMENT_FORM = { method:"interview", assumption_id:"", participants:"", success_criteria:"", result:"", evidence:"", conclusion:"", next_action:"", status:"planned" };
const EMPTY_METRIC_FORM = { metric:"", metric_type:"adoption", status:"draft", baseline:"", target:"", data_source:"", measurement_frequency:"", responsible:"" };
const EMPTY_AFFECTED_AREA_FORM = { area_id:"", impact_type:"direct", description:"" };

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
function InfoHint({ text, title }:{ text:string; title?:string }) {
  return (
    <button
      type="button"
      title={title || text}
      style={{ width:14, height:14, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.35)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:8, fontWeight:700, cursor:"help", lineHeight:"12px", textAlign:"center", padding:0, marginLeft:6, verticalAlign:"middle", flexShrink:0 }}
    >?</button>
  );
}
function Fld({ lbl, children, help, info }:{ lbl:string; children:React.ReactNode; help?:string; info?:string }) { return <div className="mod-field"><label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{lbl}{info&&<InfoHint text={info} />}</label>{help&&<div style={{ fontSize:10, color:"#7899b0", margin:"-2px 0 6px" }}>{help}</div>}{children}</div>; }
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
function MiniSummaryCard({ title, value, subtitle, active = false, clickable = false, onClick }:{ title:string; value:string; subtitle?:string; active?:boolean; clickable?:boolean; onClick?:()=>void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border:`1px solid ${active ? "rgba(0,212,255,0.34)" : "rgba(0,212,255,0.12)"}`,
        background:active ? "rgba(0,212,255,0.08)" : "rgba(0,212,255,0.02)",
        padding:"10px 12px",
        borderRadius:3,
        textAlign:"left",
        width:"100%",
        cursor:clickable ? "pointer" : "default",
        transition:"all 0.15s ease",
        boxShadow:active ? "inset 0 0 0 1px rgba(0,212,255,0.08)" : "none",
      }}
    >
      <div style={{ fontSize:9, color:active ? "#9fdfff" : "#7899b0", letterSpacing:1, marginBottom:4 }}>{title}</div>
      <div style={{ fontSize:16, color:"#e0f0ff", fontWeight:700, marginBottom:subtitle ? 4 : 0 }}>{value}</div>
      {subtitle && <div style={{ fontSize:10, color:active ? "#a7bed0" : "#7899b0", lineHeight:1.4 }}>{subtitle}</div>}
    </button>
  );
}
function EmptyState({ message }:{ message:string }) {
  return <div style={{ fontSize:11, color:"#556677", padding:"8px 0" }}>{message}</div>;
}
function ItemNavigator({
  currentIndex,
  total,
  canPrev,
  canNext,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
}:{
  currentIndex:number;
  total:number;
  canPrev:boolean;
  canNext:boolean;
  onPrev:()=>void;
  onNext:()=>void;
  prevLabel:string;
  nextLabel:string;
}) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
      <button
        type="button"
        className="btn-icon"
        style={{ fontSize:8, padding:"3px 8px" }}
        disabled={!canPrev}
        onClick={onPrev}
      >
        {prevLabel}
      </button>
      <span style={{ fontSize:9, color:"#7899b0", minWidth:42, textAlign:"center" }}>
        {total > 0 ? `${currentIndex + 1}/${total}` : "0/0"}
      </span>
      <button
        type="button"
        className="btn-icon"
        style={{ fontSize:8, padding:"3px 8px" }}
        disabled={!canNext}
        onClick={onNext}
      >
        {nextLabel}
      </button>
    </div>
  );
}
function normalizeTemplateSection(section?:string | null) {
  if (section === "before" || section === "after") return section;
  return "during";
}
function DataList({
  items = [],
  emptyMessage,
  onEdit,
  onDelete,
  onView,
  activeItemId,
  activeLabel,
  showOnlyActiveItem = false,
  paginationLabel,
  maxVisibleItems,
  hideStatusBadge = false,
}:{
  items?:DiscoveryItem[];
  emptyMessage:string;
  onEdit?:(item:DiscoveryItem)=>void;
  onDelete?:(item:DiscoveryItem)=>void;
  onView?:(item:DiscoveryItem)=>void;
  activeItemId?:string|null;
  activeLabel?:string;
  showOnlyActiveItem?:boolean;
  paginationLabel?:string;
  maxVisibleItems?:number;
  hideStatusBadge?:boolean;
}) {
  if (!items.length) return <EmptyState message={emptyMessage} />;

  const visibleItems = showOnlyActiveItem && activeItemId
    ? items.filter(item => item.id === activeItemId)
    : (typeof maxVisibleItems === "number" ? items.slice(0, maxVisibleItems) : items);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
      {visibleItems.map((item, idx)=>{
        const heading = item.title || item.name || item.metric_name || item.metric || item.idea || item.insight || `ITEM ${idx + 1}`;
        const body = item.description || item.summary || item.content || item.hypothesis || "—";
        const isActive = !!activeItemId && item.id === activeItemId;

        return (
          <div
            key={item.id || `${heading}-${idx}`}
            onClick={()=>onView?.(item)}
            style={{
              border:isActive ? "1px solid rgba(0,212,255,0.45)" : "1px solid rgba(0,212,255,0.10)",
              background:isActive ? "rgba(0,212,255,0.08)" : "rgba(0,212,255,0.015)",
              padding:"10px 12px",
              borderRadius:3,
              boxShadow:isActive ? "inset 0 0 0 1px rgba(0,212,255,0.10)" : "none",
              cursor:onView ? "pointer" : "default",
            }}
          >
            <div style={{ display:"flex", justifyContent:"space-between", gap:12, alignItems:"flex-start", marginBottom:4 }}>
              <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
                <div style={{ fontSize:11, color:"#c8dce8", fontWeight:700 }}>{heading}</div>
                {isActive && (
                  <div style={{ fontSize:8, letterSpacing:1.2, color:"#00d4ff" }}>
                    {activeLabel || "ACTIVE ITEM"}{paginationLabel ? ` · ${paginationLabel}` : ""}
                  </div>
                )}
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                {item.status && !hideStatusBadge && <span style={{ fontSize:8, letterSpacing:1, padding:"2px 6px", border:"1px solid rgba(0,212,255,0.2)", color:"#7899b0" }}>{item.status.toUpperCase()}</span>}
                {onEdit && <button className="btn-icon" style={{ fontSize:8, padding:"3px 6px" }} onClick={(e)=>{ e.stopPropagation(); onEdit(item); }}>{activeLabel?.includes("ACTIVE") ? "EDITING" : "EDIT"}</button>}
                {onDelete && <button className="btn-icon" style={{ fontSize:8, padding:"3px 6px", color:"#ff7788", borderColor:"rgba(255,119,136,0.35)" }} onClick={(e)=>{ e.stopPropagation(); onDelete(item); }}>DEL</button>}
              </div>
            </div>
            <div style={{ fontSize:11, color:isActive ? "#9fcfe4" : "#7899b0", lineHeight:1.5 }}>{body}</div>
          </div>
        );
      })}
    </div>
  );
}
function AffectedAreasCard({
  problem,
  form,
  hasPersistedProblemStatement,
  bizAreas,
  isEditing,
  onStartAdd,
  onSelectArea,
  onDeleteArea,
  onChangeForm,
  onSave,
}:{
  problem:DiscoveryProblemStatement|null;
  form:{ area_id:string; impact_type:string; description:string };
  hasPersistedProblemStatement:boolean;
  bizAreas:BizArea[];
  isEditing:boolean;
  onStartAdd:()=>void;
  onSelectArea:(area:ProblemAffectedArea)=>void;
  onDeleteArea?:(area:ProblemAffectedArea)=>void;
  onChangeForm:(next:{ area_id?:string; impact_type?:string; description?:string })=>void;
  onSave:()=>void;
}) {
  const { t } = useTranslation();
  const [activeAreaIndex, setActiveAreaIndex] = useState(0);
  const affectedAreas = problem?.affected_areas ?? [];

  useEffect(() => {
    if (affectedAreas.length === 0) {
      setActiveAreaIndex(0);
      return;
    }
    setActiveAreaIndex((current) => Math.min(current, affectedAreas.length - 1));
  }, [affectedAreas.length]);

  const safeIndex = affectedAreas.length ? Math.min(activeAreaIndex, affectedAreas.length - 1) : 0;
  const activeArea = affectedAreas[safeIndex];
  const usedAreaIds = new Set(
    affectedAreas
      .filter((area) => !isEditing || String(area.area_id) !== form.area_id)
      .map((area) => String(area.area_id))
  );
  const selectableAreas = bizAreas.filter((area) => !usedAreaIds.has(String(area.id)));
  const formTitle = isEditing
    ? `${t("discovery.understand_affected_area_editing_prefix")} ${(activeArea?.area_name || t("discovery.understand_affected_area_label")).toUpperCase()}`
    : t("discovery.understand_affected_area_new");
  const primaryActionLabel = isEditing
    ? t("discovery.understand_save_changes")
    : t("discovery.understand_add_affected_area");
  const effectiveIsEditing = isEditing || !!form.area_id || !!form.description.trim();

  return (
    <div style={{ border:"1px solid rgba(0,212,255,0.10)", background:"rgba(0,212,255,0.015)", padding:14, borderRadius:3 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, marginBottom:10, flexWrap:"wrap" }}>
        <div style={{ fontSize:10, color:"#00d4ff", letterSpacing:1 }}>{t("discovery.understand_affected_areas_title")}</div>
        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
          {affectedAreas.length > 1 && (
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <button
                type="button"
                className="btn-icon"
                style={{ fontSize:8, padding:"3px 6px" }}
                onClick={()=>{
                  const nextIndex = Math.max(0, safeIndex - 1);
                  setActiveAreaIndex(nextIndex);
                  const nextArea = affectedAreas[nextIndex];
                  if (nextArea) onSelectArea(nextArea);
                }}
                disabled={safeIndex === 0}
              >
                ◀
              </button>
              <span style={{ fontSize:9, color:"#7899b0", minWidth:52, textAlign:"center" }}>
                {safeIndex + 1} / {affectedAreas.length}
              </span>
              <button
                type="button"
                className="btn-icon"
                style={{ fontSize:8, padding:"3px 6px" }}
                onClick={()=>{
                  const nextIndex = Math.min(affectedAreas.length - 1, safeIndex + 1);
                  setActiveAreaIndex(nextIndex);
                  const nextArea = affectedAreas[nextIndex];
                  if (nextArea) onSelectArea(nextArea);
                }}
                disabled={safeIndex === affectedAreas.length - 1}
              >
                ▶
              </button>
            </div>
          )}
          <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={onStartAdd}>
            {t("discovery.understand_btn_add")}
          </button>
        </div>
      </div>

      {affectedAreas.length === 0 && (
        <div style={{ marginBottom:12 }}>
          <EmptyState message={hasPersistedProblemStatement ? t("discovery.understand_affected_areas_empty") : t("discovery.understand_affected_areas_save_problem_first")} />
        </div>
      )}

      <div style={{ borderTop:"1px solid rgba(0,212,255,0.08)", paddingTop:12 }}>
        <div style={{ fontSize:9, color:effectiveIsEditing ? "#9fdfff" : "#7899b0", letterSpacing:1, marginBottom:10 }}>{formTitle}</div>
        <div style={{ display:"grid", gridTemplateColumns:"1.2fr 0.8fr", gap:12, alignItems:"end" }}>
          <Fld lbl={t("discovery.understand_affected_area_label")} info={t("discovery.understand_affected_area_info_body")}>
            <select
              className="mod-select"
              value={form.area_id}
              onChange={e=>onChangeForm({ area_id:e.target.value })}
            >
              <option value="">—</option>
              {(isEditing && form.area_id
                ? bizAreas.filter(area => String(area.id) === form.area_id)
                : []
              ).concat(selectableAreas).map(area => (
                <option key={area.id} value={area.id}>{area.area_name}</option>
              ))}
            </select>
          </Fld>
          <Fld lbl={t("discovery.understand_impact_type_label")} info={t("discovery.understand_impact_type_info_body")}>
            <select
              className="mod-select"
              value={form.impact_type}
              onChange={e=>onChangeForm({ impact_type:e.target.value })}
            >
              <option value="direct">{t("discovery.understand_impact_type_direct")}</option>
              <option value="indirect">{t("discovery.understand_impact_type_indirect")}</option>
            </select>
          </Fld>
        </div>
        <div style={{ marginTop:12 }}>
          <TextAreaField
            label={t("discovery.understand_impact_description_label")}
            info={t("discovery.understand_impact_description_info_body")}
            value={form.description}
            onChange={v=>onChangeForm({ description:v })}
            minHeight={44}
          />
          <div style={{ fontSize:10, color:"#7899b0", marginTop:6 }}>
            {t("discovery.understand_impact_description_help")}
          </div>
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, marginTop:12, flexWrap:"wrap" }}>
          <div style={{ fontSize:10, color:"#556677" }}>
            {effectiveIsEditing ? t("discovery.understand_affected_area_editing_hint") : ""}
          </div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {activeArea && onDeleteArea && (
              <button className="btn-save" style={{ background:"rgba(255,70,100,0.12)", border:"1px solid rgba(255,70,100,0.4)", color:"#ff7788" }} onClick={()=>onDeleteArea(activeArea)}>
                {t("discovery.btn_del")}
              </button>
            )}
            {effectiveIsEditing && (
              <button className="btn-save" onClick={onSave} disabled={!hasPersistedProblemStatement || !form.area_id}>
                {primaryActionLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
function JTBDCard({
  items,
  form,
  editingId,
  onChangeForm,
  onSave,
  onDelete,
  onSelectItem,
  onStartAdd,
}:{
  items:DiscoveryItem[];
  form:{ description:string; job_type:string; priority:number; frequency:string; context:string; expected_result:string; impacted_area_id:string };
  editingId:string|null;
  onChangeForm:(next:Partial<typeof form>)=>void;
  onSave:()=>void;
  onDelete:(item:DiscoveryItem)=>void;
  onSelectItem:(item:DiscoveryItem)=>void;
  onStartAdd:()=>void;
}) {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [showInfo, setShowInfo] = useState(false);

  const jtbdJobTypes = [
    { value:"functional", label:t("discovery.understand_jtbd_type_functional"), hint:t("discovery.understand_jtbd_hint_functional") },
    { value:"emotional", label:t("discovery.understand_jtbd_type_emotional"), hint:t("discovery.understand_jtbd_hint_emotional") },
    { value:"social", label:t("discovery.understand_jtbd_type_social"), hint:t("discovery.understand_jtbd_hint_social") },
  ];

  const jtbdInfoText = t("discovery.understand_jtbd_info_body");

  useEffect(() => {
    if (items.length === 0) { setActiveIndex(0); return; }
    setActiveIndex(c => Math.min(c, items.length - 1));
  }, [items.length]);

  const safeIndex = items.length ? Math.min(activeIndex, items.length - 1) : 0;
  const activeItem = items[safeIndex];
  const effectiveIsEditing = editingId || !!activeItem;
  const formTitle = activeItem
    ? `${t("discovery.understand_affected_area_editing_prefix")} ${((activeItem.description || "JTBD").substring(0, 40)).toUpperCase()}${(activeItem.description || "").length > 40 ? "…" : ""}`
    : t("discovery.understand_jtbd_new");

  return (
    <div style={{ border:"1px solid rgba(0,212,255,0.10)", background:"rgba(0,212,255,0.015)", padding:14, borderRadius:3 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, marginBottom:10, flexWrap:"wrap" }}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <div style={{ fontSize:10, color:"#00d4ff", letterSpacing:1 }}>{t("discovery.tab_jtbd")}</div>
          <button
            type="button"
            onClick={()=>setShowInfo(v=>!v)}
            title={t("discovery.understand_jtbd_info_title")}
            style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}
          >i</button>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
          {items.length > 1 && (
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <button type="button" className="btn-icon" style={{ fontSize:8, padding:"3px 6px" }}
                onClick={()=>{ const ni=Math.max(0,safeIndex-1); setActiveIndex(ni); onSelectItem(items[ni]); }}
                disabled={safeIndex===0}>◀</button>
              <span style={{ fontSize:9, color:"#7899b0", minWidth:52, textAlign:"center" }}>{safeIndex+1} / {items.length}</span>
              <button type="button" className="btn-icon" style={{ fontSize:8, padding:"3px 6px" }}
                onClick={()=>{ const ni=Math.min(items.length-1,safeIndex+1); setActiveIndex(ni); onSelectItem(items[ni]); }}
                disabled={safeIndex===items.length-1}>▶</button>
            </div>
          )}
          {items.length === 1 && (
            <span style={{ fontSize:9, color:"#7899b0" }}>1 / 1</span>
          )}
          <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={onStartAdd}>{t("discovery.understand_btn_add")}</button>
        </div>
      </div>

      {showInfo && (
        <div style={{ marginBottom:12, padding:"10px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)", borderRadius:3 }}>
          <pre style={{ fontSize:10, color:"#7899b0", lineHeight:1.6, whiteSpace:"pre-wrap", margin:0, fontFamily:"inherit" }}>{jtbdInfoText}</pre>
          <div style={{ marginTop:8, textAlign:"right" }}>
            <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>setShowInfo(false)}>{t("discovery.btn_close")}</button>
          </div>
        </div>
      )}

      {items.length === 0 && (
        <div style={{ marginBottom:12 }}>
          <EmptyState message={t("discovery.understand_jtbd_empty")} />
        </div>
      )}

      <div style={{ borderTop:"1px solid rgba(0,212,255,0.08)", paddingTop:12 }}>
        <div style={{ fontSize:9, color:effectiveIsEditing ? "#9fdfff" : "#7899b0", letterSpacing:1, marginBottom:10 }}>{formTitle}</div>

        {/* Row 1: Job Type + Priority + Frequency */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:24, marginBottom:12, alignItems:"start" }}>
          <div>
            <label className="mod-field__label" style={{ display:"flex", alignItems:"center", marginBottom:6 }}>{t("discovery.understand_jtbd_job_type")}<InfoHint text={t("discovery.understand_jtbd_job_type_info_body")} /></label>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {jtbdJobTypes.map(jt=>(
                <button
                  key={jt.value}
                  type="button"
                  title={jt.hint}
                  onClick={()=>onChangeForm({ job_type:jt.value })}
                  style={{
                    padding:"4px 12px",
                    cursor:"pointer",
                    fontFamily:"var(--font-mono,monospace)",
                    fontSize:9,
                    letterSpacing:1,
                    background: form.job_type===jt.value ? "#1a4a6b" : "transparent",
                    border: "1px solid "+(form.job_type===jt.value ? "#2d7aad" : "rgba(0,212,255,0.2)"),
                    color: form.job_type===jt.value ? "#e0f0ff" : "#7899b0",
                    borderRadius:2,
                    transition:"all 0.15s",
                  }}
                >{jt.label}</button>
              ))}
            </div>
            {form.job_type && (
              <div style={{ fontSize:9, color:"#556677", marginTop:4, maxWidth:200 }}>
                {jtbdJobTypes.find(j=>j.value===form.job_type)?.hint}
              </div>
            )}
          </div>

          <Fld lbl={t("discovery.understand_priority_label")} info={t("discovery.understand_priority_info_body")}>
            <div style={{ display:"flex", gap:4 }}>
              {[1,2,3,4,5].map(n=>(
                <button
                  key={n}
                  type="button"
                  onClick={()=>onChangeForm({ priority:n })}
                  style={{
                    padding:"2px 8px",
                    cursor:"pointer",
                    fontFamily:"var(--font-mono,monospace)",
                    fontSize:9,
                    letterSpacing:1,
                    background: form.priority===n ? "#1a4a6b" : "transparent",
                    border: "1px solid "+(form.priority===n ? "#2d7aad" : "rgba(0,212,255,0.2)"),
                    color: form.priority===n ? "#e0f0ff" : "#7899b0",
                    borderRadius:2,
                  }}
                >{n}</button>
              ))}
            </div>
          </Fld>

          <Fld lbl={t("discovery.understand_frequency_label")} info={t("discovery.understand_frequency_info_body")}>
            <select className="mod-select" value={form.frequency} onChange={e=>onChangeForm({ frequency:e.target.value })}>
              <option value="">—</option>
              <option value="daily">{t("discovery.understand_frequency_daily")}</option>
              <option value="weekly">{t("discovery.understand_frequency_weekly")}</option>
              <option value="monthly">{t("discovery.understand_frequency_monthly")}</option>
              <option value="occasionally">{t("discovery.understand_frequency_occasionally")}</option>
              <option value="rarely">{t("discovery.understand_frequency_rarely")}</option>
            </select>
          </Fld>
        </div>

        {/* Row 2: JTBD Description full width */}
        <div style={{ marginBottom:12 }}>
          <TextAreaField label={t("discovery.jtbd_field_description")} info={t("discovery.understand_jtbd_description_info_body")} value={form.description} onChange={v=>onChangeForm({ description:v })} />
        </div>

        {/* Row 3: Context */}
        <div style={{ marginBottom:12 }}>
          <TextAreaField label={t("discovery.jtbd_field_context")} info={t("discovery.understand_jtbd_context_info_body")} value={form.context} onChange={v=>onChangeForm({ context:v })} />
        </div>

        {/* Row 5: Expected Result */}
        <div style={{ marginBottom:12 }}>
          <TextAreaField label={t("discovery.jtbd_field_result")} info={t("discovery.understand_jtbd_expected_result_info_body")} value={form.expected_result} onChange={v=>onChangeForm({ expected_result:v })} />
        </div>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, marginTop:4, flexWrap:"wrap" }}>
          <div style={{ fontSize:10, color:"#556677" }}>
            {effectiveIsEditing ? t("discovery.understand_jtbd_editing_hint") : ""}
          </div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {activeItem && (
              <button className="btn-save" style={{ background:"rgba(255,70,100,0.12)", border:"1px solid rgba(255,70,100,0.4)", color:"#ff7788" }}
                onClick={()=>onDelete(activeItem)}>DEL</button>
            )}
            {(effectiveIsEditing || form.description.trim()) && (
              <button className="btn-save" onClick={onSave} disabled={!form.description.trim()}>
                {activeItem ? t("discovery.understand_save_changes") : t("discovery.understand_add_jtbd")}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
function LinkedModuleCard({ title, description, countLabel, countValue, actionLabel, onClick }:{ title:string; description:string; countLabel:string; countValue:string; actionLabel:string; onClick:()=>void }) {
  return (
    <div style={{ border:"1px solid rgba(0,212,255,0.12)", background:"rgba(0,212,255,0.02)", padding:"12px 14px", borderRadius:3 }}>
      <div style={{ display:"flex", justifyContent:"space-between", gap:16, alignItems:"flex-start" }}>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:10, color:"#00d4ff", letterSpacing:1, marginBottom:6 }}>{title}</div>
          <div style={{ fontSize:11, color:"#7899b0", lineHeight:1.5, marginBottom:8 }}>{description}</div>
          <div style={{ fontSize:10, color:"#c8dce8" }}>{countLabel}: <strong>{countValue}</strong></div>
        </div>
        <button className="btn-icon" style={{ fontSize:9, padding:"6px 10px", whiteSpace:"nowrap" }} onClick={onClick}>{actionLabel}</button>
      </div>
    </div>
  );
}
function TextAreaField({ label, value, onChange, minHeight, disabled, info }:{ label:string; value:string; onChange:(v:string)=>void; minHeight?:number; disabled?:boolean; info?:string }) {
  return (
    <div className="mod-field">
      <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{label}{info&&<InfoHint text={info} />}</label>
      <textarea className="mod-textarea" style={{ minHeight:minHeight ?? 72 }} value={value} disabled={disabled} onChange={e=>onChange(e.target.value)} />
    </div>
  );
}

function ResearchAnswersPanel({
  title,
  answers,
  loading,
  onChangeAnswer,
  onChangeStatus,
  onDelete,
}:{
  title:string;
  answers:ResearchAnswerOut[];
  loading:boolean;
  onChangeAnswer:(answerId:string, value:string)=>void;
  onChangeStatus:(answerId:string, value:string)=>void;
  onDelete:(answerId:string)=>void;
}) {
  const { t } = useTranslation();

  if (loading) {
    return <div style={{ fontSize:10, color:"#7899b0", padding:"8px 0" }}>{t("discovery.research_loading_session")}</div>;
  }

  if (!answers.length) {
    return <EmptyState message={t("discovery.research_no_guided_questions")} />;
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
      <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:1 }}>{title}</div>
      {answers.map((answer, index)=>(
        <div key={answer.id} style={{ border:"1px solid rgba(0,212,255,0.12)", background:"rgba(0,212,255,0.02)", borderRadius:3, padding:"10px 12px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8, marginBottom:6 }}>
            <div style={{ fontSize:10, color:"#c8dce8", fontWeight:700 }}>
              {(index + 1).toString().padStart(2, "0")}. {answer.question_text || answer.custom_question || "Question"}
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <select
                className="mod-select"
                style={{ minWidth:120, padding:"4px 8px", fontSize:9 }}
                value={answer.status || "pending"}
                onChange={e=>onChangeStatus(answer.id, e.target.value)}
              >
                <option value="pending">{t("discovery.research_answer_status_pending")}</option>
                <option value="answered">{t("discovery.research_answer_status_answered")}</option>
                <option value="skipped">{t("discovery.research_answer_status_skipped")}</option>
                <option value="na">{t("discovery.research_answer_status_na")}</option>
              </select>
              {!answer.question_id && (
                <button
                  type="button"
                  className="btn-icon"
                  style={{ fontSize:8, padding:"3px 6px", color:"#ff7788", borderColor:"rgba(255,119,136,0.35)" }}
                  onClick={()=>onDelete(answer.id)}
                >
                  DEL
                </button>
              )}
            </div>
          </div>
          {answer.hint && (
            <div style={{ fontSize:10, color:"#7899b0", lineHeight:1.5, marginBottom:6 }}>
              {answer.hint}
            </div>
          )}
          <textarea
            className="mod-textarea"
            style={{ minHeight:72 }}
            value={answer.answer || ""}
            onChange={e=>onChangeAnswer(answer.id, e.target.value)}
            placeholder={t("discovery.research_answer_placeholder")}
          />
        </div>
      ))}
    </div>
  );
}

function parseParticipantNames(value:string) {
  return value
    .split(",")
    .map(item => item.trim())
    .filter(Boolean);
}

function StakeholdersMultiSelect({
  label,
  stakeholders,
  value,
  onChange,
  info,
}:{
  label:string;
  stakeholders:OppStakeholder[];
  value:string;
  onChange:(value:string)=>void;
  info?:string;
}) {
  const { t } = useTranslation();
  const selectedNames = parseParticipantNames(value);
  const selectedSet = new Set(selectedNames.map(name => name.toLowerCase()));
  const availableStakeholders = stakeholders.filter(
    stakeholder => !selectedSet.has(stakeholder.full_name.trim().toLowerCase())
  );

  const addStakeholder = (stakeholderName:string) => {
    const trimmedName = stakeholderName.trim();
    if (!trimmedName || selectedSet.has(trimmedName.toLowerCase())) return;
    onChange([...selectedNames, trimmedName].join(", "));
  };

  const removeStakeholder = (stakeholderName:string) => {
    onChange(selectedNames.filter(name => name !== stakeholderName).join(", "));
  };

  return (
    <div className="mod-field">
      <label className="mod-field__label" style={{ display:"flex", alignItems:"center" }}>{label}{info&&<InfoHint text={info} />}</label>
      <div
        style={{
          minHeight:44,
          border:"1px solid rgba(0,212,255,0.2)",
          background:"rgba(7,19,31,0.9)",
          borderRadius:3,
          padding:8,
        }}
      >
        <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:selectedNames.length > 0 ? 8 : 0 }}>
          {selectedNames.length > 0 ? selectedNames.map(name => (
            <span
              key={name}
              style={{
                display:"inline-flex",
                alignItems:"center",
                gap:6,
                padding:"4px 8px",
                border:"1px solid rgba(0,212,255,0.25)",
                background:"rgba(0,212,255,0.08)",
                color:"#c8dce8",
                fontSize:10,
                letterSpacing:0.5,
                borderRadius:2,
              }}
            >
              <span>{name}</span>
              <button
                type="button"
                onClick={()=>removeStakeholder(name)}
                style={{
                  border:"none",
                  background:"transparent",
                  color:"#ff7788",
                  cursor:"pointer",
                  fontSize:11,
                  lineHeight:1,
                  padding:0,
                }}
              >
                ✕
              </button>
            </span>
          )) : (
            <span style={{ fontSize:10, color:"#556677" }}>{t("discovery.learn_no_participants_selected")}</span>
          )}
        </div>

        <select
          className="mod-select"
          value=""
          onChange={e=>{
            if (e.target.value) addStakeholder(e.target.value);
          }}
        >
          <option value="">{t("discovery.learn_add_stakeholder_option")}</option>
          {availableStakeholders.map(stakeholder => (
            <option key={stakeholder.stakeholder_id} value={stakeholder.full_name}>
              {stakeholder.full_name}{stakeholder.position_title ? ` — ${stakeholder.position_title}` : ""}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

type JourneyStage = "discover" | "evaluate" | "decide";
type ViewStage = "discover" | "evaluate" | "decide" | "promotion_gate";
type DiscoverSection = "understand" | "learn" | "explore" | "experiment" | "validate";
type TabStatus = "empty" | "partial" | "complete";

const JOURNEY_STAGES: ViewStage[] = ["discover","evaluate","decide"];
const JOURNEY_STAGE_TO_VIEW: Record<JourneyStage, ViewStage> = {
  discover:"discover",
  evaluate:"evaluate",
  decide:"decide",
};

function isIntakeOriginOpportunity(opp?:Opp|null) {
  if (!opp) return false;
  return opp.source_type === "external_demand_system"
    && opp.source_system === "azure_devops"
    && !!opp.external_reference;
}

function normalizeJourneyStage(stage?:string): JourneyStage {
  if (stage === "evaluate" || stage === "decide") return stage;
  return "discover";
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
  return t(`discovery.journey_${stage}`, { defaultValue: t(`discovery.tab_${stage}`, { defaultValue: stage.toUpperCase() }) });
}
function getTabIndicatorColor(status?:TabStatus) {
  if (status === "complete") return "#00ff88";
  if (status === "partial") return "#ff9900";
  return "rgba(0,212,255,0.15)";
}

function getExperimentationStatus(
  assumptions: DiscoveryItem[],
  experiments: DiscoveryItem[],
): TabStatus {
  if (!assumptions.length || !experiments.length) return "empty";

  const allAssumptionsResolved = assumptions.every(item =>
    item.status === "validated" || item.status === "invalidated"
  );
  const allExperimentsResolved = experiments.every(item =>
    item.status === "completed" || item.status === "cancelled"
  );

  if (allAssumptionsResolved || allExperimentsResolved) return "complete";
  return "partial";
}

function getDiscoverSectionPhase(section: DiscoverSection) {
  return section;
}

function getDiscoverSectionOwnSkip(skipMap: Record<string, PhaseSkipOut | null>, section: DiscoverSection) {
  return skipMap[getDiscoverSectionPhase(section)] ?? null;
}

function getDiscoverSectionSkip(skipMap: Record<string, PhaseSkipOut | null>, section: DiscoverSection) {
  return skipMap.discover ?? getDiscoverSectionOwnSkip(skipMap, section) ?? null;
}

function hasMeaningfulText(value?: string | null) {
  return !!value?.trim();
}

function buildBusinessCasePrefill(params:{
  selectedOpp: Opp | null;
  problemStatement: DiscoveryProblemStatement | null;
  insightItems: DiscoveryItem[];
  solutionItems: DiscoveryItem[];
  assumptionItems: DiscoveryItem[];
}) {
  const { selectedOpp, problemStatement, insightItems, solutionItems, assumptionItems } = params;

  const insightLines = insightItems
    .map(item => item.insight || item.title || "")
    .filter(hasMeaningfulText);

  const solutionIdeaLines = solutionItems
    .map(item => item.idea || item.title || "")
    .filter(hasMeaningfulText);

  const solutionBenefitLines = solutionItems
    .map(item => (item as unknown as { expected_benefit?: string }).expected_benefit || "")
    .filter(hasMeaningfulText);

  const assumptionLines = assumptionItems
    .map(item => item.hypothesis || item.title || "")
    .filter(hasMeaningfulText);

  const linkedRiskLines = solutionItems
    .flatMap(item => (item.linked_risks ?? []).map(risk => risk.title || ""))
    .filter(hasMeaningfulText);

  const uniqueLinkedRiskLines = Array.from(new Set(linkedRiskLines));

  const strategicAlignmentParts = [
    selectedOpp?.origin ? `Origin: ${selectedOpp.origin}` : "",
    selectedOpp?.latest_assessment?.recommendation ? `Readiness: ${selectedOpp.latest_assessment.recommendation}` : "",
    ...insightLines.map(line => `Insight: ${line}`),
  ].filter(hasMeaningfulText);

  return {
    title: selectedOpp?.title ?? "",
    problem_statement: problemStatement?.observed_problem ?? "",
    current_scenario: problemStatement?.current_impact ?? "",
    proposed_solution: solutionIdeaLines.join("\n"),
    expected_benefits: solutionBenefitLines.join("\n"),
    strategic_alignment: strategicAlignmentParts.join("\n"),
    assumptions: assumptionLines.join("\n"),
    constraints: problemStatement?.consequence_of_inaction ?? "",
    risks_summary: uniqueLinkedRiskLines.join("\n"),
  };
}

function buildProjectCharterPrefill(params:{
  selectedOpp: Opp | null;
  businessCase: BusinessCase | null;
  problemStatement: DiscoveryProblemStatement | null;
  decisions: OppDecision[];
}) {
  const { selectedOpp, businessCase, problemStatement, decisions } = params;
  const approvedDecision = decisions.find(d => d.status === "approved" || d.status === "implemented");
  const decisionSummary = [approvedDecision?.title, approvedDecision?.decision].filter(hasMeaningfulText).join("\n");
  return {
    project_name: selectedOpp?.title ?? "",
    project_purpose: businessCase?.executive_summary || problemStatement?.observed_problem || "",
    problem_statement: businessCase?.problem_statement || problemStatement?.observed_problem || "",
    business_objective: businessCase?.go_no_go_recommendation || businessCase?.expected_benefits || approvedDecision?.decision || "",
    objectives: businessCase?.success_metrics || "",
    expected_outcomes: businessCase?.expected_benefits || businessCase?.target_outcome || "",
    scope_in: businessCase?.proposed_solution || "",
    scope_out: businessCase?.constraints || "",
    out_of_scope: businessCase?.alternatives_considered || "",
    impacted_stakeholders: businessCase?.key_stakeholders || problemStatement?.who_is_affected || "",
    success_criteria: businessCase?.target_outcome || businessCase?.success_metrics || "",
    success_measures: businessCase?.success_metrics || businessCase?.baseline || "",
    high_level_requirements: businessCase?.critical_dependencies || "",
    major_deliverables: decisionSummary,
    high_level_timeline: businessCase?.implementation_horizon || businessCase?.time_to_value || "",
    execution_approach: businessCase?.recommended_option || businessCase?.why_this_option || "",
    budget_summary: businessCase?.estimated_cost || "",
    risks_summary: businessCase?.risks_summary || "",
    key_dependencies: [businessCase?.dependencies_summary, businessCase?.critical_dependencies].filter(hasMeaningfulText).join("\n"),
    key_restrictions: businessCase?.constraints || "",
    assumptions_constraints: [businessCase?.assumptions, problemStatement?.consequence_of_inaction].filter(Boolean).join("\n"),
    sponsor_name: businessCase?.sponsor_name || selectedOpp?.sponsor_name || "",
    project_manager_name: businessCase?.owner_name || "",
  };
}

function getUnderstandStatus(
  problemStatement: DiscoveryProblemStatement | null,
  jtbdItems: DiscoveryItem[],
): TabStatus {
  const problemFields = [
    problemStatement?.observed_problem,
    problemStatement?.who_is_affected,
    problemStatement?.current_impact,
    problemStatement?.available_evidence,
    problemStatement?.consequence_of_inaction,
  ];

  const filledProblemFields = problemFields.filter(hasMeaningfulText).length;
  const hasAffectedAreas = (problemStatement?.affected_areas?.length ?? 0) > 0;
  const hasJTBD = jtbdItems.length > 0;
  const hasAnyContent = !!problemStatement || hasAffectedAreas || hasJTBD;

  if (!hasAnyContent) return "empty";

  const isComplete =
    filledProblemFields === problemFields.length &&
    hasAffectedAreas &&
    hasJTBD;

  if (isComplete) return "complete";

  return "partial";
}

function isMetricComplete(item: DiscoveryItem) {
  const status = item.status || "";
  return status === "achieved" || status === "deprecated";
}

function getValidateStatus(metricItems: DiscoveryItem[]): TabStatus {
  if (!metricItems.length) return "empty";
  if (metricItems.some(isMetricComplete)) return "complete";
  return "partial";
}

function getLearnStatus(
  researchItems: DiscoveryItem[],
  insightItems: DiscoveryItem[],
): TabStatus {
  if (!researchItems.length && !insightItems.length) return "empty";
  if (
    researchItems.length > 0 &&
    researchItems.every(item => ((item as unknown as { session_status?: string }).session_status || item.status) === "completed")
  ) {
    return "complete";
  }
  return "partial";
}

function getDiscoverSectionStatus(
  section: DiscoverSection,
  context: {
    problemStatement: DiscoveryProblemStatement | null;
    jtbdItems: DiscoveryItem[];
    researchItems: DiscoveryItem[];
    insightItems: DiscoveryItem[];
    solutionItems: DiscoveryItem[];
    vpcCanvases: VpcCanvasSummary[];
    metricItems: DiscoveryItem[];
    experimentationStatus: TabStatus;
    phaseSkips: Record<string, PhaseSkipOut | null>;
  },
): TabStatus {
  if (getDiscoverSectionSkip(context.phaseSkips, section)) return "complete";

  if (section === "understand") {
    return getUnderstandStatus(context.problemStatement, context.jtbdItems);
  }
  if (section === "learn") {
    return getLearnStatus(context.researchItems, context.insightItems);
  }
  if (section === "explore") {
    if (context.solutionItems.length === 0) return "empty";

    const allSolutionsConcluded = context.solutionItems.every(item =>
      item.status === "discarded" || item.status === "selected"
    );

    if (allSolutionsConcluded) return "complete";

    return context.solutionItems.length > 0 || context.vpcCanvases.length > 0 ? "partial" : "empty";
  }
  if (section === "experiment") {
    return context.experimentationStatus;
  }
  if (section === "validate") {
    return getValidateStatus(context.metricItems);
  }
  return "empty";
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

interface AreaLeaderStakeholder { stakeholder_id: number; full_name: string; position_title?: string; areas: { area_name: string; leadership_level?: string }[]; }

function TabSources({ oppId, sources, onReload, saveRef }:{ oppId:string; sources:OppSource[]; onReload:()=>Promise<void>|void; saveRef?:React.MutableRefObject<(()=>Promise<void>)|null> }) {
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
          <select
            className="mod-select"
            value={String(selectedSponsorId)}
            onChange={handleSponsorSelect}
          >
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
  );
}

export default function DiscoveryPage() {
  const { t }=useTranslation();
  const navigate = useNavigate();
  const { id: routeOppId } = useParams();
  const discoveryDetailTabStorageKey = routeOppId ? `pl_discovery_detail_tab:${routeOppId}` : "pl_discovery_detail_tab";
  const discoveryJourneyStageStorageKey = routeOppId ? `pl_discovery_journey_stage:${routeOppId}` : "pl_discovery_journey_stage";
  const discoveryDiscoverSectionStorageKey = routeOppId ? `pl_discovery_discover_section:${routeOppId}` : "pl_discovery_discover_section";
  const { user }=useAuth();
  const dark=user?.user_theme!=="light";
  const [productId, setProductId]=useState(localStorage.getItem("pl_product")??"");
  const [opps, setOpps]=useState<Opp[]>([]);
  const [bizAreas, setBizAreas]=useState<BizArea[]>([]);
  const [oppStakeholders, setOppStakeholders]=useState<OppStakeholder[]>([]);
  const [selectedOpp, setSelectedOpp]=useState<Opp|null>(null);
  const [viewStage, setViewStage]=useState<ViewStage>(() => {
    const savedStage = localStorage.getItem(discoveryJourneyStageStorageKey);
    return savedStage === "evaluate" || savedStage === "decide" || savedStage === "promotion_gate" ? savedStage : "discover";
  });
  const [sources, setSources] = useState<OppSource[]>([]);
  const [assessments, setAssessments] = useState<OppAssessment[]>([]);
  const [problemStatement, setProblemStatement] = useState<DiscoveryProblemStatement|null>(null);
  const [jtbdItems, setJtbdItems] = useState<DiscoveryItem[]>([]);
  const [researchItems, setResearchItems] = useState<DiscoveryItem[]>([]);
  const [researchTemplates, setResearchTemplates] = useState<ResearchTemplateSummary[]>([]);
  const [researchAnswers, setResearchAnswers] = useState<ResearchAnswerOut[]>([]);
  const [activeResearchId, setActiveResearchId] = useState<string|null>(null);
  const [researchAnswersLoading, setResearchAnswersLoading] = useState(false);
  const [sessionQuestionForm, setSessionQuestionForm] = useState(EMPTY_SESSION_QUESTION_FORM);
  const [showSessionQuestionForm, setShowSessionQuestionForm] = useState(false);
  const [insightItems, setInsightItems] = useState<DiscoveryItem[]>([]);
  const [assumptionItems, setAssumptionItems] = useState<DiscoveryItem[]>([]);
  const [solutionItems, setSolutionItems] = useState<DiscoveryItem[]>([]);
  const [experimentItems, setExperimentItems] = useState<DiscoveryItem[]>([]);
  const [metricItems, setMetricItems] = useState<DiscoveryItem[]>([]);
  const [vpcCanvases, setVpcCanvases] = useState<VpcCanvasSummary[]>([]);
  const [businessCase, setBusinessCase] = useState<BusinessCase | null>(null);
  const [businessCaseForm, setBusinessCaseForm] = useState(EMPTY_BUSINESS_CASE);
  const [projectCharter, setProjectCharter] = useState<ProjectCharter | null>(null);
  const [projectCharterForm, setProjectCharterForm] = useState(EMPTY_PROJECT_CHARTER);
  const [decisions, setDecisions] = useState<OppDecision[]>([]);
  const [decisionForm, setDecisionForm] = useState(EMPTY_DECISION);
  const [problemForm, setProblemForm] = useState(EMPTY_PROBLEM_FORM);
  const [jtbdForm, setJtbdForm] = useState(EMPTY_JTBD_FORM);
  const [researchForm, setResearchForm] = useState(EMPTY_RESEARCH_FORM);
  const [insightForm, setInsightForm] = useState(EMPTY_INSIGHT_FORM);
  const [solutionForm, setSolutionForm] = useState(EMPTY_SOLUTION_FORM);
  const [assumptionForm, setAssumptionForm] = useState(EMPTY_ASSUMPTION_FORM);
  const [experimentForm, setExperimentForm] = useState(EMPTY_EXPERIMENT_FORM);
  const [metricForm, setMetricForm] = useState(EMPTY_METRIC_FORM);
  const [affectedAreaForm, setAffectedAreaForm] = useState(EMPTY_AFFECTED_AREA_FORM);
  const [editingJTBDId, setEditingJTBDId] = useState<string|null>(null);
  const [editingResearchId, setEditingResearchId] = useState<string|null>(null);
  const [editingInsightId, setEditingInsightId] = useState<string|null>(null);
  const [editingSolutionId, setEditingSolutionId] = useState<string|null>(null);
  const [viewingSolutionId, setViewingSolutionId] = useState<string|null>(null);
  const [solutionNavIndex, setSolutionNavIndex] = useState(0);
  const [editingAssumptionId, setEditingAssumptionId] = useState<string|null>(null);
  const [viewingAssumptionId, setViewingAssumptionId] = useState<string|null>(null);
  const [showAssumptionForm, setShowAssumptionForm] = useState(false);
  const [assumptionNavIndex, setAssumptionNavIndex] = useState(0);
  const [editingExperimentId, setEditingExperimentId] = useState<string|null>(null);
  const [viewingExperimentId, setViewingExperimentId] = useState<string|null>(null);
  const [showExperimentForm, setShowExperimentForm] = useState(false);
  const [experimentNavIndex, setExperimentNavIndex] = useState(0);
  const [editingMetricId, setEditingMetricId] = useState<string|null>(null);
  const [editingDecisionId, setEditingDecisionId] = useState<string|null>(null);
  const [viewingDecisionId, setViewingDecisionId] = useState<string|null>(null);
  const [showDecisionForm, setShowDecisionForm] = useState(false);
  const [decisionNavIndex, setDecisionNavIndex] = useState(0);
  const [decisionLinkEntityOptions] = useState<Record<string, LinkEntityOption[]>>({});
  const [decisionLinkRelationshipOptions] = useState<Record<string, string[]>>({});
  const [decisionReviewerOptions, setDecisionReviewerOptions] = useState<{ id:string; name:string; group:string }[]>([]);
  const REVIEW_TYPES = ["governance_review", "compliance_review", "post_implementation_review", "annual_review"];
  const REVIEW_STATUSES = ["pending", "in_review", "completed", "cancelled"];
  const [editingAffectedAreaId, setEditingAffectedAreaId] = useState<string|null>(null);
  const [tabHasContent, setTabHasContent]=useState<Partial<Record<ViewStage,TabStatus>>>({});
  const [phaseSkips, setPhaseSkips]=useState<Record<string, PhaseSkipOut|null>>({});
  const [skipModal, setSkipModal]=useState<{phase:string;mode:"skip"|"revert"}|null>(null);
  const [skipReason, setSkipReason]=useState("");
  const [skipSaving, setSkipSaving]=useState(false);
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
  const [mainTab, setMainTab]=useState<"opportunity"|"journey">(()=>{
    const savedTab = localStorage.getItem(discoveryDetailTabStorageKey);
    return savedTab === "journey" ? "journey" : "opportunity";
  });
  const [activeDiscoverSection, setActiveDiscoverSection] = useState<DiscoverSection>(()=> {
    const savedSection = localStorage.getItem(discoveryDiscoverSectionStorageKey);
    return savedSection === "learn" || savedSection === "explore" || savedSection === "experiment" || savedSection === "validate" ? savedSection : "understand";
  });
  const [showResearchForm, setShowResearchForm] = useState(false);
  const [showResearchInfo, setShowResearchInfo] = useState(false);
  const [showBusinessCaseInfo, setShowBusinessCaseInfo] = useState(false);
  const [businessCaseTab, setBusinessCaseTab] = useState<"overview"|"value"|"delivery"|"risk_governance"|"decision">("overview");
  const [savedBusinessCaseSnapshot, setSavedBusinessCaseSnapshot] = useState<string>(JSON.stringify(EMPTY_BUSINESS_CASE));
  const [exportingBusinessCasePdf, setExportingBusinessCasePdf] = useState(false);
  const [showMetricInfo, setShowMetricInfo] = useState(false);
  const [showMetricForm, setShowMetricForm] = useState(false);
  const [viewingMetricId, setViewingMetricId] = useState<string|null>(null);
  const [metricNavIndex, setMetricNavIndex] = useState(0);
  const [showInsightForm, setShowInsightForm] = useState(false);
  const [showInsightInfo, setShowInsightInfo] = useState(false);
  const [showAssumptionInfo, setShowAssumptionInfo] = useState(false);
  const [showExperimentInfo, setShowExperimentInfo] = useState(false);
  const [showSolutionForm, setShowSolutionForm] = useState(false);
  const [showSolutionInfo, setShowSolutionInfo] = useState(false);
  const [showVpcInfo, setShowVpcInfo] = useState(false);
  const [showDecideInfo, setShowDecideInfo] = useState(false);
  const [solutionRiskOptions, setSolutionRiskOptions] = useState<LinkedRiskItem[]>([]);
  const [solutionRiskOptionsLoading, setSolutionRiskOptionsLoading] = useState(false);
  const [selectedRiskToLink, setSelectedRiskToLink] = useState("");
  const [solutionRiskLinking, setSolutionRiskLinking] = useState(false);
  const [viewingResearchId, setViewingResearchId] = useState<string|null>(null);
  const [viewingInsightId, setViewingInsightId] = useState<string|null>(null);
  const [researchNavIndex, setResearchNavIndex] = useState(0);
  const [insightNavIndex, setInsightNavIndex] = useState(0);

  useEffect(()=>{
    const savedTab = localStorage.getItem(discoveryDetailTabStorageKey);
    setMainTab(savedTab === "journey" ? "journey" : "opportunity");
  },[discoveryDetailTabStorageKey]);

  useEffect(()=>{
    const savedStage = localStorage.getItem(discoveryJourneyStageStorageKey);
    setViewStage(savedStage === "evaluate" || savedStage === "decide" || savedStage === "promotion_gate" ? savedStage : "discover");
  },[discoveryJourneyStageStorageKey]);

  useEffect(()=>{
    const savedSection = localStorage.getItem(discoveryDiscoverSectionStorageKey);
    setActiveDiscoverSection(savedSection === "learn" || savedSection === "explore" || savedSection === "experiment" || savedSection === "validate" ? savedSection : "understand");
  },[discoveryDiscoverSectionStorageKey]);

  useEffect(()=>{
    localStorage.setItem(discoveryDetailTabStorageKey, mainTab);
  },[discoveryDetailTabStorageKey, mainTab]);

  useEffect(()=>{
    localStorage.setItem(discoveryJourneyStageStorageKey, viewStage);
  },[discoveryJourneyStageStorageKey, viewStage]);

  useEffect(()=>{
    localStorage.setItem(discoveryDiscoverSectionStorageKey, activeDiscoverSection);
  },[discoveryDiscoverSectionStorageKey, activeDiscoverSection]);

  useEffect(()=>{
    setShowResearchForm(false);
    setShowResearchInfo(false);
    setShowBusinessCaseInfo(false);
    setBusinessCaseTab("overview");
    setShowMetricInfo(false);
    setShowInsightForm(false);
    setShowInsightInfo(false);
    setShowAssumptionInfo(false);
    setShowExperimentInfo(false);
    setShowSolutionForm(false);
    setShowSolutionInfo(false);
    setSolutionRiskOptions([]);
    setSelectedRiskToLink("");
    setViewingResearchId(null);
    setViewingInsightId(null);
    setViewingMetricId(null);
    setViewingSolutionId(null);
    setShowMetricForm(false);
    setResearchNavIndex(0);
    setInsightNavIndex(0);
    setMetricNavIndex(0);
    setSolutionNavIndex(0);
  },[selectedOpp?.id]);

  const currentStage = getDisplayedJourneyStage(selectedOpp);
  const readiness = deriveReadiness(selectedOpp);
  const totalOppPages = Math.max(1, Math.ceil(opps.length / oppPageSize));
  const pagedOpps = opps.slice((oppPage - 1) * oppPageSize, oppPage * oppPageSize);
  const problemStatementHasAnyValue = Object.values(problemForm).some(v => (v ?? "").toString().trim().length > 0);
  const loadedProblemForm = problemStatement ? {
    observed_problem: problemStatement.observed_problem ?? "",
    who_is_affected: problemStatement.who_is_affected ?? "",
    current_impact: problemStatement.current_impact ?? "",
    available_evidence: problemStatement.available_evidence ?? "",
    consequence_of_inaction: problemStatement.consequence_of_inaction ?? "",
  } : EMPTY_PROBLEM_FORM;
  const problemStatementDirty = JSON.stringify(problemForm) !== JSON.stringify(loadedProblemForm);
  const canSaveProblemStatement = problemStatementHasAnyValue && problemStatementDirty;
  const hasPersistedProblemStatement = !!problemStatement?.id;

  const reloadPhaseSkips = useCallback(async()=>{
    if(!selectedOpp){ setPhaseSkips({}); return; }
    try{
      const data = await apiGet<Record<string, PhaseSkipOut|null>>(`/opportunities/opportunities/${selectedOpp.id}/phase-skips`);
      setPhaseSkips(data ?? {});
    }catch{ setPhaseSkips({}); }
  },[selectedOpp]);

  useEffect(()=>{ if(selectedOpp) loadStageCounts(selectedOpp.id); },[selectedOpp?.id]);
  useEffect(()=>{ reloadPhaseSkips(); },[reloadPhaseSkips]);

  const reloadAssessData = useCallback(async()=>{
    if(!selectedOpp){ setSources([]); setAssessments([]); return; }
    try{
      const ass = await apiGet<OppAssessment[]>(`/opportunities/opportunities/${selectedOpp.id}/assessments`).catch(()=>[]);
      const fallbackSources: OppSource[] = selectedOpp.source_type ? [{
        id: `fallback-${selectedOpp.id}`,
        opportunity_id: selectedOpp.id,
        source_type: selectedOpp.source_type,
        source_system: selectedOpp.source_system,
        external_reference: selectedOpp.external_reference,
        external_url: selectedOpp.external_url,
        requester_reference: selectedOpp.requester_reference,
        requester_name: selectedOpp.requester_name,
        sponsor_reference: selectedOpp.sponsor_reference,
        sponsor_name: selectedOpp.sponsor_name,
        original_context: selectedOpp.original_context,
        received_at: selectedOpp.received_at,
        is_primary: true,
      }] : [];
      setSources(fallbackSources);
      setAssessments(ass);
    }catch{
      const fallbackSources: OppSource[] = selectedOpp.source_type ? [{
        id: `fallback-${selectedOpp.id}`,
        opportunity_id: selectedOpp.id,
        source_type: selectedOpp.source_type,
        source_system: selectedOpp.source_system,
        external_reference: selectedOpp.external_reference,
        external_url: selectedOpp.external_url,
        requester_reference: selectedOpp.requester_reference,
        requester_name: selectedOpp.requester_name,
        sponsor_reference: selectedOpp.sponsor_reference,
        sponsor_name: selectedOpp.sponsor_name,
        original_context: selectedOpp.original_context,
        received_at: selectedOpp.received_at,
        is_primary: true,
      }] : [];
      setSources(fallbackSources);
      setAssessments([]);
    }
  },[selectedOpp]);

  useEffect(()=>{ reloadAssessData(); },[reloadAssessData]);

  const reloadDiscoverData = useCallback(async()=>{
    if(!selectedOpp){
      setProblemStatement(null);
      setJtbdItems([]);
      setResearchItems([]);
      setInsightItems([]);
      setAssumptionItems([]);
      setSolutionItems([]);
      setExperimentItems([]);
      setMetricItems([]);
      setVpcCanvases([]);
      return;
    }
    try{
      const [problem, jtbd, research, insights, assumptions, solutions, experiments, metrics, canvases] = await Promise.all([
        apiGet<DiscoveryProblemStatement | null>(`/discovery/opportunities/${selectedOpp.id}/problem-statement`).catch(()=>null),
        apiGet<{items?:DiscoveryItem[]} | DiscoveryItem[]>(`/discovery/opportunities/${selectedOpp.id}/jtbd`).catch(()=>({ items:[] })),
        apiGet<{items?:DiscoveryItem[]} | DiscoveryItem[]>(`/discovery/opportunities/${selectedOpp.id}/research`).catch(()=>({ items:[] })),
        apiGet<{items?:DiscoveryItem[]} | DiscoveryItem[]>(`/discovery/opportunities/${selectedOpp.id}/insights`).catch(()=>({ items:[] })),
        apiGet<{items?:DiscoveryItem[]} | DiscoveryItem[]>(`/discovery/opportunities/${selectedOpp.id}/assumptions`).catch(()=>({ items:[] })),
        apiGet<{items?:DiscoveryItem[]} | DiscoveryItem[]>(`/discovery/opportunities/${selectedOpp.id}/solution-ideas`).catch(()=>({ items:[] })),
        apiGet<{items?:DiscoveryItem[]} | DiscoveryItem[]>(`/discovery/opportunities/${selectedOpp.id}/experiments`).catch(()=>({ items:[] })),
        apiGet<{items?:DiscoveryItem[]} | DiscoveryItem[]>(`/discovery/opportunities/${selectedOpp.id}/success-metrics`).catch(()=>({ items:[] })),
        apiGet<VpcCanvasSummary[]>(`/vpc/canvas?opportunity_id=${selectedOpp.id}`).catch(()=>[]),
      ]);
      const normalizeList = (data:{items?:DiscoveryItem[]} | DiscoveryItem[]) => Array.isArray(data) ? data : (data.items ?? []);
      setProblemStatement(problem);
      setProblemForm(problem ? {
        observed_problem: problem.observed_problem ?? "",
        who_is_affected: problem.who_is_affected ?? "",
        current_impact: problem.current_impact ?? "",
        available_evidence: problem.available_evidence ?? "",
        consequence_of_inaction: problem.consequence_of_inaction ?? "",
      } : EMPTY_PROBLEM_FORM);
      setJtbdItems(normalizeList(jtbd));
      setResearchItems(normalizeList(research));
      setInsightItems(normalizeList(insights));
      setAssumptionItems(normalizeList(assumptions));
      setSolutionItems(normalizeList(solutions));
      setExperimentItems(normalizeList(experiments));
      setMetricItems(normalizeList(metrics));
      setVpcCanvases(Array.isArray(canvases) ? canvases : []);
    }catch{
      setProblemStatement(null);
      setProblemForm(EMPTY_PROBLEM_FORM);
      setJtbdItems([]);
      setResearchItems([]);
      setInsightItems([]);
      setAssumptionItems([]);
      setSolutionItems([]);
      setExperimentItems([]);
      setMetricItems([]);
      setVpcCanvases([]);
    }
  },[selectedOpp]);

  useEffect(()=>{ reloadDiscoverData(); },[reloadDiscoverData]);

  useEffect(()=>{
    if (!selectedOpp) {
      setResearchTemplates([]);
      return;
    }
    apiGet<ResearchTemplateSummary[]>("/discovery/research-templates")
      .then(setResearchTemplates)
      .catch(()=>setResearchTemplates([]));
  },[selectedOpp?.id]);

  useEffect(()=>{
    if (!activeResearchId) {
      setResearchAnswers([]);
      return;
    }
    setResearchAnswersLoading(true);
    apiGet<ResearchAnswerOut[]>(`/discovery/research/${activeResearchId}/answers`)
      .then(setResearchAnswers)
      .catch(()=>setResearchAnswers([]))
      .finally(()=>setResearchAnswersLoading(false));
  },[activeResearchId]);

  const reloadJourneyBusinessData = useCallback(async()=>{
    if(!selectedOpp){
      setBusinessCase(null);
      setBusinessCaseForm(EMPTY_BUSINESS_CASE);
      setProjectCharter(null);
      setProjectCharterForm(EMPTY_PROJECT_CHARTER);
      setDecisions([]);
      setDecisionForm(EMPTY_DECISION);
      return;
    }
    try{
      const [bc, charter, ds] = await Promise.all([
        apiGet<BusinessCase | null>(`/discovery/opportunities/${selectedOpp.id}/business-case`).catch(()=>null),
        apiGet<ProjectCharter | null>(`/discovery/opportunities/${selectedOpp.id}/project-charter`).catch(()=>null),
        apiGet<OppDecision[]>(`/opportunities/opportunities/${selectedOpp.id}/decisions`).catch(()=>[]),
      ]);
      setBusinessCase(bc);
      const nextBusinessCaseForm = bc ? {
        title: bc.title ?? "",
        executive_summary: bc.executive_summary ?? "",
        problem_statement: bc.problem_statement ?? "",
        current_scenario: bc.current_scenario ?? "",
        proposed_solution: bc.proposed_solution ?? "",
        expected_benefits: bc.expected_benefits ?? "",
        strategic_alignment: bc.strategic_alignment ?? "",
        financial_impact: bc.financial_impact ?? "",
        estimated_cost: bc.estimated_cost ?? "",
        estimated_effort: bc.estimated_effort ?? "",
        risks_summary: bc.risks_summary ?? "",
        dependencies_summary: bc.dependencies_summary ?? "",
        assumptions: bc.assumptions ?? "",
        constraints: bc.constraints ?? "",
        go_no_go_recommendation: bc.go_no_go_recommendation ?? "",
        success_metrics: bc.success_metrics ?? "",
        baseline: bc.baseline ?? "",
        target_outcome: bc.target_outcome ?? "",
        alternatives_considered: bc.alternatives_considered ?? "",
        recommended_option: bc.recommended_option ?? "",
        why_this_option: bc.why_this_option ?? "",
        consequence_of_inaction: bc.consequence_of_inaction ?? "",
        cost_of_delay: bc.cost_of_delay ?? "",
        key_stakeholders: bc.key_stakeholders ?? "",
        critical_dependencies: bc.critical_dependencies ?? "",
        dependency_readiness: bc.dependency_readiness ?? "",
        risk_mitigation_plan: bc.risk_mitigation_plan ?? "",
        contingency_plan: bc.contingency_plan ?? "",
        implementation_horizon: bc.implementation_horizon ?? "",
        time_to_value: bc.time_to_value ?? "",
        decision_rationale: bc.decision_rationale ?? "",
        evidence_strength: bc.evidence_strength ?? "",
        confidence_level: bc.confidence_level ?? "",
        owner_name: bc.owner_name ?? "",
        sponsor_name: bc.sponsor_name ?? "",
        status: bc.status ?? "draft",
      } : {
        ...EMPTY_BUSINESS_CASE,
        title: selectedOpp.title ?? "",
      };
      setBusinessCaseForm(nextBusinessCaseForm);
      setSavedBusinessCaseSnapshot(JSON.stringify(nextBusinessCaseForm));
      setProjectCharter(charter);
      setProjectCharterForm(charter ? {
        business_case_id: charter.business_case_id ?? "",
        roadmap_item_id: charter.roadmap_item_id ?? "",
        project_name: charter.project_name ?? "",
        project_purpose: charter.project_purpose ?? "",
        problem_statement: charter.problem_statement ?? "",
        business_objective: charter.business_objective ?? "",
        objectives: charter.objectives ?? "",
        expected_outcomes: charter.expected_outcomes ?? "",
        scope_in: charter.scope_in ?? "",
        scope_out: charter.scope_out ?? "",
        out_of_scope: charter.out_of_scope ?? "",
        impacted_stakeholders: charter.impacted_stakeholders ?? "",
        success_criteria: charter.success_criteria ?? "",
        success_measures: charter.success_measures ?? "",
        high_level_requirements: charter.high_level_requirements ?? "",
        major_deliverables: charter.major_deliverables ?? "",
        high_level_timeline: charter.high_level_timeline ?? "",
        execution_approach: charter.execution_approach ?? "",
        budget_summary: charter.budget_summary ?? "",
        risks_summary: charter.risks_summary ?? "",
        key_dependencies: charter.key_dependencies ?? "",
        key_restrictions: charter.key_restrictions ?? "",
        assumptions_constraints: charter.assumptions_constraints ?? "",
        sponsor_name: charter.sponsor_name ?? "",
        project_manager_name: charter.project_manager_name ?? "",
        status: charter.status ?? "draft",
        charter_completion_status: charter.charter_completion_status ?? "draft",
      } : EMPTY_PROJECT_CHARTER);
      setDecisions(ds);
      setDecisionForm(EMPTY_DECISION);
    }catch{
      setBusinessCase(null);
      setBusinessCaseForm(EMPTY_BUSINESS_CASE);
      setSavedBusinessCaseSnapshot(JSON.stringify(EMPTY_BUSINESS_CASE));
      setProjectCharter(null);
      setProjectCharterForm(EMPTY_PROJECT_CHARTER);
      setDecisions([]);
      setDecisionForm(EMPTY_DECISION);
    }
  },[selectedOpp]);

  useEffect(()=>{ reloadJourneyBusinessData(); },[reloadJourneyBusinessData]);

  useEffect(()=>{
    if (!selectedOpp) return;
    const savedStage = localStorage.getItem(discoveryJourneyStageStorageKey);
    if (savedStage === "discover" || savedStage === "evaluate" || savedStage === "decide" || savedStage === "promotion_gate") {
      setViewStage(savedStage);
      return;
    }
    setViewStage(JOURNEY_STAGE_TO_VIEW[getDisplayedJourneyStage(selectedOpp)]);
  },[selectedOpp?.id, discoveryJourneyStageStorageKey]);

  useEffect(()=>{
    if (!selectedOpp) return;
    const prefill = buildBusinessCasePrefill({
      selectedOpp,
      problemStatement,
      insightItems,
      solutionItems,
      assumptionItems,
    });

    setBusinessCaseForm(current => ({
      ...current,
      title: (current.title || "").trim() ? current.title : prefill.title,
      problem_statement: (current.problem_statement || "").trim() ? current.problem_statement : prefill.problem_statement,
      current_scenario: (current.current_scenario || "").trim() ? current.current_scenario : prefill.current_scenario,
      proposed_solution: (current.proposed_solution || "").trim() ? current.proposed_solution : prefill.proposed_solution,
      expected_benefits: (current.expected_benefits || "").trim() ? current.expected_benefits : prefill.expected_benefits,
      strategic_alignment: (current.strategic_alignment || "").trim() ? current.strategic_alignment : prefill.strategic_alignment,
      assumptions: (current.assumptions || "").trim() ? current.assumptions : prefill.assumptions,
      constraints: (current.constraints || "").trim() ? current.constraints : prefill.constraints,
      risks_summary: (current.risks_summary || "").trim() ? current.risks_summary : prefill.risks_summary,
    }));
  },[selectedOpp, problemStatement, insightItems, solutionItems, assumptionItems]);

  useEffect(()=>{
    if (!selectedOpp || projectCharter) return;
    const prefill = buildProjectCharterPrefill({ selectedOpp, businessCase, problemStatement, decisions });
    setProjectCharterForm(current => ({
      ...current,
      project_name: (current.project_name || "").trim() ? current.project_name : prefill.project_name,
      project_purpose: (current.project_purpose || "").trim() ? current.project_purpose : prefill.project_purpose,
      business_objective: (current.business_objective || "").trim() ? current.business_objective : prefill.business_objective,
      objectives: (current.objectives || "").trim() ? current.objectives : prefill.objectives,
      scope_in: (current.scope_in || "").trim() ? current.scope_in : prefill.scope_in,
      scope_out: (current.scope_out || "").trim() ? current.scope_out : prefill.scope_out,
      success_criteria: (current.success_criteria || "").trim() ? current.success_criteria : prefill.success_criteria,
      high_level_timeline: (current.high_level_timeline || "").trim() ? current.high_level_timeline : prefill.high_level_timeline,
      budget_summary: (current.budget_summary || "").trim() ? current.budget_summary : prefill.budget_summary,
      risks_summary: (current.risks_summary || "").trim() ? current.risks_summary : prefill.risks_summary,
      assumptions_constraints: (current.assumptions_constraints || "").trim() ? current.assumptions_constraints : prefill.assumptions_constraints,
      sponsor_name: (current.sponsor_name || "").trim() ? current.sponsor_name : prefill.sponsor_name,
      project_manager_name: (current.project_manager_name || "").trim() ? current.project_manager_name : prefill.project_manager_name,
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[selectedOpp?.id, projectCharter?.id, businessCase?.id, problemStatement?.id]);

  useEffect(()=>{
    if(!routeOppId || opps.length===0) return;
    const match = opps.find(o=>o.id===routeOppId);
    if(match) setSelectedOpp(match);
  },[routeOppId, opps]);

  const loadStageCounts=useCallback(async(oppId:string)=>{
    try {
      const [jtbd,research,insights,assumptions,solutions,experiments,metrics,vpc,problem,businessCase,projectCharter,decisions]=await Promise.allSettled([
        apiGet<unknown[]>(`/discovery/opportunities/${oppId}/jtbd`), apiGet<unknown[]>(`/discovery/opportunities/${oppId}/research`),
        apiGet<unknown[]>(`/discovery/opportunities/${oppId}/insights`), apiGet<unknown[]>(`/discovery/opportunities/${oppId}/assumptions`),
        apiGet<unknown[]>(`/discovery/opportunities/${oppId}/solution-ideas`), apiGet<unknown[]>(`/discovery/opportunities/${oppId}/experiments`),
        apiGet<unknown[]>(`/discovery/opportunities/${oppId}/success-metrics`), apiGet<unknown[]>(`/vpc/canvas?opportunity_id=${oppId}`),
        apiGet<DiscoveryProblemStatement | null>(`/discovery/opportunities/${oppId}/problem-statement`),
        apiGet<BusinessCase | null>(`/discovery/opportunities/${oppId}/business-case`),
        apiGet<ProjectCharter | null>(`/discovery/opportunities/${oppId}/project-charter`),
        apiGet<OppDecision[]>(`/opportunities/opportunities/${oppId}/decisions`),
      ]);
      const getSettledDiscoveryItems = (result: PromiseSettledResult<unknown[]>) =>
        result.status === "fulfilled" && Array.isArray(result.value) ? result.value as DiscoveryItem[] : [];
      const getSettledVpcItems = (result: PromiseSettledResult<unknown[]>) =>
        result.status === "fulfilled" && Array.isArray(result.value) ? result.value as VpcCanvasSummary[] : [];
      const problemValue =
        problem.status === "fulfilled" && problem.value !== null
          ? problem.value as DiscoveryProblemStatement
          : null;
      const jtbdItemsForStatus = getSettledDiscoveryItems(jtbd as PromiseSettledResult<unknown[]>);
      const researchItemsForStatus = getSettledDiscoveryItems(research as PromiseSettledResult<unknown[]>);
      const insightItemsForStatus = getSettledDiscoveryItems(insights as PromiseSettledResult<unknown[]>);
      const assumptionItemsForStatus = getSettledDiscoveryItems(assumptions as PromiseSettledResult<unknown[]>);
      const solutionItemsForStatus = getSettledDiscoveryItems(solutions as PromiseSettledResult<unknown[]>);
      const experimentItemsForStatus = getSettledDiscoveryItems(experiments as PromiseSettledResult<unknown[]>);
      const metricItemsForStatus = getSettledDiscoveryItems(metrics as PromiseSettledResult<unknown[]>);
      const vpcItemsForStatus = getSettledVpcItems(vpc as PromiseSettledResult<unknown[]>);

      const experimentationStatus = getExperimentationStatus(assumptionItemsForStatus, experimentItemsForStatus);
      const understandStatus = getDiscoverSectionStatus("understand", { problemStatement: problemValue, jtbdItems: jtbdItemsForStatus, researchItems: researchItemsForStatus, insightItems: insightItemsForStatus, solutionItems: solutionItemsForStatus, vpcCanvases: vpcItemsForStatus, metricItems: metricItemsForStatus, experimentationStatus, phaseSkips });
      const learnStatus = getDiscoverSectionStatus("learn", { problemStatement: problemValue, jtbdItems: jtbdItemsForStatus, researchItems: researchItemsForStatus, insightItems: insightItemsForStatus, solutionItems: solutionItemsForStatus, vpcCanvases: vpcItemsForStatus, metricItems: metricItemsForStatus, experimentationStatus, phaseSkips });
      const exploreStatus = getDiscoverSectionStatus("explore", { problemStatement: problemValue, jtbdItems: jtbdItemsForStatus, researchItems: researchItemsForStatus, insightItems: insightItemsForStatus, solutionItems: solutionItemsForStatus, vpcCanvases: vpcItemsForStatus, metricItems: metricItemsForStatus, experimentationStatus, phaseSkips });
      const experimentStatus = getDiscoverSectionStatus("experiment", { problemStatement: problemValue, jtbdItems: jtbdItemsForStatus, researchItems: researchItemsForStatus, insightItems: insightItemsForStatus, solutionItems: solutionItemsForStatus, vpcCanvases: vpcItemsForStatus, metricItems: metricItemsForStatus, experimentationStatus, phaseSkips });
      const validateStatus = getDiscoverSectionStatus("validate", { problemStatement: problemValue, jtbdItems: jtbdItemsForStatus, researchItems: researchItemsForStatus, insightItems: insightItemsForStatus, solutionItems: solutionItemsForStatus, vpcCanvases: vpcItemsForStatus, metricItems: metricItemsForStatus, experimentationStatus, phaseSkips });

      const discoverParts = [
        understandStatus,
        learnStatus,
        exploreStatus,
        experimentStatus,
        validateStatus,
      ];
      const completeCount = discoverParts.filter(x=>x==="complete").length;
      const partialCount = discoverParts.filter(x=>x==="partial").length;
      const discoverStatus:TabStatus = completeCount>0 ? (partialCount>0 || completeCount<discoverParts.length ? "partial" : "complete") : partialCount>0 ? "partial" : "empty";
      const businessCaseValue =
        businessCase.status === "fulfilled" ? businessCase.value : null;
      const evaluateStatus: TabStatus =
        businessCaseValue
          ? (businessCaseValue.status === "approved"
              ? "complete"
              : businessCaseValue.status === "rejected"
                ? "partial"
                : "partial")
          : "empty";

      setTabHasContent({
        discover: discoverStatus,
        evaluate: evaluateStatus,
        decide: (()=>{
          const rows = decisions.status==="fulfilled" ? decisions.value as OppDecision[] : [];
          const isPhaseSkipped = !!(phaseSkips?.decide);
          const openStatuses = ["draft", "proposed", "under_review"];
          if (rows.length === 0) return isPhaseSkipped ? "complete" : "empty";
          return rows.some(d => openStatuses.includes(d.status)) ? "partial" : "complete";
        })(),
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
  useEffect(()=>{
    apiGet<{ id:string; name:string; group:string }[]>(`/decisions/reviewer-options${productId ? `?product_id=${productId}` : ""}`)
      .then(setDecisionReviewerOptions)
      .catch(()=>setDecisionReviewerOptions([]));
  },[productId]);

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

  const saveProblemStatement = async()=>{
    if(!selectedOpp) return;
    try{
      await apiPut(`/discovery/opportunities/${selectedOpp.id}/problem-statement`, problemForm);
      await reloadDiscoverData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const startEditAffectedArea = (area:ProblemAffectedArea)=>{
    setEditingAffectedAreaId(area.id);
    setAffectedAreaForm({
      area_id: String(area.area_id),
      impact_type: area.impact_type || "direct",
      description: area.description || "",
    });
  };

  const saveAffectedArea = async()=>{
    if(!selectedOpp || !affectedAreaForm.area_id || !hasPersistedProblemStatement) return;
    try{
      if(editingAffectedAreaId){
        await apiPatch(`/discovery/problem-affected-areas/${editingAffectedAreaId}`, {
          impact_type: affectedAreaForm.impact_type,
          description: affectedAreaForm.description || null,
        });
      }else{
        await apiPost(`/discovery/opportunities/${selectedOpp.id}/problem-statement/affected-areas`, {
          area_id: Number(affectedAreaForm.area_id),
          impact_type: affectedAreaForm.impact_type,
          description: affectedAreaForm.description || null,
        });
      }
      setEditingAffectedAreaId(null);
      setAffectedAreaForm(EMPTY_AFFECTED_AREA_FORM);
      const updatedProblem = await apiGet<DiscoveryProblemStatement | null>(`/discovery/opportunities/${selectedOpp.id}/problem-statement`).catch(()=>null);
      setProblemStatement(updatedProblem);
      await reloadDiscoverData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const deleteAffectedArea = async(area:ProblemAffectedArea)=>{
    try{
      await apiDelete(`/discovery/problem-affected-areas/${area.id}`);
      if(editingAffectedAreaId===area.id){
        setEditingAffectedAreaId(null);
        setAffectedAreaForm(EMPTY_AFFECTED_AREA_FORM);
      }
      await reloadDiscoverData();
      if(selectedOpp) await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const createJTBD = async()=>{
    if(!selectedOpp || !jtbdForm.description.trim()) return;
    try{
      await apiPost(`/discovery/opportunities/${selectedOpp.id}/jtbd`, {
        product_id: Number(selectedOpp.product_id),
        description: jtbdForm.description,
        job_type: jtbdForm.job_type,
        priority: Number(jtbdForm.priority),
        frequency: jtbdForm.frequency || null,
        context: jtbdForm.context || null,
        expected_result: jtbdForm.expected_result || null,
        impacted_area_id: jtbdForm.impacted_area_id ? Number(jtbdForm.impacted_area_id) : null,
      });
      setJtbdForm(EMPTY_JTBD_FORM);
      await reloadDiscoverData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const createResearch = async()=>{
    if(!selectedOpp || !researchForm.research_type) return;
    try{
      const created = await apiPost<DiscoveryItem>(`/discovery/opportunities/${selectedOpp.id}/research`, {
        research_type: researchForm.research_type,
        template_id: researchForm.template_id || null,
        participants: researchForm.participants || null,
        objective: researchForm.objective || null,
        findings: researchForm.findings || null,
        evidence: researchForm.evidence || null,
        summary: researchForm.summary || null,
        reliability: researchForm.reliability,
        session_status: researchForm.session_status,
      });
      setResearchForm(EMPTY_RESEARCH_FORM);
      setShowResearchForm(false);
      setActiveResearchId(created.id);
      await reloadDiscoverData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const updateResearchAnswer = async(answerId:string, payload:{ answer?:string; status?:string })=>{
    try{
      const updated = await apiPatch<ResearchAnswerOut>(`/discovery/answers/${answerId}`, payload);
      setResearchAnswers(current => current.map(answer => answer.id === answerId ? updated : answer));
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const createSessionQuestion = async()=>{
    if(!activeResearchId || !sessionQuestionForm.question.trim()) return;
    try{
      const created = await apiPost<ResearchAnswerOut>(`/discovery/research/${activeResearchId}/session-questions`, {
        question: sessionQuestionForm.question,
        section: sessionQuestionForm.section,
        sort_order: Number(sessionQuestionForm.sort_order || 0),
        save_to_template: sessionQuestionForm.save_to_template,
        is_required: sessionQuestionForm.is_required,
        hint: sessionQuestionForm.hint || null,
      });
      setResearchAnswers(current =>
        [...current, created].sort((a, b) =>
          `${a.section || "during"}-${a.sort_order || 0}`.localeCompare(`${b.section || "during"}-${b.sort_order || 0}`)
        )
      );
      setSessionQuestionForm(EMPTY_SESSION_QUESTION_FORM);
      setShowSessionQuestionForm(false);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const deleteResearchAnswer = async(answerId:string)=>{
    if(!activeResearchId) return;
    try{
      await apiDelete(`/discovery/research/${activeResearchId}/answers/${answerId}`);
      setResearchAnswers(current => current.filter(answer => answer.id !== answerId));
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const createInsight = async()=>{
    if(!selectedOpp || !insightForm.insight.trim()) return;
    try{
      await apiPost(`/discovery/opportunities/${selectedOpp.id}/insights`, {
        insight: insightForm.insight,
        research_id: insightForm.research_id || null,
        affected_audience: insightForm.affected_audience || null,
        impact: insightForm.impact,
        observed_frequency: insightForm.observed_frequency || null,
        confidence: insightForm.confidence,
        product_implication: insightForm.product_implication || null,
      });
      setInsightForm(EMPTY_INSIGHT_FORM);
      await reloadDiscoverData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const createSolution = async()=>{
    if(!selectedOpp || !solutionForm.idea.trim()) return;
    try{
      await apiPost(`/discovery/opportunities/${selectedOpp.id}/solution-ideas`, {
        idea: solutionForm.idea,
        description: solutionForm.description || null,
        related_problem: solutionForm.related_problem || null,
        expected_benefit: solutionForm.expected_benefit || null,
        estimated_complexity: solutionForm.estimated_complexity,
        dependencies: solutionForm.dependencies || null,
        status: solutionForm.status,
      });
      setSolutionForm(EMPTY_SOLUTION_FORM);
      await reloadDiscoverData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const createAssumption = async()=>{
    if(!selectedOpp || !assumptionForm.hypothesis.trim()) return;
    try{
      await apiPost(`/discovery/opportunities/${selectedOpp.id}/assumptions`, {
        hypothesis: assumptionForm.hypothesis,
        assumption_type: assumptionForm.assumption_type,
        impact: assumptionForm.impact,
        uncertainty_level: assumptionForm.uncertainty_level,
        existing_evidence: assumptionForm.existing_evidence || null,
        validation_method: assumptionForm.validation_method || null,
        status: assumptionForm.status,
      });
      setAssumptionForm(EMPTY_ASSUMPTION_FORM);
      setShowAssumptionForm(false);
      await reloadDiscoverData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const createExperiment = async()=>{
    if(!selectedOpp || !experimentForm.method) return;
    try{
      await apiPost(`/discovery/opportunities/${selectedOpp.id}/experiments`, {
        method: experimentForm.method,
        assumption_id: experimentForm.assumption_id || null,
        participants: experimentForm.participants || null,
        success_criteria: experimentForm.success_criteria || null,
        result: experimentForm.result || null,
        evidence: experimentForm.evidence || null,
        conclusion: experimentForm.conclusion || null,
        next_action: experimentForm.next_action || null,
        status: experimentForm.status,
      });
      setExperimentForm(EMPTY_EXPERIMENT_FORM);
      setShowExperimentForm(false);
      await reloadDiscoverData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const createMetric = async()=>{
    if(!selectedOpp || !metricForm.metric.trim()) return;
    try{
      await apiPost(`/discovery/opportunities/${selectedOpp.id}/success-metrics`, {
        metric: metricForm.metric,
        metric_type: metricForm.metric_type,
        status: metricForm.status,
        baseline: metricForm.baseline || null,
        target: metricForm.target || null,
        data_source: metricForm.data_source || null,
        measurement_frequency: metricForm.measurement_frequency || null,
        responsible: metricForm.responsible || null,
      });
      setMetricForm(EMPTY_METRIC_FORM);
      setShowMetricForm(false);
      await reloadDiscoverData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const startEditJTBD = (item:DiscoveryItem)=>{
    setEditingJTBDId(item.id);
    setJtbdForm({
      description: item.description || "",
      job_type: (item as unknown as { job_type?:string }).job_type || "functional",
      priority: item.priority || 3,
      frequency: (item as unknown as { frequency?:string }).frequency || "",
      context: item.content || "",
      expected_result: (item as unknown as { expected_result?:string }).expected_result || "",
      impacted_area_id: String((item as unknown as { impacted_area_id?:number }).impacted_area_id || ""),
    });
  };

  const saveJTBD = async()=>{
    if(!editingJTBDId || !jtbdForm.description.trim()) return;
    try{
      await apiPatch(`/discovery/jtbd/${editingJTBDId}`, {
        description: jtbdForm.description,
        job_type: jtbdForm.job_type,
        priority: Number(jtbdForm.priority),
        frequency: jtbdForm.frequency || null,
        context: jtbdForm.context || null,
        expected_result: jtbdForm.expected_result || null,
        impacted_area_id: jtbdForm.impacted_area_id ? Number(jtbdForm.impacted_area_id) : null,
      });
      setEditingJTBDId(null);
      setJtbdForm(EMPTY_JTBD_FORM);
      await reloadDiscoverData();
    }catch{ setError(t("discovery.err_save")); }
  };

  const deleteJTBD = async(item:DiscoveryItem)=>{
    try{
      await apiDelete(`/discovery/jtbd/${item.id}`);
      await reloadDiscoverData();
      if(selectedOpp) await loadStageCounts(selectedOpp.id);
    }catch{ setError(t("discovery.err_save")); }
  };

  const saveResearch = async()=>{
    const targetResearchId = editingResearchId || viewingResearchId;
    if(!targetResearchId) return;
    try{
      await apiPatch(`/discovery/research/${targetResearchId}`, {
        research_type: researchForm.research_type,
        template_id: researchForm.template_id || null,
        participants: researchForm.participants || null,
        objective: researchForm.objective || null,
        findings: researchForm.findings || null,
        evidence: researchForm.evidence || null,
        summary: researchForm.summary || null,
        reliability: researchForm.reliability,
        session_status: researchForm.session_status,
      });
      setEditingResearchId(null);
      if (!viewingResearchId) {
        setResearchForm(EMPTY_RESEARCH_FORM);
        setShowResearchForm(false);
      }
      await reloadDiscoverData();
    }catch{ setError(t("discovery.err_save")); }
  };

  const deleteResearch = async(item:DiscoveryItem)=>{
    try{
      await apiDelete(`/discovery/research/${item.id}`);
      if (activeResearchId === item.id) setActiveResearchId(null);
      await reloadDiscoverData();
      if(selectedOpp) await loadStageCounts(selectedOpp.id);
    }catch{ setError(t("discovery.err_save")); }
  };

  const saveInsight = async()=>{
    const targetInsightId = editingInsightId || viewingInsightId;
    if(!targetInsightId || !insightForm.insight.trim()) return;
    try{
      await apiPatch(`/discovery/insights/${targetInsightId}`, {
        insight: insightForm.insight,
        research_id: insightForm.research_id || null,
        affected_audience: insightForm.affected_audience || null,
        impact: insightForm.impact,
        observed_frequency: insightForm.observed_frequency || null,
        confidence: insightForm.confidence,
        product_implication: insightForm.product_implication || null,
      });
      setEditingInsightId(null);
      if (!viewingInsightId) {
        setShowInsightForm(false);
        setInsightForm(EMPTY_INSIGHT_FORM);
      }
      await reloadDiscoverData();
    }catch{ setError(t("discovery.err_save")); }
  };

  const deleteInsight = async(item:DiscoveryItem)=>{
    try{
      await apiDelete(`/discovery/insights/${item.id}`);
      if(editingInsightId === item.id || viewingInsightId === item.id){
        setEditingInsightId(null);
        setViewingInsightId(null);
        setShowInsightForm(false);
        setInsightForm(EMPTY_INSIGHT_FORM);
      }
      await reloadDiscoverData();
      if(selectedOpp) await loadStageCounts(selectedOpp.id);
    }catch{ setError(t("discovery.err_save")); }
  };

  const saveSolution = async()=>{
    const targetSolutionId = editingSolutionId || viewingSolutionId;
    if(!targetSolutionId || !solutionForm.idea.trim()) return;
    try{
      await apiPatch(`/discovery/solution-ideas/${targetSolutionId}`, {
        idea: solutionForm.idea,
        description: solutionForm.description || null,
        related_problem: solutionForm.related_problem || null,
        expected_benefit: solutionForm.expected_benefit || null,
        estimated_complexity: solutionForm.estimated_complexity,
        dependencies: solutionForm.dependencies || null,
        status: solutionForm.status,
      });
      setEditingSolutionId(null);
      setSolutionForm(EMPTY_SOLUTION_FORM);
      await reloadDiscoverData();
    }catch{ setError(t("discovery.err_save")); }
  };

  const deleteSolution = async(item:DiscoveryItem)=>{
    try{
      await apiDelete(`/discovery/solution-ideas/${item.id}`);
      await reloadDiscoverData();
      if(selectedOpp) await loadStageCounts(selectedOpp.id);
    }catch{ setError(t("discovery.err_save")); }
  };

  const saveAssumption = async()=>{
    const targetAssumptionId = editingAssumptionId || viewingAssumptionId;
    if(!targetAssumptionId || !assumptionForm.hypothesis.trim()) return;
    try{
      await apiPatch(`/discovery/assumptions/${targetAssumptionId}`, {
        hypothesis: assumptionForm.hypothesis,
        assumption_type: assumptionForm.assumption_type,
        impact: assumptionForm.impact,
        uncertainty_level: assumptionForm.uncertainty_level,
        existing_evidence: assumptionForm.existing_evidence || null,
        validation_method: assumptionForm.validation_method || null,
        status: assumptionForm.status,
      });
      setEditingAssumptionId(null);
      await reloadDiscoverData();
    }catch{ setError(t("discovery.err_save")); }
  };

  const deleteAssumption = async(item:DiscoveryItem)=>{
    try{
      await apiDelete(`/discovery/assumptions/${item.id}`);
      await reloadDiscoverData();
      if(selectedOpp) await loadStageCounts(selectedOpp.id);
    }catch{ setError(t("discovery.err_save")); }
  };

  const saveExperiment = async()=>{
    const targetExperimentId = editingExperimentId || viewingExperimentId;
    if(!targetExperimentId) return;
    try{
      await apiPatch(`/discovery/experiments/${targetExperimentId}`, {
        method: experimentForm.method,
        assumption_id: experimentForm.assumption_id || null,
        participants: experimentForm.participants || null,
        success_criteria: experimentForm.success_criteria || null,
        result: experimentForm.result || null,
        evidence: experimentForm.evidence || null,
        conclusion: experimentForm.conclusion || null,
        next_action: experimentForm.next_action || null,
        status: experimentForm.status,
      });
      setEditingExperimentId(null);
      await reloadDiscoverData();
    }catch{ setError(t("discovery.err_save")); }
  };

  const deleteExperiment = async(item:DiscoveryItem)=>{
    try{
      await apiDelete(`/discovery/experiments/${item.id}`);
      await reloadDiscoverData();
      if(selectedOpp) await loadStageCounts(selectedOpp.id);
    }catch{ setError(t("discovery.err_save")); }
  };

  const startEditMetric = (item:DiscoveryItem)=>{
    setEditingMetricId(item.id);
    setViewingMetricId(item.id);
    setMetricForm({
      metric: item.metric || item.metric_name || "",
      metric_type: (item as unknown as { metric_type?:string }).metric_type || "adoption",
      status: item.status || "draft",
      baseline: (item as unknown as { baseline?:string }).baseline || "",
      target: (item as unknown as { target?:string }).target || "",
      data_source: (item as unknown as { data_source?:string }).data_source || "",
      measurement_frequency: (item as unknown as { measurement_frequency?:string }).measurement_frequency || "",
      responsible: (item as unknown as { responsible?:string }).responsible || "",
    });
  };

  const saveMetric = async()=>{
    const targetMetricId = editingMetricId || viewingMetricId;
    if(!targetMetricId || !metricForm.metric.trim()) return;
    try{
      await apiPatch(`/discovery/success-metrics/${targetMetricId}`, {
        metric: metricForm.metric,
        metric_type: metricForm.metric_type,
        status: metricForm.status,
        baseline: metricForm.baseline || null,
        target: metricForm.target || null,
        data_source: metricForm.data_source || null,
        measurement_frequency: metricForm.measurement_frequency || null,
        responsible: metricForm.responsible || null,
      });
      setEditingMetricId(null);
      setShowMetricForm(false);
      await reloadDiscoverData();
    }catch{ setError(t("discovery.err_save")); }
  };

  const deleteMetric = async(item:DiscoveryItem)=>{
    try{
      await apiDelete(`/discovery/success-metrics/${item.id}`);
      if(editingMetricId === item.id || viewingMetricId === item.id){
        setEditingMetricId(null);
        setViewingMetricId(null);
        setShowMetricForm(false);
        setMetricForm(EMPTY_METRIC_FORM);
      }
      await reloadDiscoverData();
      if(selectedOpp) await loadStageCounts(selectedOpp.id);
    }catch{ setError(t("discovery.err_save")); }
  };

  const updateDecision = async()=>{
    const targetDecisionId = editingDecisionId || viewingDecisionId;
    if(!targetDecisionId || !decisionForm.title.trim() || !selectedOpp) return;
    try{
      const normalizedLinks = (decisionForm.links || []).filter(link => link.entity_type && link.entity_id);
      const hasOpportunityLink = normalizedLinks.some(link => link.entity_type === "opportunity" && link.entity_id === selectedOpp.id);
      await apiPatch(`/decisions/${targetDecisionId}`, {
        ...decisionForm,
        tags: decisionForm.tags ? decisionForm.tags.split(",").map(s=>s.trim()).filter(Boolean) : [],
        decision_date: decisionForm.decision_date || null,
        effective_date: decisionForm.effective_date || decisionForm.decision_date || null,
        review_date: decisionForm.review_date || null,
        expiration_date: decisionForm.expiration_date || null,
        links: hasOpportunityLink
          ? normalizedLinks
          : [
              { entity_type:"opportunity", entity_id:selectedOpp.id, relationship_type:"origin", label:selectedOpp.title||"", is_primary:true },
              ...normalizedLinks.map((link, index)=>({ ...link, is_primary:index===0 ? !!link.is_primary && link.entity_type==="opportunity" : !!link.is_primary })),
            ],
      });
      setEditingDecisionId(null);
      setViewingDecisionId(null);
      setShowDecisionForm(false);
      setDecisionForm(EMPTY_DECISION);
      await reloadJourneyBusinessData();
    }catch{ setError(t("discovery.err_save")); }
  };

  const deleteDecision = async(item:DiscoveryItem)=>{
    try{
      await apiDelete(`/decisions/${item.id}`);
      if(editingDecisionId===item.id || viewingDecisionId===item.id){
        setEditingDecisionId(null);
        setViewingDecisionId(null);
        setShowDecisionForm(false);
        setDecisionForm(EMPTY_DECISION);
      }
      await reloadJourneyBusinessData();
      if(selectedOpp) await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const saveBusinessCase = async()=>{
    if(!selectedOpp || !businessCaseForm.title.trim()) return;
    try{
      await apiPut(`/discovery/opportunities/${selectedOpp.id}/business-case`, businessCaseForm);
      setSavedBusinessCaseSnapshot(JSON.stringify(businessCaseForm));
      await reloadJourneyBusinessData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const saveProjectCharter = async()=>{
    if(!selectedOpp || !projectCharterForm.project_name.trim()) return;
    try{
      const prefill = buildProjectCharterPrefill({
        selectedOpp,
        businessCase,
        problemStatement,
        decisions,
      });
      await apiPut(`/discovery/opportunities/${selectedOpp.id}/project-charter`, {
        ...prefill,
        ...projectCharterForm,
        business_case_id: projectCharterForm.business_case_id || null,
        roadmap_item_id: projectCharterForm.roadmap_item_id || null,
      });
      await reloadJourneyBusinessData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const forwardToRoadmap = async()=>{
    if(!selectedOpp) return;
    try{
      await apiPost(`/discovery/opportunities/${selectedOpp.id}/forward-to-roadmap`, {});
      await loadOpps();
      const refreshed = await apiGet<Opp>(`/opportunities/opportunities/${selectedOpp.id}`);
      setSelectedOpp(refreshed);
      setMainTab("journey");
      setViewStage("promotion_gate");
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const saveDecision = async()=>{
    if(!selectedOpp || !decisionForm.title.trim()) return;
    try{
      const normalizedLinks = (decisionForm.links || []).filter(link => link.entity_type && link.entity_id);
      const hasOpportunityLink = normalizedLinks.some(link => link.entity_type === "opportunity" && link.entity_id === selectedOpp.id);
      const businessCaseLink = businessCase?.id
        ? [{ entity_type:"business_case", entity_id:businessCase.id, relationship_type:"supports", label:businessCase.title || "", is_primary:!hasOpportunityLink }]
        : [];
      await apiPost(`/decisions`, {
        ...decisionForm,
        product_id: String(selectedOpp.product_id),
        tags: decisionForm.tags ? decisionForm.tags.split(",").map(s=>s.trim()).filter(Boolean) : [],
        decision_date: decisionForm.decision_date || null,
        effective_date: decisionForm.effective_date || decisionForm.decision_date || null,
        review_date: decisionForm.review_date || null,
        expiration_date: decisionForm.expiration_date || null,
        links: [
          ...(hasOpportunityLink
            ? normalizedLinks
            : [
                { entity_type:"opportunity", entity_id:selectedOpp.id, relationship_type:"origin", label:selectedOpp.title||"", is_primary:true },
                ...normalizedLinks,
              ]),
          ...businessCaseLink.filter(link => !normalizedLinks.some(existing => existing.entity_type === link.entity_type && existing.entity_id === link.entity_id)),
        ],
      });
      setViewingDecisionId(null);
      setEditingDecisionId(null);
      setShowDecisionForm(false);
      setDecisionForm(EMPTY_DECISION);
      await reloadJourneyBusinessData();
      await loadStageCounts(selectedOpp.id);
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const focusedResearchId = editingResearchId || viewingResearchId;
  const activeResearchItem = focusedResearchId
    ? researchItems.find(item=>item.id===focusedResearchId) ?? null
    : null;
  const activeResearchIndex = focusedResearchId ? researchItems.findIndex(item=>item.id===focusedResearchId) : -1;
  const researchPreviewActiveId = viewingResearchId || editingResearchId;
  const researchPageSize = 3;
  const researchTotalPages = Math.max(1, Math.ceil(researchItems.length / researchPageSize));
  const safeResearchPageIndex = Math.min(researchNavIndex, Math.max(0, researchTotalPages - 1));
  const researchWindowStart = safeResearchPageIndex * researchPageSize;
  const showResearchNavigation = researchItems.length > researchPageSize;
  const researchPaginationLabel = researchItems.length
    ? `${(activeResearchIndex >= 0 ? activeResearchIndex : researchWindowStart) + 1}/${researchItems.length}`
    : undefined;
  const hasResearchPrev = researchItems.length > researchPageSize && safeResearchPageIndex > 0;
  const hasResearchNext = researchItems.length > researchPageSize && safeResearchPageIndex < researchTotalPages - 1;
  const loadedResearchForm = activeResearchItem ? {
    research_type: (activeResearchItem as unknown as { research_type?:string }).research_type || "interview",
    template_id: (activeResearchItem as unknown as { template_id?:string }).template_id || "",
    participants: (activeResearchItem as unknown as { participants?:string }).participants || "",
    objective: (activeResearchItem as unknown as { objective?:string }).objective || "",
    findings: (activeResearchItem as unknown as { findings?:string }).findings || activeResearchItem.description || "",
    evidence: (activeResearchItem as unknown as { evidence?:string }).evidence || "",
    summary: activeResearchItem.summary || "",
    reliability: (activeResearchItem as unknown as { reliability?:string }).reliability || "medium",
    session_status: (activeResearchItem as unknown as { session_status?:string }).session_status || activeResearchItem.status || "planned",
  } : EMPTY_RESEARCH_FORM;
  const researchDirty = !!viewingResearchId && JSON.stringify(researchForm) !== JSON.stringify(loadedResearchForm);
  const researchTemplatesForType = researchTemplates.filter(template=>template.research_type === researchForm.research_type);
  const beforeAnswers = researchAnswers.filter(answer=>normalizeTemplateSection(answer.section) === "before");
  const duringAnswers = researchAnswers.filter(answer=>normalizeTemplateSection(answer.section) === "during");
  const afterAnswers = researchAnswers.filter(answer=>normalizeTemplateSection(answer.section) === "after");
  const focusedInsightId = editingInsightId || viewingInsightId;
  const activeInsightItem = focusedInsightId
    ? insightItems.find(item=>item.id===focusedInsightId) ?? null
    : null;
  const insightActiveId = viewingInsightId || editingInsightId;
  const activeInsightIndex = insightActiveId ? insightItems.findIndex(item=>item.id===insightActiveId) : -1;
  const insightPageSize = 3;
  const insightTotalPages = Math.max(1, Math.ceil(insightItems.length / insightPageSize));
  const safeInsightPageIndex = Math.min(insightNavIndex, Math.max(0, insightTotalPages - 1));
  const insightWindowStart = safeInsightPageIndex * insightPageSize;
  const showInsightNavigation = insightItems.length > insightPageSize;
  const insightPaginationLabel = insightItems.length
    ? `${(activeInsightIndex >= 0 ? activeInsightIndex : insightWindowStart) + 1}/${insightItems.length}`
    : undefined;
  const hasInsightPrev = insightActiveId && activeInsightIndex >= 0 ? activeInsightIndex > 0 : insightItems.length > insightPageSize && safeInsightPageIndex > 0;
  const hasInsightNext = insightActiveId && activeInsightIndex >= 0 ? activeInsightIndex < insightItems.length - 1 : insightItems.length > insightPageSize && safeInsightPageIndex < insightTotalPages - 1;
  const loadedInsightForm = activeInsightItem ? {
    insight: activeInsightItem.insight || activeInsightItem.title || "",
    research_id: (activeInsightItem as unknown as { research_id?:string|null }).research_id || "",
    affected_audience: (activeInsightItem as unknown as { affected_audience?:string }).affected_audience || "",
    impact: (activeInsightItem as unknown as { impact?:string }).impact || "medium",
    observed_frequency: (activeInsightItem as unknown as { observed_frequency?:string }).observed_frequency || "",
    confidence: (activeInsightItem as unknown as { confidence?:string }).confidence || "medium",
    product_implication: (activeInsightItem as unknown as { product_implication?:string }).product_implication || activeInsightItem.description || "",
  } : EMPTY_INSIGHT_FORM;
  const insightDirty = !!viewingInsightId && JSON.stringify(insightForm) !== JSON.stringify(loadedInsightForm);
  const insightItemsForActiveResearch = researchPreviewActiveId
    ? insightItems.filter(item => (item as unknown as { research_id?:string|null }).research_id === researchPreviewActiveId)
    : insightItems;
  const visibleInsightItems = insightActiveId
    ? insightItemsForActiveResearch.filter(item => item.id === insightActiveId)
    : insightItemsForActiveResearch.slice(insightWindowStart, insightWindowStart + insightPageSize);
  const researchItemsForDisplay = researchItems.map((item, index) => ({
    ...item,
    title: item.summary || `RESEARCH ${index + 1}`,
    status: undefined,
    description: String((item as unknown as { session_status?:string }).session_status || item.status || "planned").replace(/_/g, " ").toUpperCase(),
  }));
  const researchItemsForActiveInsight = insightActiveId
    ? researchItemsForDisplay.filter(item => item.id === ((activeInsightItem as unknown as { research_id?:string|null } | null)?.research_id || ""))
    : researchItemsForDisplay;
  const visibleResearchItems = researchPreviewActiveId
    ? researchItemsForActiveInsight.filter(item => item.id === researchPreviewActiveId)
    : researchItemsForActiveInsight.slice(researchWindowStart, researchWindowStart + researchPageSize);
  const assumptionActiveId = viewingAssumptionId || editingAssumptionId;
  const activeAssumptionItem = assumptionActiveId
    ? assumptionItems.find(item => item.id === assumptionActiveId) ?? null
    : null;
  const activeAssumptionIndex = assumptionActiveId ? assumptionItems.findIndex(item => item.id === assumptionActiveId) : -1;
  const assumptionPageSize = 3;
  const assumptionTotalPages = Math.max(1, Math.ceil(assumptionItems.length / assumptionPageSize));
  const safeAssumptionPageIndex = Math.min(assumptionNavIndex, Math.max(0, assumptionTotalPages - 1));
  const assumptionWindowStart = safeAssumptionPageIndex * assumptionPageSize;
  const showAssumptionNavigation = assumptionItems.length > assumptionPageSize;
  const assumptionPaginationLabel = assumptionItems.length
    ? `${(activeAssumptionIndex >= 0 ? activeAssumptionIndex : assumptionWindowStart) + 1}/${assumptionItems.length}`
    : undefined;
  const hasAssumptionPrev = assumptionItems.length > assumptionPageSize && safeAssumptionPageIndex > 0;
  const hasAssumptionNext = assumptionItems.length > assumptionPageSize && safeAssumptionPageIndex < assumptionTotalPages - 1;
  const visibleAssumptionItems = assumptionActiveId
    ? assumptionItems.filter(item => item.id === assumptionActiveId)
    : assumptionItems.slice(assumptionWindowStart, assumptionWindowStart + assumptionPageSize);
  const filteredExperimentItems = assumptionActiveId
    ? experimentItems.filter(item => ((item as unknown as { assumption_id?:string|null }).assumption_id || "") === assumptionActiveId)
    : experimentItems;
  const experimentActiveId = viewingExperimentId || editingExperimentId;
  const activeExperimentItem = experimentActiveId
    ? filteredExperimentItems.find(item => item.id === experimentActiveId) ?? null
    : null;
  const activeExperimentIndex = experimentActiveId ? filteredExperimentItems.findIndex(item => item.id === experimentActiveId) : -1;
  const experimentPageSize = 3;
  const experimentTotalPages = Math.max(1, Math.ceil(filteredExperimentItems.length / experimentPageSize));
  const safeExperimentPageIndex = Math.min(experimentNavIndex, Math.max(0, experimentTotalPages - 1));
  const experimentWindowStart = safeExperimentPageIndex * experimentPageSize;
  const showExperimentNavigation = filteredExperimentItems.length > experimentPageSize;
  const experimentPaginationLabel = filteredExperimentItems.length
    ? `${(activeExperimentIndex >= 0 ? activeExperimentIndex : experimentWindowStart) + 1}/${filteredExperimentItems.length}`
    : undefined;
  const hasExperimentPrev = filteredExperimentItems.length > experimentPageSize && safeExperimentPageIndex > 0;
  const hasExperimentNext = filteredExperimentItems.length > experimentPageSize && safeExperimentPageIndex < experimentTotalPages - 1;
  const visibleExperimentItems = experimentActiveId
    ? filteredExperimentItems.filter(item => item.id === experimentActiveId)
    : filteredExperimentItems.slice(experimentWindowStart, experimentWindowStart + experimentPageSize);
  const loadedAssumptionForm = activeAssumptionItem ? {
    hypothesis: activeAssumptionItem.hypothesis || activeAssumptionItem.title || "",
    assumption_type: (activeAssumptionItem as unknown as { assumption_type?:string }).assumption_type || "business",
    impact: (activeAssumptionItem as unknown as { impact?:string }).impact || "medium",
    uncertainty_level: (activeAssumptionItem as unknown as { uncertainty_level?:string }).uncertainty_level || "high",
    existing_evidence: (activeAssumptionItem as unknown as { existing_evidence?:string }).existing_evidence || "",
    validation_method: (activeAssumptionItem as unknown as { validation_method?:string }).validation_method || "",
    status: activeAssumptionItem.status || "unvalidated",
  } : EMPTY_ASSUMPTION_FORM;
  const assumptionDirty = !!viewingAssumptionId && JSON.stringify(assumptionForm) !== JSON.stringify(loadedAssumptionForm);
  const loadedExperimentForm = activeExperimentItem ? {
    method: (activeExperimentItem as unknown as { method?:string }).method || "interview",
    assumption_id: (activeExperimentItem as unknown as { assumption_id?:string }).assumption_id || "",
    participants: (activeExperimentItem as unknown as { participants?:string }).participants || "",
    success_criteria: (activeExperimentItem as unknown as { success_criteria?:string }).success_criteria || "",
    result: (activeExperimentItem as unknown as { result?:string }).result || "",
    evidence: (activeExperimentItem as unknown as { evidence?:string }).evidence || "",
    conclusion: (activeExperimentItem as unknown as { conclusion?:string }).conclusion || "",
    next_action: (activeExperimentItem as unknown as { next_action?:string }).next_action || "",
    status: activeExperimentItem.status || "planned",
  } : EMPTY_EXPERIMENT_FORM;
  const experimentDirty = !!viewingExperimentId && JSON.stringify(experimentForm) !== JSON.stringify(loadedExperimentForm);
  const solutionActiveId = editingSolutionId || viewingSolutionId;
  const activeSolutionItem = solutionActiveId
    ? solutionItems.find(item => item.id === solutionActiveId) ?? null
    : null;
  const activeSolutionIndex = solutionActiveId ? solutionItems.findIndex(item => item.id === solutionActiveId) : -1;
  const safeSolutionNavIndex = solutionItems.length ? Math.min(solutionNavIndex, solutionItems.length - 1) : 0;
  const solutionPaginationLabel = solutionItems.length ? `${safeSolutionNavIndex + 1}/${solutionItems.length}` : undefined;
  const hasSolutionPrev = solutionActiveId && activeSolutionIndex >= 0 ? activeSolutionIndex > 0 : safeSolutionNavIndex > 0;
  const hasSolutionNext = solutionActiveId && activeSolutionIndex >= 0 ? activeSolutionIndex < solutionItems.length - 1 : solutionItems.length > 0 && safeSolutionNavIndex < solutionItems.length - 1;
  const loadedSolutionForm = activeSolutionItem ? {
    idea: activeSolutionItem.idea || activeSolutionItem.title || "",
    description: activeSolutionItem.description || "",
    related_problem: (activeSolutionItem as unknown as { related_problem?:string }).related_problem || "",
    expected_benefit: (activeSolutionItem as unknown as { expected_benefit?:string }).expected_benefit || "",
    estimated_complexity: (activeSolutionItem as unknown as { estimated_complexity?:string }).estimated_complexity || "medium",
    dependencies: (activeSolutionItem as unknown as { dependencies?:string }).dependencies || "",
    status: activeSolutionItem.status || "idea",
  } : EMPTY_SOLUTION_FORM;
  useEffect(() => {
    if (viewingSolutionId || editingSolutionId) {
      setSolutionForm(loadedSolutionForm);
    }
  }, [viewingSolutionId, editingSolutionId, activeSolutionItem?.id, activeSolutionItem?.status]);
  const solutionDirty = !!viewingSolutionId && JSON.stringify(solutionForm) !== JSON.stringify(loadedSolutionForm);
  const activeSolutionLinkedRisks = activeSolutionItem?.linked_risks ?? [];
  const metricActiveId = viewingMetricId || editingMetricId;
  const activeMetricItem = metricActiveId
    ? metricItems.find(item => item.id === metricActiveId) ?? null
    : null;
  const activeMetricIndex = metricActiveId ? metricItems.findIndex(item => item.id === metricActiveId) : -1;
  const metricPageSize = 3;
  const metricTotalPages = Math.max(1, Math.ceil(metricItems.length / metricPageSize));
  const safeMetricPageIndex = Math.min(metricNavIndex, Math.max(0, metricTotalPages - 1));
  const metricWindowStart = safeMetricPageIndex * metricPageSize;
  const showMetricNavigation = metricItems.length > metricPageSize;
  const metricPaginationLabel = metricItems.length
    ? `${(activeMetricIndex >= 0 ? activeMetricIndex : metricWindowStart) + 1}/${metricItems.length}`
    : undefined;
  const hasMetricPrev = metricActiveId && activeMetricIndex >= 0 ? activeMetricIndex > 0 : metricItems.length > metricPageSize && safeMetricPageIndex > 0;
  const hasMetricNext = metricActiveId && activeMetricIndex >= 0 ? activeMetricIndex < metricItems.length - 1 : metricItems.length > metricPageSize && safeMetricPageIndex < metricTotalPages - 1;
  const visibleMetricItems = metricActiveId
    ? metricItems.filter(item => item.id === metricActiveId)
    : metricItems.slice(metricWindowStart, metricWindowStart + metricPageSize);
  const loadedMetricForm = activeMetricItem ? {
    metric: activeMetricItem.metric || activeMetricItem.metric_name || "",
    metric_type: (activeMetricItem as unknown as { metric_type?:string }).metric_type || "adoption",
    status: activeMetricItem.status || "draft",
    baseline: (activeMetricItem as unknown as { baseline?:string }).baseline || "",
    target: (activeMetricItem as unknown as { target?:string }).target || "",
    data_source: (activeMetricItem as unknown as { data_source?:string }).data_source || "",
    measurement_frequency: (activeMetricItem as unknown as { measurement_frequency?:string }).measurement_frequency || "",
    responsible: (activeMetricItem as unknown as { responsible?:string }).responsible || "",
  } : EMPTY_METRIC_FORM;
  const metricDirty = !!viewingMetricId && JSON.stringify(metricForm) !== JSON.stringify(loadedMetricForm);
  const businessCaseDirty = JSON.stringify(businessCaseForm) !== savedBusinessCaseSnapshot;

  const isStageReady = (stage:"discover"|"evaluate"|"decide") => {
    if (phaseSkips[stage]) return true;
    return tabHasContent[stage as ViewStage] === "complete";
  };
  const promotionGateStageReadiness = {
    discover: isStageReady("discover"),
    evaluate: isStageReady("evaluate"),
    decide: isStageReady("decide"),
  };
  const promotionGateIsBlocked = !promotionGateStageReadiness.discover || !promotionGateStageReadiness.evaluate || !promotionGateStageReadiness.decide;
  const charterHasRequiredFields =
    !!projectCharterForm.project_name.trim()
    && !!projectCharterForm.business_objective.trim()
    && !!projectCharterForm.scope_in.trim()
    && !!projectCharterForm.success_criteria.trim();
  const canPromote = !promotionGateIsBlocked && !!projectCharter && charterHasRequiredFields;

  const exportBusinessCasePdf = useCallback(async ()=>{
    if (!businessCaseForm.title.trim()) return;
    setExportingBusinessCasePdf(true);
    try {
      const printableSections = [
        { title: t("discovery.business_case_tab_overview", { defaultValue:"OVERVIEW" }), fields: [
          [t("discovery.business_case_field_executive_summary"), businessCaseForm.executive_summary],
          [t("discovery.business_case_field_problem_statement"), businessCaseForm.problem_statement],
          [t("discovery.business_case_field_current_scenario"), businessCaseForm.current_scenario],
          [t("discovery.business_case_field_proposed_solution"), businessCaseForm.proposed_solution],
        ]},
        { title: t("discovery.business_case_tab_value", { defaultValue:"VALUE" }), fields: [
          [t("discovery.business_case_field_expected_benefits"), businessCaseForm.expected_benefits],
          [t("discovery.business_case_field_strategic_alignment"), businessCaseForm.strategic_alignment],
          [t("discovery.business_case_field_financial_impact"), businessCaseForm.financial_impact],
          [t("discovery.business_case_field_success_metrics"), businessCaseForm.success_metrics],
          [t("discovery.business_case_field_baseline"), businessCaseForm.baseline],
          [t("discovery.business_case_field_target_outcome"), businessCaseForm.target_outcome],
          [t("discovery.business_case_field_consequence_of_inaction"), businessCaseForm.consequence_of_inaction],
          [t("discovery.business_case_field_cost_of_delay"), businessCaseForm.cost_of_delay],
        ]},
        { title: t("discovery.business_case_tab_delivery", { defaultValue:"DELIVERY" }), fields: [
          [t("discovery.business_case_field_estimated_cost"), businessCaseForm.estimated_cost],
          [t("discovery.business_case_field_estimated_effort"), businessCaseForm.estimated_effort],
          [t("discovery.business_case_field_dependencies_summary"), businessCaseForm.dependencies_summary],
          [t("discovery.business_case_field_critical_dependencies"), businessCaseForm.critical_dependencies],
          [t("discovery.business_case_field_dependency_readiness"), businessCaseForm.dependency_readiness],
          [t("discovery.business_case_field_implementation_horizon"), businessCaseForm.implementation_horizon],
          [t("discovery.business_case_field_time_to_value"), businessCaseForm.time_to_value],
        ]},
        { title: t("discovery.business_case_tab_risk_governance", { defaultValue:"RISK & GOVERNANCE" }), fields: [
          [t("discovery.business_case_field_risks_summary"), businessCaseForm.risks_summary],
          [t("discovery.business_case_field_risk_mitigation_plan"), businessCaseForm.risk_mitigation_plan],
          [t("discovery.business_case_field_contingency_plan"), businessCaseForm.contingency_plan],
          [t("discovery.business_case_field_assumptions"), businessCaseForm.assumptions],
          [t("discovery.business_case_field_constraints"), businessCaseForm.constraints],
          [t("discovery.business_case_field_key_stakeholders"), businessCaseForm.key_stakeholders],
          [t("discovery.business_case_field_owner_name"), businessCaseForm.owner_name],
          [t("discovery.business_case_field_sponsor_name"), businessCaseForm.sponsor_name],
        ]},
        { title: t("discovery.business_case_tab_decision", { defaultValue:"DECISION" }), fields: [
          [t("discovery.business_case_field_go_no_go_recommendation"), businessCaseForm.go_no_go_recommendation],
          [t("discovery.business_case_field_recommended_option"), businessCaseForm.recommended_option],
          [t("discovery.business_case_field_alternatives_considered"), businessCaseForm.alternatives_considered],
          [t("discovery.business_case_field_why_this_option"), businessCaseForm.why_this_option],
          [t("discovery.business_case_field_decision_rationale"), businessCaseForm.decision_rationale],
          [t("discovery.business_case_field_evidence_strength"), businessCaseForm.evidence_strength],
          [t("discovery.business_case_field_confidence_level"), businessCaseForm.confidence_level],
        ]},
      ];

      const htmlEscapeMap: Record<string,string> = {
        "\u0026": "\u0026amp;",
        "\u003c": "\u0026lt;",
        "\u003e": "\u0026gt;",
        "\u0022": "\u0026quot;",
      };
      const escapeHtml = (value:string) =>
        value.replace(/[\u0026\u003c\u003e\u0022]/g, ch => htmlEscapeMap[ch] ?? ch);

      const bodyHtml = printableSections
        .map(section => {
          const rows = section.fields
            .filter(([, value]) => (value || "").trim())
            .map(([label, value]) => `
              <div style="margin-bottom:12px;">
                <div style="font-size:11px;color:#0f4c81;font-weight:700;margin-bottom:4px;">${escapeHtml(label)}</div>
                <div style="font-size:12px;color:#1f2937;line-height:1.6;white-space:pre-wrap;">${escapeHtml(value || "")}</div>
              </div>
            `)
            .join("");

          if (!rows) return "";

          return `
            <section style="margin-bottom:24px;">
              <h2 style="font-size:16px;color:#0b2540;border-bottom:1px solid #cbd5e1;padding-bottom:6px;margin-bottom:14px;">
                ${escapeHtml(section.title)}
              </h2>
              ${rows}
            </section>
          `;
        })
        .join("");

      const popup = window.open("", "_blank", "width=1024,height=768");
      if (!popup) throw new Error("Popup blocked");

      popup.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8" />
            <title>${escapeHtml(businessCaseForm.title)}</title>
          </head>
          <body style="font-family: Arial, sans-serif; padding: 32px; color: #111827;">
            <header style="margin-bottom: 24px;">
              <div style="font-size:12px;color:#0f4c81;letter-spacing:1px;margin-bottom:8px;">${escapeHtml(t("discovery.business_case_pdf_title", { defaultValue:"Business Case" }))}</div>
              <h1 style="font-size:28px;margin:0 0 8px;color:#0b2540;">${escapeHtml(businessCaseForm.title)}</h1>
              <div style="font-size:11px;color:#6b7280;">${escapeHtml(t("discovery.business_case_pdf_exported_at", { defaultValue:"Exported at" }))}: ${escapeHtml(new Date().toLocaleString())}</div>
            </header>
            ${bodyHtml || `<div style="font-size:12px;color:#6b7280;">—</div>`}
          </body>
        </html>
      `);
      popup.document.close();
      popup.focus();
      popup.print();
    } finally {
      setExportingBusinessCasePdf(false);
    }
  }, [businessCaseForm, t]);

  const getBusinessCaseTabDirty = useCallback((tab:"overview"|"value"|"delivery"|"risk_governance"|"decision")=>{
    try{
      const saved = JSON.parse(savedBusinessCaseSnapshot) as typeof EMPTY_BUSINESS_CASE;
      const currentMap = {
        overview: [businessCaseForm.executive_summary, businessCaseForm.problem_statement, businessCaseForm.current_scenario, businessCaseForm.proposed_solution],
        value: [businessCaseForm.expected_benefits, businessCaseForm.strategic_alignment, businessCaseForm.financial_impact, businessCaseForm.success_metrics, businessCaseForm.baseline, businessCaseForm.target_outcome, businessCaseForm.consequence_of_inaction, businessCaseForm.cost_of_delay],
        delivery: [businessCaseForm.estimated_cost, businessCaseForm.estimated_effort, businessCaseForm.implementation_horizon, businessCaseForm.time_to_value, businessCaseForm.dependencies_summary, businessCaseForm.critical_dependencies, businessCaseForm.dependency_readiness],
        risk_governance: [businessCaseForm.risks_summary, businessCaseForm.risk_mitigation_plan, businessCaseForm.contingency_plan, businessCaseForm.assumptions, businessCaseForm.constraints, businessCaseForm.key_stakeholders, businessCaseForm.owner_name, businessCaseForm.sponsor_name],
        decision: [businessCaseForm.go_no_go_recommendation, businessCaseForm.recommended_option, businessCaseForm.alternatives_considered, businessCaseForm.why_this_option, businessCaseForm.decision_rationale, businessCaseForm.evidence_strength, businessCaseForm.confidence_level],
      };
      const savedMap = {
        overview: [saved.executive_summary, saved.problem_statement, saved.current_scenario, saved.proposed_solution],
        value: [saved.expected_benefits, saved.strategic_alignment, saved.financial_impact, saved.success_metrics, saved.baseline, saved.target_outcome, saved.consequence_of_inaction, saved.cost_of_delay],
        delivery: [saved.estimated_cost, saved.estimated_effort, saved.implementation_horizon, saved.time_to_value, saved.dependencies_summary, saved.critical_dependencies, saved.dependency_readiness],
        risk_governance: [saved.risks_summary, saved.risk_mitigation_plan, saved.contingency_plan, saved.assumptions, saved.constraints, saved.key_stakeholders, saved.owner_name, saved.sponsor_name],
        decision: [saved.go_no_go_recommendation, saved.recommended_option, saved.alternatives_considered, saved.why_this_option, saved.decision_rationale, saved.evidence_strength, saved.confidence_level],
      };
      return JSON.stringify(currentMap[tab]) !== JSON.stringify(savedMap[tab]);
    }catch{
      return false;
    }
  },[businessCaseForm, savedBusinessCaseSnapshot]);

  const researchInfoText = t("discovery.learn_research_info_body");
  const businessCaseInfoText = t("discovery.business_case_info_body", { defaultValue:"Business Case\n\nObjetivo\nConsolidar o racional da oportunidade com evidências, benefícios esperados, custos, riscos e viabilidade para apoiar uma decisão de investimento.\n\nPara que serve\nUse Business Case para estruturar a justificativa executiva da oportunidade e facilitar a avaliação antes da decisão formal.\n\nQuando preencher\nPreencha esta seção quando a oportunidade já tiver evidências suficientes de discovery e precisar ser analisada sob a ótica de valor, esforço, riscos e recomendação.\n\nComo preencher\n1. Resuma o contexto e o problema.\n2. Descreva o cenário atual e a solução proposta.\n3. Registre benefícios esperados, alinhamento estratégico e impacto financeiro.\n4. Documente custos, esforço, riscos, dependências, premissas e restrições.\n5. Finalize com uma recomendação go / no-go para apoiar a tomada de decisão." });
  const metricInfoText = t("discovery.validate_metrics_info_body");
  const understandProblemObservedInfoText = t("discovery.understand_problem_observed_info_body");
  const understandProblemWhoInfoText = t("discovery.understand_problem_who_info_body");
  const understandProblemImpactInfoText = t("discovery.understand_problem_impact_info_body");
  const understandProblemEvidenceInfoText = t("discovery.understand_problem_evidence_info_body");
  const understandProblemConsequenceInfoText = t("discovery.understand_problem_consequence_info_body");
  const insightInfoText = t("discovery.learn_insight_info_body");
  const assumptionInfoText = t("discovery.experiment_assumption_info_body", { defaultValue:"Assumptions\n\nObjective\nMake explicit the hypotheses that still need validation before the opportunity can advance with confidence.\n\nWhat this section is for\nUse Assumptions to register beliefs about problem, value, feasibility or behavior that are not yet proven.\n\nWhen to fill it\nFill this section whenever the team identifies uncertainty that can influence prioritization, solution direction or investment decision.\n\nHow to fill it\n1. Write one hypothesis per item.\n2. Classify the assumption by type.\n3. Indicate impact and uncertainty to help prioritize validation.\n4. Register existing evidence and the intended validation method.\n5. Update the status as the assumption evolves." });
  const experimentInfoText = t("discovery.experiment_experiment_info_body", { defaultValue:"Experiments\n\nObjective\nPlan tests that reduce uncertainty quickly, cheaply and with enough evidence to support decisions.\n\nWhat this section is for\nUse Experiments to define how a hypothesis will be tested, what success looks like and what should happen next.\n\nWhen to fill it\nFill this section after identifying a relevant assumption and before investing in a larger solution commitment.\n\nHow to fill it\n1. Define the experiment method.\n2. Describe participants and success criteria.\n3. Record result, evidence and conclusion after execution.\n4. Register the next action based on what was learned.\n5. Keep the experiment connected to the assumption being tested whenever applicable." });
  const solutionInfoText = t("discovery.explore_solution_info_body");
  const vpcInfoText = t("discovery.explore_vpc_info_body");

  const loadSolutionRiskOptions = useCallback(async ()=>{
    if(!selectedOpp || !productId || !solutionActiveId){
      setSolutionRiskOptions([]);
      return;
    }
    setSolutionRiskOptionsLoading(true);
    try{
      const result = await apiGet<{ items: LinkedRiskItem[] } | LinkedRiskItem[]>(`/risks?page=1&size=200&product_id=${productId}`);
      const rows = Array.isArray(result) ? result : (result.items ?? []);
      const linkedIds = new Set(activeSolutionLinkedRisks.map(r => r.id));
      setSolutionRiskOptions(rows.filter(r => !linkedIds.has(r.id)));
    }catch{
      setSolutionRiskOptions([]);
    }finally{
      setSolutionRiskOptionsLoading(false);
    }
  },[productId, selectedOpp, solutionActiveId]);

  useEffect(()=>{
    if(!solutionActiveId) return;
    void loadSolutionRiskOptions();
  },[solutionActiveId, loadSolutionRiskOptions]);

  const linkRiskToSolution = async (riskId:string)=>{
    if(!solutionActiveId) return;
    setSolutionRiskLinking(true);
    try{
      const linkedRisks = await apiPost<LinkedRiskItem[]>(`/discovery/solution-ideas/${solutionActiveId}/risks`, { risk_id:riskId });
      setSolutionItems(current =>
        current.map(item =>
          item.id === solutionActiveId
            ? { ...item, linked_risks: linkedRisks }
            : item
        )
      );
      setSelectedRiskToLink("");
      await loadSolutionRiskOptions();
    }catch{
      setError(t("discovery.err_save"));
    }finally{
      setSolutionRiskLinking(false);
    }
  };

  const unlinkRiskFromSolution = async (riskId:string)=>{
    if(!solutionActiveId) return;
    try{
      await apiDelete(`/discovery/solution-ideas/${solutionActiveId}/risks/${riskId}`);
      setSolutionItems(current =>
        current.map(item =>
          item.id === solutionActiveId
            ? { ...item, linked_risks: (item.linked_risks ?? []).filter(risk => risk.id !== riskId) }
            : item
        )
      );
      await loadSolutionRiskOptions();
    }catch{
      setError(t("discovery.err_save"));
    }
  };

  const renderStageContent = () => {
    if (!selectedOpp) return null;

    if (viewStage === "discover") {
      const experimentationStatus = getExperimentationStatus(assumptionItems, experimentItems);
      const understandStatus = getDiscoverSectionStatus("understand", { problemStatement, jtbdItems, researchItems, insightItems, solutionItems, vpcCanvases, metricItems, experimentationStatus, phaseSkips });
      const learnStatus = getDiscoverSectionStatus("learn", { problemStatement, jtbdItems, researchItems, insightItems, solutionItems, vpcCanvases, metricItems, experimentationStatus, phaseSkips });
      const exploreStatus = getDiscoverSectionStatus("explore", { problemStatement, jtbdItems, researchItems, insightItems, solutionItems, vpcCanvases, metricItems, experimentationStatus, phaseSkips });
      const experimentationCardStatus = getDiscoverSectionStatus("experiment", { problemStatement, jtbdItems, researchItems, insightItems, solutionItems, vpcCanvases, metricItems, experimentationStatus, phaseSkips });
      const validateStatus = getDiscoverSectionStatus("validate", { problemStatement, jtbdItems, researchItems, insightItems, solutionItems, vpcCanvases, metricItems, experimentationStatus, phaseSkips });
      const completedDiscoverBlocks = [
        understandStatus === "complete",
        learnStatus === "complete",
        exploreStatus === "complete",
        experimentationCardStatus === "complete",
      ].filter(Boolean).length;
      const discoverSkip = phaseSkips.discover ?? null;
      const activeDiscoverSectionSkip = getDiscoverSectionSkip(phaseSkips, activeDiscoverSection);

      return (
        <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
            {discoverSkip && (
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, padding:"10px 14px", borderRadius:3, background:"rgba(255,153,0,0.06)", border:"1px solid rgba(255,153,0,0.3)", borderLeft:"3px solid rgba(255,153,0,0.7)" }}>
                <div style={{ display:"flex", alignItems:"flex-start", gap:10 }}>
                  <span style={{ fontSize:14, color:"rgba(255,153,0,0.8)", flexShrink:0 }}>⊘</span>
                  <div>
                    <div style={{ fontSize:10, color:"#ff9900", letterSpacing:1, marginBottom:2 }}>{t("discovery.phase_skipped_banner_title")}</div>
                    <div style={{ fontSize:10, color:"#7899b0", lineHeight:1.5 }}>
                      {t("discovery.group_discover", { defaultValue:"DISCOVER" })} marked as not required. All internal sections inherit this status.
                    </div>
                    {discoverSkip.reason && (
                      <div style={{ fontSize:10, color:"#7899b0", lineHeight:1.5, marginTop:4 }}>{discoverSkip.reason}</div>
                    )}
                  </div>
                </div>
                <button
                  className="btn-icon"
                  style={{ fontSize:8, padding:"3px 8px", whiteSpace:"nowrap", color:"#ff9900", borderColor:"rgba(255,153,0,0.4)" }}
                  onClick={()=>{ setSkipModal({ phase:"discover", mode:"revert" }); setSkipReason(""); }}
                >
                  {t("discovery.phase_skip_btn_revert")}
                </button>
              </div>
            )}

            <div style={{ display:"grid", gridTemplateColumns:"repeat(5, minmax(0,1fr))", gap:10 }}>
            <MiniSummaryCard
              title={t("discovery.group_understand")}
              value={understandStatus === "complete" ? t("discovery.understand_status_complete", { defaultValue:"COMPLETE" }) : understandStatus === "partial" ? t("discovery.understand_status_in_progress") : t("discovery.understand_status_empty")}
              subtitle={`${(problemStatement?.affected_areas ?? []).length} affected areas · ${jtbdItems.length} JTBD`}
              active={activeDiscoverSection==="understand"}
              clickable
              onClick={()=>setActiveDiscoverSection("understand")}
            />
            <MiniSummaryCard title={t("discovery.group_learn")} value={learnStatus === "complete" ? t("discovery.understand_status_complete", { defaultValue:"COMPLETE" }) : learnStatus === "partial" ? t("discovery.understand_status_in_progress") : t("discovery.understand_status_empty")} subtitle={`${researchItems.length} research · ${insightItems.length} insights`} active={activeDiscoverSection==="learn"} clickable onClick={()=>setActiveDiscoverSection("learn")} />
            <MiniSummaryCard title={t("discovery.group_explore")} value={exploreStatus === "complete" ? t("discovery.understand_status_complete", { defaultValue:"COMPLETE" }) : exploreStatus === "partial" ? t("discovery.understand_status_in_progress") : t("discovery.understand_status_empty")} subtitle={`${solutionItems.length} solution ideas · ${vpcCanvases.length} VPC`} active={activeDiscoverSection==="explore"} clickable onClick={()=>setActiveDiscoverSection("explore")} />
            <MiniSummaryCard title={t("discovery.group_experiment")} value={experimentationCardStatus === "complete" ? t("discovery.understand_status_complete", { defaultValue:"COMPLETE" }) : experimentationCardStatus === "partial" ? t("discovery.understand_status_in_progress") : t("discovery.understand_status_empty")} subtitle={`${assumptionItems.length} assumptions · ${experimentItems.length} experiments`} active={activeDiscoverSection==="experiment"} clickable onClick={()=>setActiveDiscoverSection("experiment")} />
            <MiniSummaryCard title={t("discovery.group_validate")} value={validateStatus === "complete" ? t("discovery.understand_status_complete", { defaultValue:"COMPLETE" }) : validateStatus === "partial" ? t("discovery.understand_status_in_progress") : t("discovery.understand_status_empty")} subtitle={`${metricItems.length} metrics`} active={activeDiscoverSection==="validate"} clickable onClick={()=>setActiveDiscoverSection("validate")} />
          </div>

          {!discoverSkip && activeDiscoverSectionSkip && (
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, padding:"10px 14px", borderRadius:3, background:"rgba(255,153,0,0.06)", border:"1px solid rgba(255,153,0,0.3)", borderLeft:"3px solid rgba(255,153,0,0.7)" }}>
              <div style={{ display:"flex", alignItems:"flex-start", gap:10 }}>
                <span style={{ fontSize:14, color:"rgba(255,153,0,0.8)", flexShrink:0 }}>⊘</span>
                <div>
                  <div style={{ fontSize:10, color:"#ff9900", letterSpacing:1, marginBottom:2 }}>{t("discovery.phase_skipped_banner_title")}</div>
                  {activeDiscoverSectionSkip.reason && (
                    <div style={{ fontSize:10, color:"#7899b0", lineHeight:1.5 }}>{activeDiscoverSectionSkip.reason}</div>
                  )}
                </div>
              </div>
              <button
                className="btn-icon"
                style={{ fontSize:8, padding:"3px 8px", whiteSpace:"nowrap", color:"#ff9900", borderColor:"rgba(255,153,0,0.4)" }}
                onClick={()=>{ setSkipModal({ phase:activeDiscoverSection, mode:"revert" }); setSkipReason(""); }}
              >
                {t("discovery.phase_skip_btn_revert")}
              </button>
            </div>
          )}

          <div style={{ display:"flex", justifyContent:"flex-end", gap:8 }}>
            {!discoverSkip && !activeDiscoverSectionSkip && (
              <button
                onClick={()=>{ setSkipModal({ phase:activeDiscoverSection, mode:"skip" }); setSkipReason(""); }}
                title="Mark this discover section as not required for this opportunity"
                style={{ background:"transparent", border:"1px solid rgba(120,153,176,0.4)", color:"#7899b0", fontFamily:"var(--font-mono,monospace)", fontSize:9, letterSpacing:1, padding:"4px 12px", cursor:"pointer", borderRadius:2, display:"flex", alignItems:"center", gap:5 }}
              >
                {t("discovery.phase_skip_btn_not_required")} · {t(`discovery.group_${activeDiscoverSection}`, { defaultValue:activeDiscoverSection.toUpperCase() })}
              </button>
            )}
          </div>

          <div style={{ maxHeight:"calc(100vh - 280px)", overflowY:"auto", paddingRight:8, opacity:discoverSkip ? 0.65 : 1, pointerEvents:discoverSkip ? "none" : "auto" }}>
            {activeDiscoverSection==="understand" && (
              <StageSection title={t("discovery.group_understand")} subtitle={t("discovery.group_understand_subtitle")}>
                <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
                  <div style={{ border:"1px solid rgba(0,212,255,0.10)", background:"rgba(0,212,255,0.015)", padding:14, borderRadius:3 }}>
                    <div style={{ fontSize:10, color:"#00d4ff", letterSpacing:1, marginBottom:10 }}>{t("discovery.problem_title")}</div>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:12, marginTop:12 }}>
                      <TextAreaField label={t("discovery.problem_observed")} info={understandProblemObservedInfoText} value={problemForm.observed_problem} onChange={v=>setProblemForm(p=>({ ...p, observed_problem:v }))} />
                      <TextAreaField label={t("discovery.problem_who")} info={understandProblemWhoInfoText} value={problemForm.who_is_affected} onChange={v=>setProblemForm(p=>({ ...p, who_is_affected:v }))} />
                      <TextAreaField label={t("discovery.problem_impact")} info={understandProblemImpactInfoText} value={problemForm.current_impact} onChange={v=>setProblemForm(p=>({ ...p, current_impact:v }))} />
                      <TextAreaField label={t("discovery.problem_evidence")} info={understandProblemEvidenceInfoText} value={problemForm.available_evidence} onChange={v=>setProblemForm(p=>({ ...p, available_evidence:v }))} />
                      <TextAreaField label={t("discovery.problem_consequence")} info={understandProblemConsequenceInfoText} value={problemForm.consequence_of_inaction} onChange={v=>setProblemForm(p=>({ ...p, consequence_of_inaction:v }))} />
                    </div>
                    <div style={{ display:"flex", justifyContent:"flex-end", alignItems:"center", gap:12, marginTop:12, flexWrap:"wrap" }}>
                      <button className="btn-save" onClick={saveProblemStatement} disabled={!canSaveProblemStatement}>{t("discovery.problem_btn_save")}</button>
                    </div>
                  </div>

                  <AffectedAreasCard
                    problem={problemStatement}
                    form={affectedAreaForm}
                    hasPersistedProblemStatement={hasPersistedProblemStatement}
                    bizAreas={bizAreas}
                    isEditing={!!editingAffectedAreaId}
                    onStartAdd={()=>{
                      setEditingAffectedAreaId(null);
                      setAffectedAreaForm(EMPTY_AFFECTED_AREA_FORM);
                    }}
                    onSelectArea={startEditAffectedArea}
                    onDeleteArea={deleteAffectedArea}
                    onChangeForm={(next)=>setAffectedAreaForm(p=>({ ...p, ...next }))}
                    onSave={saveAffectedArea}
                  />

                  <JTBDCard
                    items={jtbdItems}
                    form={jtbdForm}
                    editingId={editingJTBDId}
                    onChangeForm={(next)=>setJtbdForm(p=>({ ...p, ...next }))}
                    onSave={editingJTBDId ? saveJTBD : createJTBD}
                    onDelete={deleteJTBD}
                    onSelectItem={startEditJTBD}
                    onStartAdd={()=>{ setEditingJTBDId(null); setJtbdForm(EMPTY_JTBD_FORM); }}
                  />

                  <LinkedModuleCard
                    title={t("modules_section.modules.process_mapping.title")}
                    description={t("discovery.discover_process_mapping_hint")}
                    countLabel={t("discovery.understand_linked_module_usage")}
                    countValue={t("discovery.understand_linked_module_optional_support")}
                    actionLabel={t("discovery.understand_open_process_mapping")}
                    onClick={()=>navigate("/modules/process-mapping")}
                  />
                </div>
              </StageSection>
            )}

            {activeDiscoverSection==="learn" && (
              <StageSection title={t("discovery.group_learn")} subtitle={t("discovery.group_learn_subtitle")}>
                <div style={{ maxHeight:"calc(100vh - 360px)", overflowY:"auto", paddingRight:6 }}>

                  {/* ── RESEARCH ───────────────────────────────────────── */}
                  <div style={{ marginBottom:0 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>{t("discovery.tab_research")}</div>
                        <button
                          type="button"
                          onClick={()=>setShowResearchInfo(v=>!v)}
                          title={t("discovery.learn_research_info_title")}
                          style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}
                        >i</button>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                        {!researchPreviewActiveId && showResearchNavigation && (
                          <ItemNavigator
                            currentIndex={safeResearchPageIndex}
                            total={researchTotalPages}
                            canPrev={hasResearchPrev}
                            canNext={hasResearchNext}
                            prevLabel={t("backlog.btn_prev")}
                            nextLabel={t("backlog.btn_next")}
                            onPrev={()=>{
                              if (!hasResearchPrev) return;
                              setResearchNavIndex(index => Math.max(0, index - 1));
                            }}
                            onNext={()=>{
                              if (!hasResearchNext) return;
                              setResearchNavIndex(index => Math.min(researchTotalPages - 1, index + 1));
                            }}
                          />
                        )}
                        {(editingResearchId || viewingResearchId || showResearchForm) && (
                          <button
                            className="btn-icon"
                            style={{ fontSize:8, padding:"3px 8px" }}
                            onClick={()=>{
                              setEditingResearchId(null);
                              setViewingResearchId(null);
                              setShowResearchForm(false);
                              setShowSessionQuestionForm(false);
                              setResearchForm(EMPTY_RESEARCH_FORM);
                            }}
                          >
                            {t("discovery.btn_close")}
                          </button>
                        )}
                        {!viewingResearchId && !editingResearchId && (
                          <button
                            className="btn-icon"
                            style={{ fontSize:8, padding:"3px 8px" }}
                            onClick={()=>{
                              setEditingResearchId(null);
                              setViewingResearchId(null);
                              setShowSessionQuestionForm(false);
                              setResearchForm(EMPTY_RESEARCH_FORM);
                              setShowResearchForm(v=>!v);
                            }}
                          >
                            {t("discovery.understand_btn_add")}
                          </button>
                        )}
                      </div>
                    </div>
                    {showResearchInfo && (
                      <div style={{ marginBottom:12, padding:"10px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)", borderRadius:3 }}>
                        <pre style={{ fontSize:10, color:"#7899b0", lineHeight:1.6, whiteSpace:"pre-wrap", margin:0, fontFamily:"inherit" }}>{researchInfoText}</pre>
                        <div style={{ marginTop:8, textAlign:"right" }}>
                          <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>setShowResearchInfo(false)}>{t("discovery.btn_close")}</button>
                        </div>
                      </div>
                    )}

                    <DataList
                      items={visibleResearchItems}
                      emptyMessage={insightActiveId ? "No research mapped to the active insight." : t("discovery.learn_research_empty")}
                      onView={(item)=>{
                        if (editingResearchId === item.id) return;
                        const nextViewingId = viewingResearchId === item.id ? null : item.id;
                        setViewingResearchId(nextViewingId);
                        setEditingResearchId(null);
                        setShowResearchForm(false);
                        setShowSessionQuestionForm(false);
                        setActiveResearchId(nextViewingId ? item.id : null);
                        if (nextViewingId) {
                          setResearchForm({
                            research_type: (item as unknown as { research_type?:string }).research_type || "interview",
                            template_id: (item as unknown as { template_id?:string }).template_id || "",
                            participants: (item as unknown as { participants?:string }).participants || "",
                            objective: (item as unknown as { objective?:string }).objective || "",
                            findings: (item as unknown as { findings?:string }).findings || item.description || "",
                            evidence: (item as unknown as { evidence?:string }).evidence || "",
                            summary: item.summary || "",
                            reliability: (item as unknown as { reliability?:string }).reliability || "medium",
                            session_status: (item as unknown as { session_status?:string }).session_status || item.status || "planned",
                          });
                        } else {
                          setResearchForm(EMPTY_RESEARCH_FORM);
                        }
                      }}
                      onDelete={deleteResearch}
                      activeItemId={researchPreviewActiveId}
                      activeLabel={editingResearchId
                        ? t("discovery.research_active_item_label", { defaultValue:"ACTIVE RESEARCH" })
                        : t("discovery.research_viewing_item_label", { defaultValue:"VIEWING RESEARCH" })
                      }
                      paginationLabel={researchPaginationLabel}
                      showOnlyActiveItem={false}
                    />
                    {(showResearchForm || editingResearchId || (researchItems.length === 0 && !viewingResearchId) || (viewingResearchId && activeResearchItem)) && (
                    <>
                    <div style={{ marginTop:12 }}>
                      {/* Row 1: Type + Template */}
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:0 }}>
                        <Fld lbl={t("discovery.learn_research_type_label")} info={t("discovery.research_help_type")}>
                          <select className="mod-select" disabled={!editingResearchId && !!viewingResearchId} value={researchForm.research_type} onChange={e=>setResearchForm(p=>({ ...p, research_type:e.target.value, template_id:"" }))}>
                            <option value="interview">{t("discovery.learn_research_type_interview")}</option>
                            <option value="survey">{t("discovery.learn_research_type_survey")}</option>
                            <option value="observation">{t("discovery.learn_research_type_observation")}</option>
                            <option value="data_analysis">{t("discovery.learn_research_type_data_analysis")}</option>
                            <option value="desk_research">{t("discovery.learn_research_type_desk_research")}</option>
                            <option value="workshop">{t("discovery.learn_research_type_workshop")}</option>
                          </select>
                        </Fld>
                        <Fld lbl={t("discovery.research_template_label","RESEARCH TEMPLATE")}>
                          <select className="mod-select" disabled={!editingResearchId && !!viewingResearchId} value={researchForm.template_id} onChange={e=>setResearchForm(p=>({ ...p, template_id:e.target.value }))}>
                            <option value="">{t("discovery.research_template_none","NO TEMPLATE")}</option>
                            {researchTemplatesForType.map(template=>(
                              <option key={template.id} value={template.id}>{template.name}</option>
                            ))}
                          </select>
                        </Fld>
                      </div>
                      {/* Row 2: Reliability + Session Status */}
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                        <Fld lbl={t("discovery.learn_reliability_label")} info={t("discovery.research_help_reliability")}>
                          <select className="mod-select" disabled={!editingResearchId && !!viewingResearchId} value={researchForm.reliability} onChange={e=>setResearchForm(p=>({ ...p, reliability:e.target.value }))}>
                            <option value="low">{t("discovery.learn_reliability_low")}</option>
                            <option value="medium">{t("discovery.learn_reliability_medium")}</option>
                            <option value="high">{t("discovery.learn_reliability_high")}</option>
                          </select>
                        </Fld>
                        <Fld lbl={t("discovery.learn_session_status_label")} info={t("discovery.research_help_session_status")}>
                          <select className="mod-select" value={researchForm.session_status} onChange={e=>setResearchForm(p=>({ ...p, session_status:e.target.value }))}>
                            <option value="planned">{t("discovery.learn_session_status_planned")}</option>
                            <option value="in_progress">{t("discovery.learn_session_status_in_progress")}</option>
                            <option value="completed">{t("discovery.learn_session_status_completed")}</option>
                            <option value="cancelled">{t("discovery.learn_session_status_cancelled")}</option>
                          </select>
                        </Fld>
                      </div>
                      {/* Row 3: Participants */}
                      <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:10 }}>
                        <StakeholdersMultiSelect
                          label={t("discovery.learn_participants_label")}
                          info={t("discovery.research_help_participants")}
                          stakeholders={oppStakeholders}
                          value={researchForm.participants}
                          onChange={v=>setResearchForm(p=>({ ...p, participants:v }))}
                        />
                      </div>
                      {/* Row 3: Objective + Findings */}
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                        <TextAreaField label={t("discovery.learn_objective_label")} info={t("discovery.research_help_objective")} value={researchForm.objective} onChange={v=>setResearchForm(p=>({ ...p, objective:v }))} minHeight={56} />
                        <TextAreaField label={t("discovery.learn_findings_label")} info={t("discovery.research_help_findings")} value={researchForm.findings} onChange={v=>setResearchForm(p=>({ ...p, findings:v }))} minHeight={56} />
                      </div>
                      {/* Row 4: Evidence + Summary */}
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                        <TextAreaField label={t("discovery.learn_evidence_label")} info={t("discovery.research_help_evidence")} value={researchForm.evidence} onChange={v=>setResearchForm(p=>({ ...p, evidence:v }))} minHeight={56} />
                        <TextAreaField label={t("discovery.learn_summary_label")} info={t("discovery.research_help_summary")} value={researchForm.summary} onChange={v=>setResearchForm(p=>({ ...p, summary:v }))} minHeight={56} />
                      </div>
                    </div>
                    <div style={{ display:"flex", justifyContent:"flex-end", marginTop:8, marginBottom:0 }}>
                      <button
                        className="btn-save"
                        onClick={viewingResearchId && !editingResearchId ? saveResearch : (editingResearchId ? saveResearch : createResearch)}
                        disabled={viewingResearchId && !editingResearchId ? !researchDirty : false}
                      >
                        {viewingResearchId && !editingResearchId
                          ? t("discovery.btn_save")
                          : (editingResearchId ? t("discovery.learn_update_research") : t("discovery.learn_add_research"))}
                      </button>
                    </div>
                    </>
                    )}

                    {focusedResearchId && activeResearchItem && (
                      <div style={{ marginTop:16, paddingTop:16, borderTop:"1px solid rgba(0,212,255,0.12)", display:"flex", flexDirection:"column", gap:12 }}>
                        <div style={{ padding:"10px 12px", border:"1px solid rgba(0,212,255,0.18)", background:"rgba(0,212,255,0.04)", borderLeft:"3px solid rgba(0,212,255,0.55)", borderRadius:3 }}>
                          <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:1.4, marginBottom:4 }}>
                            {editingResearchId
                              ? t("discovery.research_active_context_label", { defaultValue:"YOU ARE EDITING THIS RESEARCH" })
                              : t("discovery.research_viewing_context_label", { defaultValue:"YOU ARE VIEWING THIS RESEARCH" })
                            }
                          </div>
                          <div style={{ fontSize:11, color:"#c8dce8" }}>
                            {(activeResearchItem.title || activeResearchItem.name || t("discovery.research_session_fallback_title"))}
                          </div>
                        </div>
                        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, flexWrap:"wrap" }}>
                          <div>
                            <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>
                              {editingResearchId
                                ? t("discovery.research_conduct_btn", { defaultValue:"CONDUCT RESEARCH" })
                                : t("discovery.research_view_btn", { defaultValue:"VIEW RESEARCH" })
                              }
                            </div>
                            <div style={{ fontSize:11, color:"#7899b0", marginTop:4 }}>
                              {(activeResearchItem.title || activeResearchItem.name || t("discovery.research_session_fallback_title"))} · {String((activeResearchItem as unknown as { session_status?:string }).session_status || activeResearchItem.status || "planned").toUpperCase()}
                            </div>
                          </div>
                          <div style={{ fontSize:10, color:"#7899b0" }}>
                            {t("discovery.research_guided_questions_count", { count: beforeAnswers.length + duringAnswers.length + afterAnswers.length })}
                          </div>
                        </div>

                        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, flexWrap:"wrap" }}>
                          <div style={{ fontSize:10, color:"#7899b0" }}>
                            {t("discovery.research_session_question_hint")}
                          </div>
                          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                            <button
                              type="button"
                              className="btn-icon"
                              style={{ fontSize:8, padding:"3px 8px" }}
                              onClick={()=>setShowSessionQuestionForm(v=>!v)}
                            >
                              {showSessionQuestionForm ? t("discovery.btn_close") : t("discovery.research_add_session_question")}
                            </button>
                          </div>
                        </div>

                        {editingResearchId && showSessionQuestionForm && (
                          <div style={{ border:"1px solid rgba(0,212,255,0.12)", background:"rgba(0,212,255,0.015)", borderRadius:3, padding:12 }}>
                            <div style={{ display:"grid", gridTemplateColumns:"1.5fr 0.7fr 0.5fr", gap:10 }}>
                              <TextAreaField label={t("discovery.research_question_label")} value={sessionQuestionForm.question} onChange={v=>setSessionQuestionForm(p=>({ ...p, question:v }))} minHeight={56} />
                              <Fld lbl={t("discovery.research_section_label")}>
                                <select className="mod-select" value={sessionQuestionForm.section} onChange={e=>setSessionQuestionForm(p=>({ ...p, section:e.target.value }))}>
                                  <option value="before">{t("discovery.research_section_before")}</option>
                                  <option value="during">{t("discovery.research_section_during")}</option>
                                  <option value="after">{t("discovery.research_section_after")}</option>
                                </select>
                              </Fld>
                              <Fld lbl={t("discovery.research_order_label")}>
                                <input className="mod-input" value={sessionQuestionForm.sort_order} onChange={e=>setSessionQuestionForm(p=>({ ...p, sort_order:e.target.value }))} />
                              </Fld>
                            </div>
                            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                              <TextAreaField label={t("discovery.research_hint_label")} value={sessionQuestionForm.hint} onChange={v=>setSessionQuestionForm(p=>({ ...p, hint:v }))} minHeight={44} />
                              <div style={{ display:"flex", flexDirection:"column", gap:10, justifyContent:"center" }}>
                                <label style={{ display:"flex", alignItems:"center", gap:8, fontSize:10, color:"#c8dce8" }}>
                                  <input type="checkbox" checked={sessionQuestionForm.save_to_template} onChange={e=>setSessionQuestionForm(p=>({ ...p, save_to_template:e.target.checked }))} />
                                  {t("discovery.research_save_to_template")}
                                </label>
                                <label style={{ display:"flex", alignItems:"center", gap:8, fontSize:10, color:"#c8dce8" }}>
                                  <input type="checkbox" checked={sessionQuestionForm.is_required} onChange={e=>setSessionQuestionForm(p=>({ ...p, is_required:e.target.checked }))} />
                                  {t("discovery.research_mark_as_required")}
                                </label>
                              </div>
                            </div>
                            <div style={{ display:"flex", justifyContent:"flex-end", marginTop:8 }}>
                              <button className="btn-save" onClick={createSessionQuestion}>{t("discovery.research_add_question")}</button>
                            </div>
                          </div>
                        )}

                        <ResearchAnswersPanel
                          title={t("discovery.research_section_before_session", { defaultValue:"BEFORE SESSION" })}
                          answers={beforeAnswers}
                          loading={researchAnswersLoading}
                          onChangeAnswer={(answerId, value)=>updateResearchAnswer(answerId, { answer:value, status:value.trim() ? "answered" : "pending" })}
                          onChangeStatus={(answerId, value)=>updateResearchAnswer(answerId, { status:value })}
                          onDelete={deleteResearchAnswer}
                        />
                        <ResearchAnswersPanel
                          title={t("discovery.research_section_during_session", { defaultValue:"DURING SESSION" })}
                          answers={duringAnswers}
                          loading={researchAnswersLoading}
                          onChangeAnswer={(answerId, value)=>updateResearchAnswer(answerId, { answer:value, status:value.trim() ? "answered" : "pending" })}
                          onChangeStatus={(answerId, value)=>updateResearchAnswer(answerId, { status:value })}
                          onDelete={deleteResearchAnswer}
                        />
                        <ResearchAnswersPanel
                          title={t("discovery.research_section_after_session", { defaultValue:"AFTER SESSION" })}
                          answers={afterAnswers}
                          loading={researchAnswersLoading}
                          onChangeAnswer={(answerId, value)=>updateResearchAnswer(answerId, { answer:value, status:value.trim() ? "answered" : "pending" })}
                          onChangeStatus={(answerId, value)=>updateResearchAnswer(answerId, { status:value })}
                          onDelete={deleteResearchAnswer}
                        />
                      </div>
                    )}
                  </div>

                  {/* ── DIVIDER ─────────────────────────────────────────── */}
                  <div style={{ borderTop:"1px solid rgba(0,212,255,0.12)", margin:"20px 0" }} />

                  {/* ── INSIGHTS ───────────────────────────────────────── */}
                  <div>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>{t("discovery.tab_insights")}</div>
                        <button
                          type="button"
                          onClick={()=>setShowInsightInfo(v=>!v)}
                          title={t("discovery.learn_insight_info_title")}
                          style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}
                        >i</button>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                        {!insightActiveId && showInsightNavigation && (
                          <ItemNavigator
                            currentIndex={safeInsightPageIndex}
                            total={insightTotalPages}
                            canPrev={hasInsightPrev}
                            canNext={hasInsightNext}
                            prevLabel={t("backlog.btn_prev")}
                            nextLabel={t("backlog.btn_next")}
                            onPrev={()=>{
                              if (!hasInsightPrev) return;
                              setInsightNavIndex(index => Math.max(0, index - 1));
                            }}
                            onNext={()=>{
                              if (!hasInsightNext) return;
                              setInsightNavIndex(index => Math.min(insightTotalPages - 1, index + 1));
                            }}
                          />
                        )}
                        {(editingInsightId || viewingInsightId || showInsightForm) && (
                          <button
                            className="btn-icon"
                            style={{ fontSize:8, padding:"3px 8px" }}
                            onClick={()=>{
                              setEditingInsightId(null);
                              setViewingInsightId(null);
                              setShowInsightForm(false);
                              setInsightForm(EMPTY_INSIGHT_FORM);
                            }}
                          >
                            {t("discovery.btn_close")}
                          </button>
                        )}
                        {!insightActiveId && (
                          <button
                            className="btn-icon"
                            style={{ fontSize:8, padding:"3px 8px" }}
                            onClick={()=>{
                              setEditingInsightId(null);
                              setInsightForm(EMPTY_INSIGHT_FORM);
                              setShowInsightForm(v=>!v);
                            }}
                          >
                            {t("discovery.understand_btn_add")}
                          </button>
                        )}
                      </div>
                    </div>
                    {showInsightInfo && (
                      <div style={{ marginBottom:12, padding:"10px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)", borderRadius:3 }}>
                        <pre style={{ fontSize:10, color:"#7899b0", lineHeight:1.6, whiteSpace:"pre-wrap", margin:0, fontFamily:"inherit" }}>{insightInfoText}</pre>
                        <div style={{ marginTop:8, textAlign:"right" }}>
                          <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>setShowInsightInfo(false)}>{t("discovery.btn_close")}</button>
                        </div>
                      </div>
                    )}

                    <DataList
                      items={visibleInsightItems}
                      emptyMessage={researchPreviewActiveId ? "No insights mapped to the active research." : t("discovery.learn_insights_empty")}
                      onView={(item)=>{
                        if (editingInsightId === item.id) return;
                        const nextViewingId = viewingInsightId === item.id ? null : item.id;
                        setViewingInsightId(nextViewingId);
                        setEditingInsightId(null);
                        setShowInsightForm(false);
                        if (nextViewingId) {
                          setInsightForm({
                            insight: item.insight || item.title || "",
                            research_id: (item as unknown as { research_id?:string|null }).research_id || "",
                            affected_audience: (item as unknown as { affected_audience?:string }).affected_audience || "",
                            impact: (item as unknown as { impact?:string }).impact || "medium",
                            observed_frequency: (item as unknown as { observed_frequency?:string }).observed_frequency || "",
                            confidence: (item as unknown as { confidence?:string }).confidence || "medium",
                            product_implication: (item as unknown as { product_implication?:string }).product_implication || item.description || "",
                          });
                        } else {
                          setInsightForm(EMPTY_INSIGHT_FORM);
                        }
                      }}
                      onDelete={deleteInsight}
                      activeItemId={insightActiveId}
                      activeLabel={editingInsightId
                        ? t("discovery.insight_active_item_label", { defaultValue:"ACTIVE INSIGHT" })
                        : t("discovery.insight_viewing_item_label", { defaultValue:"VIEWING INSIGHT" })
                      }
                      paginationLabel={insightPaginationLabel}
                      showOnlyActiveItem={false}
                    />
                    {(showInsightForm || editingInsightId || (insightItems.length === 0 && !viewingInsightId) || (viewingInsightId && activeInsightItem)) && (
                      <>
                        <div style={{ marginTop:12 }}>
                          <TextAreaField label={t("discovery.learn_insight_label")} info={t("discovery.insight_help_insight")} value={insightForm.insight} onChange={v=>setInsightForm(p=>({ ...p, insight:v }))} minHeight={80} />
                          <Fld lbl={t("discovery.learn_linked_research_label")} info={t("discovery.insight_help_research")}>
                            <select className="mod-select" value={insightForm.research_id} onChange={e=>setInsightForm(p=>({ ...p, research_id:e.target.value }))}>
                              <option value="">{t("discovery.learn_linked_research_none")}</option>
                              {researchItemsForDisplay.map((researchItem, index)=>(
                                <option key={researchItem.id} value={researchItem.id}>
                                  {(researchItem.title || researchItem.name || researchItem.summary || `${t("discovery.tab_research")} ${index + 1}`).toString().slice(0, 80)}
                                </option>
                              ))}
                            </select>
                          </Fld>
                          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
                            <Fld lbl={t("discovery.learn_impact_label")} info={t("discovery.insight_help_impact")}>
                              <select className="mod-select" value={insightForm.impact} onChange={e=>setInsightForm(p=>({ ...p, impact:e.target.value }))}>
                                <option value="low">{t("discovery.learn_impact_low")}</option>
                                <option value="medium">{t("discovery.learn_impact_medium")}</option>
                                <option value="high">{t("discovery.learn_impact_high")}</option>
                              </select>
                            </Fld>
                            <Fld lbl={t("discovery.learn_confidence_label")} info={t("discovery.insight_help_confidence")}>
                              <select className="mod-select" value={insightForm.confidence} onChange={e=>setInsightForm(p=>({ ...p, confidence:e.target.value }))}>
                                <option value="low">{t("discovery.learn_confidence_low")}</option>
                                <option value="medium">{t("discovery.learn_confidence_medium")}</option>
                                <option value="high">{t("discovery.learn_confidence_high")}</option>
                              </select>
                            </Fld>
                            <Fld lbl={t("discovery.learn_observed_frequency_label")} info={t("discovery.insight_help_frequency")}>
                              <select className="mod-select" value={insightForm.observed_frequency} onChange={e=>setInsightForm(p=>({ ...p, observed_frequency:e.target.value }))}>
                                <option value="">—</option>
                                <option value="daily">{t("discovery.understand_frequency_daily")}</option>
                                <option value="weekly">{t("discovery.understand_frequency_weekly")}</option>
                                <option value="monthly">{t("discovery.understand_frequency_monthly")}</option>
                                <option value="occasionally">{t("discovery.understand_frequency_occasionally")}</option>
                                <option value="rarely">{t("discovery.understand_frequency_rarely")}</option>
                              </select>
                            </Fld>
                          </div>
                          <TextAreaField label={t("discovery.learn_affected_audience_label")} info={t("discovery.insight_help_audience")} value={insightForm.affected_audience} onChange={v=>setInsightForm(p=>({ ...p, affected_audience:v }))} minHeight={44} />
                          <TextAreaField label={t("discovery.learn_product_implication_label")} info={t("discovery.insight_help_implication")} value={insightForm.product_implication} onChange={v=>setInsightForm(p=>({ ...p, product_implication:v }))} minHeight={56} />
                        </div>
                        <div style={{ display:"flex", justifyContent:"flex-end", marginTop:8 }}>
                          <button
                            className="btn-save"
                            onClick={viewingInsightId && !editingInsightId ? saveInsight : (editingInsightId ? saveInsight : createInsight)}
                            disabled={viewingInsightId && !editingInsightId ? !insightDirty : false}
                          >
                            {viewingInsightId && !editingInsightId
                              ? t("discovery.btn_save")
                              : (editingInsightId ? t("discovery.learn_update_insight") : t("discovery.learn_add_insight"))}
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                </div>
              </StageSection>
            )}

            {activeDiscoverSection==="explore" && (
              <StageSection title={t("discovery.group_explore")} subtitle={t("discovery.group_explore_subtitle")}>
                <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                  <div>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>{t("discovery.solutions_eyebrow")}</div>
                        <button
                          type="button"
                          onClick={()=>setShowSolutionInfo(v=>!v)}
                          title={t("discovery.explore_solution_info_title", { defaultValue:"Solution ideas info" })}
                          style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}
                        >i</button>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                        {solutionItems.length > 1 && (
                          <ItemNavigator
                            currentIndex={solutionActiveId && activeSolutionIndex >= 0 ? activeSolutionIndex : safeSolutionNavIndex}
                            total={solutionItems.length}
                            canPrev={hasSolutionPrev}
                            canNext={hasSolutionNext}
                            prevLabel={t("backlog.btn_prev")}
                            nextLabel={t("backlog.btn_next")}
                            onPrev={()=>{
                              if (solutionActiveId && activeSolutionIndex > 0) {
                                const target = solutionItems[activeSolutionIndex - 1];
                                if (!target) return;
                                setViewingSolutionId(target.id);
                                setEditingSolutionId(null);
                                setSolutionNavIndex(activeSolutionIndex - 1);
                                setSolutionForm({
                                  idea: target.idea || target.title || "",
                                  description: target.description || "",
                                  related_problem: (target as unknown as { related_problem?:string }).related_problem || "",
                                  expected_benefit: (target as unknown as { expected_benefit?:string }).expected_benefit || "",
                                  estimated_complexity: (target as unknown as { estimated_complexity?:string }).estimated_complexity || "medium",
                                  dependencies: (target as unknown as { dependencies?:string }).dependencies || "",
                                  status: target.status || "idea",
                                });
                                return;
                              }
                              if (!hasSolutionPrev) return;
                              setSolutionNavIndex(index => Math.max(0, index - 1));
                            }}
                            onNext={()=>{
                              if (solutionActiveId && activeSolutionIndex >= 0 && activeSolutionIndex < solutionItems.length - 1) {
                                const target = solutionItems[activeSolutionIndex + 1];
                                if (!target) return;
                                setViewingSolutionId(target.id);
                                setEditingSolutionId(null);
                                setSolutionNavIndex(activeSolutionIndex + 1);
                                setSolutionForm({
                                  idea: target.idea || target.title || "",
                                  description: target.description || "",
                                  related_problem: (target as unknown as { related_problem?:string }).related_problem || "",
                                  expected_benefit: (target as unknown as { expected_benefit?:string }).expected_benefit || "",
                                  estimated_complexity: (target as unknown as { estimated_complexity?:string }).estimated_complexity || "medium",
                                  dependencies: (target as unknown as { dependencies?:string }).dependencies || "",
                                  status: target.status || "idea",
                                });
                                return;
                              }
                              if (!hasSolutionNext) return;
                              setSolutionNavIndex(index => Math.min(solutionItems.length - 1, index + 1));
                            }}
                          />
                        )}
                        {(editingSolutionId || viewingSolutionId || showSolutionForm) && (
                          <button
                            className="btn-icon"
                            style={{ fontSize:8, padding:"3px 8px" }}
                            onClick={()=>{
                              setEditingSolutionId(null);
                              setViewingSolutionId(null);
                              setShowSolutionForm(false);
                              setSolutionForm(EMPTY_SOLUTION_FORM);
                            }}
                          >
                            {t("discovery.btn_close")}
                          </button>
                        )}
                        {!viewingSolutionId && !editingSolutionId && !showSolutionForm && (
                          <button
                            className="btn-icon"
                            style={{ fontSize:8, padding:"3px 8px" }}
                            onClick={()=>{
                              setEditingSolutionId(null);
                              setViewingSolutionId(null);
                              setSolutionForm(EMPTY_SOLUTION_FORM);
                              setShowSolutionForm(true);
                            }}
                          >
                            {t("discovery.understand_btn_add")}
                          </button>
                        )}
                      </div>
                    </div>

                    {showSolutionInfo && (
                      <div style={{ marginBottom:12, padding:"10px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)", borderRadius:3 }}>
                        <pre style={{ fontSize:10, color:"#7899b0", lineHeight:1.6, whiteSpace:"pre-wrap", margin:0, fontFamily:"inherit" }}>{solutionInfoText}</pre>
                        <div style={{ marginTop:8, textAlign:"right" }}>
                          <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>setShowSolutionInfo(false)}>{t("discovery.btn_close")}</button>
                        </div>
                      </div>
                    )}

                    <DataList
                      items={solutionItems.map(item => ({ ...item, status: undefined }))}
                      emptyMessage={t("discovery.solutions_empty")}
                      onView={(item)=>{
                        if (editingSolutionId === item.id) return;
                        const nextViewingId = viewingSolutionId === item.id ? null : item.id;
                        setViewingSolutionId(nextViewingId);
                        setEditingSolutionId(null);
                        setShowSolutionForm(false);
                        if (nextViewingId) {
                          setSolutionForm({
                            idea: item.idea || item.title || "",
                            description: item.description || "",
                            related_problem: (item as unknown as { related_problem?:string }).related_problem || "",
                            expected_benefit: (item as unknown as { expected_benefit?:string }).expected_benefit || "",
                            estimated_complexity: (item as unknown as { estimated_complexity?:string }).estimated_complexity || "medium",
                            dependencies: (item as unknown as { dependencies?:string }).dependencies || "",
                            status: item.status || "idea",
                          });
                        } else {
                          setSolutionForm(EMPTY_SOLUTION_FORM);
                        }
                      }}
                      onDelete={deleteSolution}
                      paginationLabel={solutionPaginationLabel}
                      showOnlyActiveItem={!!solutionActiveId}
                      maxVisibleItems={3}
                    />
                  </div>
                  {(showSolutionForm || editingSolutionId || (solutionItems.length === 0 && !viewingSolutionId) || (viewingSolutionId && activeSolutionItem)) && (
                    <>
                      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                        <div style={{ display:"grid", gridTemplateColumns:"minmax(0, 1fr) 220px 220px", gap:12, alignItems:"start" }}>
                          <Fld lbl={t("discovery.solution_field_idea")} info={t("discovery.solution_help_idea")}><input className="mod-input" value={solutionForm.idea} onChange={e=>setSolutionForm(p=>({ ...p, idea:e.target.value }))} /></Fld>
                          <Fld lbl={t("discovery.solution_field_complexity")} info={t("discovery.solution_help_complexity")}><select className="mod-select" value={solutionForm.estimated_complexity} onChange={e=>setSolutionForm(p=>({ ...p, estimated_complexity:e.target.value }))}><option value="low">{t("discovery.complexity_low")}</option><option value="medium">{t("discovery.complexity_medium")}</option><option value="high">{t("discovery.complexity_high")}</option></select></Fld>
                          <Fld lbl={t("discovery.solution_field_status")} info={t("discovery.solution_help_status")}><select className="mod-select" value={solutionForm.status} onChange={e=>setSolutionForm(p=>({ ...p, status:e.target.value }))}><option value="idea">{t("discovery.solution_status_idea")}</option><option value="under_evaluation">{t("discovery.solution_status_under_evaluation")}</option><option value="selected">{t("discovery.solution_status_selected")}</option><option value="discarded">{t("discovery.solution_status_discarded")}</option></select></Fld>
                        </div>

                        <div style={{ display:"grid", gridTemplateColumns:"1.6fr 1fr", gap:12, alignItems:"start" }}>
                          <TextAreaField label={t("discovery.solution_field_description")} info={t("discovery.solution_help_description")} value={solutionForm.description} onChange={v=>setSolutionForm(p=>({ ...p, description:v }))} minHeight={88} />
                          <TextAreaField label={t("discovery.solution_field_dependencies")} info={t("discovery.solution_help_dependencies")} value={solutionForm.dependencies} onChange={v=>setSolutionForm(p=>({ ...p, dependencies:v }))} minHeight={88} />
                        </div>

                <div style={{ display:"grid", gridTemplateColumns:"minmax(0, 1.08fr) minmax(0, 0.92fr)", gap:12 }}>
                          <TextAreaField label={t("discovery.solution_field_problem")} info={t("discovery.solution_help_problem")} value={solutionForm.related_problem} onChange={v=>setSolutionForm(p=>({ ...p, related_problem:v }))} minHeight={72} />
                          <TextAreaField label={t("discovery.solution_field_benefit")} info={t("discovery.solution_help_benefit")} value={solutionForm.expected_benefit} onChange={v=>setSolutionForm(p=>({ ...p, expected_benefit:v }))} minHeight={72} />
                        </div>

                        {solutionActiveId && (
                          <div style={{ border:"1px solid rgba(0,212,255,0.12)", background:"rgba(0,212,255,0.03)", padding:12, borderRadius:3 }}>
                            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, marginBottom:10, flexWrap:"wrap" }}>
                              <div style={{ fontSize:10, color:"#00d4ff", letterSpacing:1 }}>{t("discovery.solution_linked_risks_title", { defaultValue:"LINKED RISK MATRIX ITEMS" })}</div>
                              <div style={{ fontSize:10, color:"#7899b0" }}>{t("discovery.solution_linked_risks_count", { count: activeSolutionLinkedRisks.length, defaultValue:`${activeSolutionLinkedRisks.length} linked risks` })}</div>
                            </div>

                            <div style={{ display:"grid", gridTemplateColumns:"1fr auto auto", gap:8, alignItems:"center", marginBottom:10 }}>
                              <select
                                className="mod-select"
                                value={selectedRiskToLink}
                                onChange={e=>setSelectedRiskToLink(e.target.value)}
                                disabled={solutionRiskOptionsLoading || solutionRiskLinking || solutionRiskOptions.length === 0}
                              >
                                <option value="">
                                  {solutionRiskOptionsLoading
                                    ? t("discovery.solution_risk_loading")
                                    : t("discovery.solution_risk_select_placeholder")}
                                </option>
                                {solutionRiskOptions.map(risk=>(
                                  <option key={risk.id} value={risk.id}>
                                    {risk.title} · {t("discovery.solution_risk_score_label")}: {risk.risk_score}
                                  </option>
                                ))}
                              </select>
                              <button
                                className="btn-icon"
                                type="button"
                                disabled={!selectedRiskToLink || solutionRiskLinking}
                                onClick={()=>linkRiskToSolution(selectedRiskToLink)}
                                style={{ fontSize:9, padding:"6px 10px", whiteSpace:"nowrap" }}
                              >
                                {t("discovery.solution_risk_link_action")}
                              </button>
                              <button
                                className="btn-icon"
                                type="button"
                                onClick={()=>navigate("/modules/risks")}
                                style={{ fontSize:9, padding:"6px 10px", whiteSpace:"nowrap" }}
                              >
                                {t("discovery.solution_open_risk_matrix")}
                              </button>
                            </div>

                            {!solutionRiskOptionsLoading && solutionRiskOptions.length === 0 && (
                              <div style={{ fontSize:10, color:"#556677", marginBottom:10 }}>
                                {t("discovery.solution_risk_no_options")}
                              </div>
                            )}

                            {activeSolutionLinkedRisks.length === 0 ? (
                              <div style={{ fontSize:10, color:"#556677" }}>
                                {t("discovery.solution_linked_risks_empty")}
                              </div>
                            ) : (
                              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                                {activeSolutionLinkedRisks.map(risk=>(
                                  <div key={risk.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:10, border:"1px solid rgba(0,212,255,0.08)", padding:"8px 10px", borderRadius:3 }}>
                                    <div>
                                      <div style={{ fontSize:11, color:"#c8dce8", fontWeight:700 }}>{risk.title}</div>
                                      <div style={{ fontSize:10, color:"#7899b0", marginTop:2 }}>
                                        {t("discovery.solution_risk_score_label")}: {risk.risk_score} · {String(risk.status || "").toUpperCase()}
                                      </div>
                                      {risk.mitigation_plan && (
                                        <div style={{ fontSize:10, color:"#7899b0", marginTop:4 }}>{risk.mitigation_plan}</div>
                                      )}
                                    </div>
                                    <button className="btn-icon" type="button" onClick={()=>unlinkRiskFromSolution(risk.id)} style={{ color:"#ff7788", borderColor:"rgba(255,119,136,0.35)" }}>
                                      {t("discovery.solution_risk_unlink_action")}
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, flexWrap:"wrap" }}>
                        <div style={{ fontSize:10, color:"#556677" }}>
                          {t("discovery.explore_form_hint")}
                        </div>
                        <button
                          className="btn-save"
                          onClick={solutionActiveId && !editingSolutionId ? saveSolution : (editingSolutionId ? saveSolution : createSolution)}
                          disabled={solutionActiveId && !editingSolutionId ? !solutionDirty : false}
                        >
                          {solutionActiveId && !editingSolutionId
                            ? t("discovery.btn_save")
                            : (editingSolutionId
                              ? t("discovery.solution_btn_update", { defaultValue:"ATUALIZAR IDEIA DE SOLUÇÃO" })
                              : t("discovery.solution_btn_add", { defaultValue:"ADICIONAR IDEIA DE SOLUÇÃO" }))}
                        </button>
                      </div>
                    </>
                  )}
                  <div style={{ border:"1px solid rgba(0,212,255,0.12)", background:"rgba(0,212,255,0.02)", padding:"12px 14px", borderRadius:3 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>{t("discovery.vpc_eyebrow")}</div>
                        <button
                          type="button"
                          onClick={()=>setShowVpcInfo(v=>!v)}
                          title={t("discovery.explore_vpc_info_title", { defaultValue:"VPC info" })}
                          style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}
                        >i</button>
                      </div>
                    </div>

                    {showVpcInfo && (
                      <div style={{ marginBottom:12, padding:"10px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)", borderRadius:3 }}>
                        <pre style={{ fontSize:10, color:"#7899b0", lineHeight:1.6, whiteSpace:"pre-wrap", margin:0, fontFamily:"inherit" }}>{vpcInfoText}</pre>
                        <div style={{ marginTop:8, textAlign:"right" }}>
                          <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>setShowVpcInfo(false)}>{t("discovery.btn_close")}</button>
                        </div>
                      </div>
                    )}

                    <div style={{ display:"flex", justifyContent:"space-between", gap:16, alignItems:"flex-start" }}>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:11, color:"#7899b0", lineHeight:1.5, marginBottom:8 }}>{t("discovery.discover_vpc_hint")}</div>
                        <div style={{ fontSize:10, color:"#c8dce8" }}>{t("discovery.vpc_linked")}: <strong>{String(vpcCanvases.length)}</strong></div>
                      </div>
                      <button className="btn-icon" style={{ fontSize:9, padding:"6px 10px", whiteSpace:"nowrap" }} onClick={()=>navigate("/modules/vpc")}>{t("discovery.vpc_btn_open")}</button>
                    </div>
                  </div>
                </div>
              </StageSection>
            )}

            {activeDiscoverSection==="experiment" && (
              <StageSection title={t("discovery.group_experiment")} subtitle={t("discovery.group_experiment_subtitle")}>
                <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:12 }}>
                  <div>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>{t("discovery.tab_assumptions")}</div>
                        <button
                          type="button"
                          onClick={()=>setShowAssumptionInfo(v=>!v)}
                          title={t("discovery.experiment_assumption_info_title", { defaultValue:"Assumptions info" })}
                          style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}
                        >i</button>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                        {!assumptionActiveId && showAssumptionNavigation && (
                          <ItemNavigator
                            currentIndex={safeAssumptionPageIndex}
                            total={assumptionTotalPages}
                            canPrev={hasAssumptionPrev}
                            canNext={hasAssumptionNext}
                            prevLabel={t("backlog.btn_prev")}
                            nextLabel={t("backlog.btn_next")}
                            onPrev={()=>{
                              if (!hasAssumptionPrev) return;
                              setAssumptionNavIndex(index => Math.max(0, index - 1));
                            }}
                            onNext={()=>{
                              if (!hasAssumptionNext) return;
                              setAssumptionNavIndex(index => Math.min(assumptionTotalPages - 1, index + 1));
                            }}
                          />
                        )}
                        {(editingAssumptionId || viewingAssumptionId || showAssumptionForm) && (
                          <button
                            className="btn-icon"
                            style={{ fontSize:8, padding:"3px 8px" }}
                            onClick={()=>{
                              setEditingAssumptionId(null);
                              setViewingAssumptionId(null);
                              setAssumptionForm(EMPTY_ASSUMPTION_FORM);
                              setShowAssumptionForm(false);
                            }}
                          >
                            {t("discovery.btn_close")}
                          </button>
                        )}
                        {!viewingAssumptionId && !editingAssumptionId && !showAssumptionForm && (
                          <button
                            className="btn-icon"
                            style={{ fontSize:8, padding:"3px 8px" }}
                            onClick={()=>{
                              setEditingAssumptionId(null);
                              setViewingAssumptionId(null);
                              setAssumptionForm(EMPTY_ASSUMPTION_FORM);
                              setShowAssumptionForm(true);
                            }}
                          >
                            {t("discovery.btn_new_assumption")}
                          </button>
                        )}
                      </div>
                    </div>
                    {showAssumptionInfo && (
                      <div style={{ marginBottom:12, padding:"10px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)", borderRadius:3 }}>
                        <pre style={{ fontSize:10, color:"#7899b0", lineHeight:1.6, whiteSpace:"pre-wrap", margin:0, fontFamily:"inherit" }}>{assumptionInfoText}</pre>
                        <div style={{ marginTop:8, textAlign:"right" }}>
                          <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>setShowAssumptionInfo(false)}>{t("discovery.btn_close")}</button>
                        </div>
                      </div>
                    )}

                    <DataList
                      items={visibleAssumptionItems.map(item => ({
                        ...item,
                        title: item.hypothesis || item.title || "",
                        summary: item.status ? String(item.status).replace(/_/g, " ").toUpperCase() : "—",
                        description: undefined,
                      }))}
                      emptyMessage={t("discovery.assumptions_empty")}
                      onDelete={deleteAssumption}
                      onView={(item)=>{
                        if (editingAssumptionId === item.id) return;
                        const nextViewingId = viewingAssumptionId === item.id ? null : item.id;
                        setViewingAssumptionId(nextViewingId);
                        setEditingAssumptionId(null);
                        if (nextViewingId) {
                          setAssumptionForm({
                            hypothesis: item.hypothesis || item.title || "",
                            assumption_type: (item as unknown as { assumption_type?:string }).assumption_type || "business",
                            impact: (item as unknown as { impact?:string }).impact || "medium",
                            uncertainty_level: (item as unknown as { uncertainty_level?:string }).uncertainty_level || "high",
                            existing_evidence: (item as unknown as { existing_evidence?:string }).existing_evidence || "",
                            validation_method: (item as unknown as { validation_method?:string }).validation_method || "",
                            status: item.status || "unvalidated",
                          });
                        } else {
                          setAssumptionForm(EMPTY_ASSUMPTION_FORM);
                        }
                      }}
                      activeItemId={assumptionActiveId}
                      activeLabel={editingAssumptionId
                        ? t("discovery.assumption_active_item_label", { defaultValue:"ACTIVE ASSUMPTION" })
                        : t("discovery.assumption_viewing_item_label", { defaultValue:"VIEWING ASSUMPTION" })
                      }
                      paginationLabel={assumptionPaginationLabel}
                      showOnlyActiveItem={false}
                      hideStatusBadge
                    />
                  </div>
                  <div>
                    {(showAssumptionForm || assumptionActiveId || assumptionItems.length === 0) && (
                      <>
                        <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:12 }}>
                          <TextAreaField label={t("discovery.assumption_field_hypothesis")} value={assumptionForm.hypothesis} onChange={v=>setAssumptionForm(p=>({ ...p, hypothesis:v }))} />
                          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                            <Fld lbl={t("discovery.assumption_field_type")}><select className="mod-select" value={assumptionForm.assumption_type} onChange={e=>setAssumptionForm(p=>({ ...p, assumption_type:e.target.value }))}><option value="business">{t("discovery.assumption_type_desirability", { defaultValue:"NEGÓCIO" })}</option><option value="user">{t("discovery.assumption_type_value", { defaultValue:"USUÁRIO" })}</option><option value="technical">{t("discovery.assumption_type_technology", { defaultValue:"TÉCNICO" })}</option><option value="market">{t("discovery.assumption_type_process", { defaultValue:"MERCADO" })}</option></select></Fld>
                            <Fld lbl={t("discovery.assumption_field_status")}><select className="mod-select" value={assumptionForm.status} onChange={e=>setAssumptionForm(p=>({ ...p, status:e.target.value }))}><option value="unvalidated">{t("discovery.assumption_status_unvalidated")}</option><option value="in_progress">{t("discovery.assumption_status_in_progress")}</option><option value="validated">{t("discovery.assumption_status_validated")}</option><option value="invalidated">{t("discovery.assumption_status_invalidated")}</option></select></Fld>
                          </div>
                          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                            <Fld lbl={t("discovery.assumption_field_impact")}><select className="mod-select" value={assumptionForm.impact} onChange={e=>setAssumptionForm(p=>({ ...p, impact:e.target.value }))}><option value="low">{t("discovery.impact_low")}</option><option value="medium">{t("discovery.impact_medium")}</option><option value="high">{t("discovery.impact_high")}</option></select></Fld>
                            <Fld lbl={t("discovery.assumption_field_uncertainty")}><select className="mod-select" value={assumptionForm.uncertainty_level} onChange={e=>setAssumptionForm(p=>({ ...p, uncertainty_level:e.target.value }))}><option value="low">{t("discovery.uncertainty_low")}</option><option value="medium">{t("discovery.uncertainty_medium")}</option><option value="high">{t("discovery.uncertainty_high")}</option></select></Fld>
                          </div>
                          <TextAreaField label={t("discovery.assumption_field_evidence")} value={assumptionForm.existing_evidence} onChange={v=>setAssumptionForm(p=>({ ...p, existing_evidence:v }))} />
                          <TextAreaField label={t("discovery.assumption_field_validation")} value={assumptionForm.validation_method} onChange={v=>setAssumptionForm(p=>({ ...p, validation_method:v }))} />
                        </div>
                        <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12 }}>
                          <button
                            className="btn-save"
                            onClick={viewingAssumptionId && !editingAssumptionId ? saveAssumption : (editingAssumptionId ? saveAssumption : createAssumption)}
                            disabled={viewingAssumptionId && !editingAssumptionId ? !assumptionDirty : false}
                          >
                            {viewingAssumptionId && !editingAssumptionId
                              ? t("discovery.btn_save")
                              : (editingAssumptionId
                                ? t("discovery.assumption_btn_update", { defaultValue:"ATUALIZAR HIPÓTESE" })
                                : t("discovery.assumption_btn_add", { defaultValue:"ADICIONAR HIPÓTESE" }))}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                  <div>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>{t("discovery.tab_experiments")}</div>
                        <button
                          type="button"
                          onClick={()=>setShowExperimentInfo(v=>!v)}
                          title={t("discovery.experiment_experiment_info_title", { defaultValue:"Experiments info" })}
                          style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}
                        >i</button>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                        {!experimentActiveId && showExperimentNavigation && (
                          <ItemNavigator
                            currentIndex={safeExperimentPageIndex}
                            total={experimentTotalPages}
                            canPrev={hasExperimentPrev}
                            canNext={hasExperimentNext}
                            prevLabel={t("backlog.btn_prev")}
                            nextLabel={t("backlog.btn_next")}
                            onPrev={()=>{
                              if (!hasExperimentPrev) return;
                              setExperimentNavIndex(index => Math.max(0, index - 1));
                            }}
                            onNext={()=>{
                              if (!hasExperimentNext) return;
                              setExperimentNavIndex(index => Math.min(experimentTotalPages - 1, index + 1));
                            }}
                          />
                        )}
                        {(editingExperimentId || viewingExperimentId || showExperimentForm) && (
                          <button
                            className="btn-icon"
                            style={{ fontSize:8, padding:"3px 8px" }}
                            onClick={()=>{
                              setEditingExperimentId(null);
                              setViewingExperimentId(null);
                              setExperimentForm(EMPTY_EXPERIMENT_FORM);
                              setShowExperimentForm(false);
                            }}
                          >
                            {t("discovery.btn_close")}
                          </button>
                        )}
                        {!viewingExperimentId && !editingExperimentId && !showExperimentForm && (
                          <button
                            className="btn-icon"
                            style={{ fontSize:8, padding:"3px 8px" }}
                            onClick={()=>{
                              setEditingExperimentId(null);
                              setViewingExperimentId(null);
                              setExperimentForm(EMPTY_EXPERIMENT_FORM);
                              setShowExperimentForm(true);
                            }}
                          >
                            {t("discovery.btn_new_experiment")}
                          </button>
                        )}
                      </div>
                    </div>
                    {showExperimentInfo && (
                      <div style={{ marginBottom:12, padding:"10px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)", borderRadius:3 }}>
                        <pre style={{ fontSize:10, color:"#7899b0", lineHeight:1.6, whiteSpace:"pre-wrap", margin:0, fontFamily:"inherit" }}>{experimentInfoText}</pre>
                        <div style={{ marginTop:8, textAlign:"right" }}>
                          <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>setShowExperimentInfo(false)}>{t("discovery.btn_close")}</button>
                        </div>
                      </div>
                    )}
                    <DataList
                      items={visibleExperimentItems.map(item => ({
                        ...item,
                        title: (item as unknown as { method?:string }).method || item.title || "",
                        summary: item.status ? String(item.status).replace(/_/g, " ").toUpperCase() : "—",
                        description: undefined,
                      }))}
                      emptyMessage={assumptionActiveId ? "No experiments mapped to the active assumption." : t("discovery.experiments_empty")}
                      onDelete={deleteExperiment}
                      onView={(item)=>{
                        if (editingExperimentId === item.id) return;
                        const nextViewingId = viewingExperimentId === item.id ? null : item.id;
                        setViewingExperimentId(nextViewingId);
                        setEditingExperimentId(null);
                        if (nextViewingId) {
                          setExperimentForm({
                            method: (item as unknown as { method?:string }).method || "interview",
                            assumption_id: (item as unknown as { assumption_id?:string }).assumption_id || "",
                            participants: (item as unknown as { participants?:string }).participants || "",
                            success_criteria: (item as unknown as { success_criteria?:string }).success_criteria || "",
                            result: (item as unknown as { result?:string }).result || "",
                            evidence: (item as unknown as { evidence?:string }).evidence || "",
                            conclusion: (item as unknown as { conclusion?:string }).conclusion || "",
                            next_action: (item as unknown as { next_action?:string }).next_action || "",
                            status: item.status || "planned",
                          });
                        } else {
                          setExperimentForm(EMPTY_EXPERIMENT_FORM);
                        }
                      }}
                      activeItemId={experimentActiveId}
                      activeLabel={editingExperimentId
                        ? t("discovery.experiment_active_item_label", { defaultValue:"ACTIVE EXPERIMENT" })
                        : t("discovery.experiment_viewing_item_label", { defaultValue:"VIEWING EXPERIMENT" })
                      }
                      paginationLabel={experimentPaginationLabel}
                      showOnlyActiveItem={false}
                      hideStatusBadge
                    />
                    {(showExperimentForm || experimentActiveId || filteredExperimentItems.length === 0) && (
                      <>
                        <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:12, marginTop:12 }}>
                          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                            <Fld lbl={t("discovery.experiment_field_method")}><select className="mod-select" value={experimentForm.method} onChange={e=>setExperimentForm(p=>({ ...p, method:e.target.value }))}><option value="interview">{t("discovery.experiment_method_interview")}</option><option value="prototype">{t("discovery.experiment_method_prototype")}</option><option value="pilot">{t("discovery.experiment_method_pilot")}</option><option value="ab_test">{t("discovery.experiment_method_ab_test")}</option><option value="data_analysis">{t("discovery.experiment_method_data_analysis")}</option></select></Fld>
                            <Fld lbl={t("discovery.experiment_field_status")}><select className="mod-select" value={experimentForm.status} onChange={e=>setExperimentForm(p=>({ ...p, status:e.target.value }))}><option value="planned">{t("discovery.experiment_status_planned")}</option><option value="in_progress">{t("discovery.experiment_status_in_progress")}</option><option value="completed">{t("discovery.experiment_status_completed")}</option><option value="cancelled">{t("discovery.experiment_status_cancelled")}</option></select></Fld>
                          </div>
                          <TextAreaField label={t("discovery.experiment_field_participants")} value={experimentForm.participants} onChange={v=>setExperimentForm(p=>({ ...p, participants:v }))} minHeight={44} />
                          <TextAreaField label={t("discovery.experiment_field_criteria")} value={experimentForm.success_criteria} onChange={v=>setExperimentForm(p=>({ ...p, success_criteria:v }))} />
                          <TextAreaField label={t("discovery.experiment_field_result")} value={experimentForm.result} onChange={v=>setExperimentForm(p=>({ ...p, result:v }))} />
                          <TextAreaField label={t("discovery.experiment_field_evidence")} value={experimentForm.evidence} onChange={v=>setExperimentForm(p=>({ ...p, evidence:v }))} />
                          <TextAreaField label={t("discovery.experiment_field_conclusion")} value={experimentForm.conclusion} onChange={v=>setExperimentForm(p=>({ ...p, conclusion:v }))} />
                          <TextAreaField label={t("discovery.experiment_field_next")} value={experimentForm.next_action} onChange={v=>setExperimentForm(p=>({ ...p, next_action:v }))} />
                        </div>
                        <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12 }}>
                          <button
                            className="btn-save"
                            onClick={viewingExperimentId && !editingExperimentId ? saveExperiment : (editingExperimentId ? saveExperiment : createExperiment)}
                            disabled={viewingExperimentId && !editingExperimentId ? !experimentDirty : false}
                          >
                            {viewingExperimentId && !editingExperimentId
                              ? t("discovery.btn_save")
                              : (editingExperimentId
                                ? t("discovery.experiment_btn_update", { defaultValue:"ATUALIZAR EXPERIMENTO" })
                                : t("discovery.experiment_btn_add", { defaultValue:"ADICIONAR EXPERIMENTO" }))}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </StageSection>
            )}

            {activeDiscoverSection==="validate" && (
              <StageSection title={t("discovery.group_validate")} subtitle={t("discovery.group_validate_subtitle")}>
                <div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>{t("discovery.metrics_eyebrow")}</div>
                      <button
                        type="button"
                        onClick={()=>setShowMetricInfo(v=>!v)}
                        title={t("discovery.validate_metrics_info_title")}
                        style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}
                      >i</button>
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                      {!showMetricForm && !editingMetricId && !viewingMetricId && (
                        <button
                          className="btn-icon"
                          style={{ fontSize:8, padding:"3px 8px" }}
                          onClick={()=>{
                            setShowMetricForm(true);
                            setEditingMetricId(null);
                            setViewingMetricId(null);
                            setMetricForm(EMPTY_METRIC_FORM);
                          }}
                        >
                          {t("discovery.metric_btn_add_toggle", { defaultValue:"+ ADD" })}
                        </button>
                      )}
                      {!metricActiveId && showMetricNavigation && (
                        <ItemNavigator
                          currentIndex={safeMetricPageIndex}
                          total={metricTotalPages}
                          canPrev={hasMetricPrev}
                          canNext={hasMetricNext}
                          prevLabel={t("backlog.btn_prev")}
                          nextLabel={t("backlog.btn_next")}
                          onPrev={()=>{
                            if (!hasMetricPrev) return;
                            setMetricNavIndex(index => Math.max(0, index - 1));
                          }}
                          onNext={()=>{
                            if (!hasMetricNext) return;
                            setMetricNavIndex(index => Math.min(metricTotalPages - 1, index + 1));
                          }}
                        />
                      )}
                      {(showMetricForm || editingMetricId || viewingMetricId) && (
                        <button
                          className="btn-icon"
                          style={{ fontSize:8, padding:"3px 8px" }}
                          onClick={()=>{
                            setShowMetricForm(false);
                            setEditingMetricId(null);
                            setViewingMetricId(null);
                            setMetricForm(EMPTY_METRIC_FORM);
                          }}
                        >
                          {t("discovery.btn_close")}
                        </button>
                      )}
                    </div>
                  </div>
                  {showMetricInfo && (
                    <div style={{ marginBottom:12, padding:"10px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)", borderRadius:3 }}>
                      <pre style={{ fontSize:10, color:"#7899b0", lineHeight:1.6, whiteSpace:"pre-wrap", margin:0, fontFamily:"inherit" }}>{metricInfoText}</pre>
                      <div style={{ marginTop:8, textAlign:"right" }}>
                        <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>setShowMetricInfo(false)}>{t("discovery.btn_close")}</button>
                      </div>
                    </div>
                  )}
                  <DataList
                    items={visibleMetricItems.map(item => ({
                      ...item,
                      title: item.metric || item.metric_name || item.title || "",
                      description: item.status ? String(item.status).replace(/_/g, " ").toUpperCase() : "—",
                      summary: undefined,
                      content: undefined,
                    }))}
                    emptyMessage={t("discovery.metrics_empty")}
                    onEdit={startEditMetric}
                    onDelete={deleteMetric}
                    onView={(item)=>{
                      if (editingMetricId === item.id) return;
                      const nextViewingId = viewingMetricId === item.id ? null : item.id;
                      const nextIndex = metricItems.findIndex(metric => metric.id === item.id);
                      if (nextIndex >= 0) setMetricNavIndex(nextIndex);
                      setViewingMetricId(nextViewingId);
                      setEditingMetricId(null);
                      setShowMetricForm(!!nextViewingId);
                      if (nextViewingId) {
                        setMetricForm({
                          metric: item.metric || item.metric_name || "",
                          metric_type: (item as unknown as { metric_type?:string }).metric_type || "adoption",
                          status: item.status || "draft",
                          baseline: (item as unknown as { baseline?:string }).baseline || "",
                          target: (item as unknown as { target?:string }).target || "",
                          data_source: (item as unknown as { data_source?:string }).data_source || "",
                          measurement_frequency: (item as unknown as { measurement_frequency?:string }).measurement_frequency || "",
                          responsible: (item as unknown as { responsible?:string }).responsible || "",
                        });
                      } else {
                        setMetricForm(EMPTY_METRIC_FORM);
                      }
                    }}
                    activeItemId={metricActiveId}
                    activeLabel={editingMetricId
                      ? t("discovery.metric_active_item_label", { defaultValue:"ACTIVE METRIC" })
                      : t("discovery.metric_viewing_item_label", { defaultValue:"VIEWING METRIC" })
                    }
                    paginationLabel={metricPaginationLabel}
                    showOnlyActiveItem={false}
                    hideStatusBadge
                  />
                  {(showMetricForm || editingMetricId || viewingMetricId) && (
                    <>
                      <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:12, marginTop:12 }}>
                        <TextAreaField label={t("discovery.metric_field_metric")} info={t("discovery.metric_help_metric", { defaultValue:"What exactly will be measured to verify whether the opportunity generated value." })} value={metricForm.metric} onChange={v=>setMetricForm(p=>({ ...p, metric:v }))} minHeight={44} />
                        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                          <Fld lbl={t("discovery.metric_field_type")} info={t("discovery.metric_help_type", { defaultValue:"Classify the metric according to the kind of outcome being tracked." })}><select className="mod-select" value={metricForm.metric_type} onChange={e=>setMetricForm(p=>({ ...p, metric_type:e.target.value }))}><option value="adoption">{t("discovery.metric_type_adoption", { defaultValue:"ADOÇÃO" })}</option><option value="efficiency">{t("discovery.metric_type_efficiency", { defaultValue:"EFICIÊNCIA" })}</option><option value="quality">{t("discovery.metric_type_quality", { defaultValue:"QUALIDADE" })}</option><option value="satisfaction">{t("discovery.metric_type_satisfaction", { defaultValue:"SATISFAÇÃO" })}</option><option value="business_result">{t("discovery.metric_type_business_result", { defaultValue:"RESULTADO DE NEGÓCIO" })}</option><option value="data_reliability">{t("discovery.metric_type_data_reliability", { defaultValue:"CONFIABILIDADE DOS DADOS" })}</option></select></Fld>
                          <Fld lbl={t("discovery.metric_field_status")} info={t("discovery.metric_help_status", { defaultValue:"Indicates the current lifecycle state of the metric." })}><select className="mod-select" value={metricForm.status} onChange={e=>setMetricForm(p=>({ ...p, status:e.target.value }))}><option value="draft">{t("discovery.metric_status_draft", { defaultValue:"RASCUNHO" })}</option><option value="active">{t("discovery.metric_status_active", { defaultValue:"ATIVA" })}</option><option value="achieved">{t("discovery.metric_status_achieved", { defaultValue:"ATINGIDA" })}</option><option value="deprecated">{t("discovery.metric_status_deprecated", { defaultValue:"DESCONTINUADA" })}</option></select></Fld>
                        </div>
                        <TextAreaField label={t("discovery.metric_field_baseline")} info={t("discovery.metric_help_baseline", { defaultValue:"Current starting value of the metric before the initiative delivers results." })} value={metricForm.baseline} onChange={v=>setMetricForm(p=>({ ...p, baseline:v }))} minHeight={44} />
                        <TextAreaField label={t("discovery.metric_field_target")} info={t("discovery.metric_help_target", { defaultValue:"Expected value to be achieved after implementation or validation." })} value={metricForm.target} onChange={v=>setMetricForm(p=>({ ...p, target:v }))} minHeight={44} />
                        <TextAreaField label={t("discovery.metric_field_source")} info={t("discovery.metric_help_source", { defaultValue:"System, report or dataset from which the metric will be obtained." })} value={metricForm.data_source} onChange={v=>setMetricForm(p=>({ ...p, data_source:v }))} minHeight={44} />
                        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                          <Fld lbl={t("discovery.metric_field_frequency")} info={t("discovery.metric_help_frequency", { defaultValue:"How often the metric should be collected or reviewed." })}><select className="mod-select" value={metricForm.measurement_frequency} onChange={e=>setMetricForm(p=>({ ...p, measurement_frequency:e.target.value }))}><option value="">{t("discovery.metric_frequency_none", { defaultValue:"—" })}</option><option value="daily">{t("discovery.metric_frequency_daily", { defaultValue:"DIÁRIA" })}</option><option value="weekly">{t("discovery.metric_frequency_weekly", { defaultValue:"SEMANAL" })}</option><option value="biweekly">{t("discovery.metric_frequency_biweekly", { defaultValue:"QUINZENAL" })}</option><option value="monthly">{t("discovery.metric_frequency_monthly", { defaultValue:"MENSAL" })}</option><option value="quarterly">{t("discovery.metric_frequency_quarterly", { defaultValue:"TRIMESTRAL" })}</option><option value="semiannual">{t("discovery.metric_frequency_semiannual", { defaultValue:"SEMESTRAL" })}</option><option value="annual">{t("discovery.metric_frequency_annual", { defaultValue:"ANUAL" })}</option><option value="on_demand">{t("discovery.metric_frequency_on_demand", { defaultValue:"SOB DEMANDA" })}</option></select></Fld>
                          <Fld lbl={t("discovery.metric_field_responsible")} info={t("discovery.metric_help_responsible", { defaultValue:"Stakeholder accountable for monitoring and updating this metric." })}><select className="mod-select" value={metricForm.responsible} onChange={e=>setMetricForm(p=>({ ...p, responsible:e.target.value }))}><option value="">{t("discovery.metric_responsible_none", { defaultValue:"—" })}</option>{oppStakeholders.map(stakeholder => (<option key={stakeholder.stakeholder_id} value={stakeholder.full_name}>{stakeholder.full_name}{stakeholder.position_title ? ` — ${stakeholder.position_title}` : ""}</option>))}</select></Fld>
                        </div>
                      </div>
                      <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12 }}>
                        <button
                          className="btn-save"
                          onClick={viewingMetricId && !editingMetricId ? saveMetric : (editingMetricId ? saveMetric : createMetric)}
                          disabled={viewingMetricId && !editingMetricId ? !metricDirty : false}
                        >
                          {viewingMetricId && !editingMetricId
                            ? t("discovery.btn_save")
                            : (editingMetricId
                              ? t("discovery.metric_btn_update", { defaultValue:"ATUALIZAR MÉTRICA" })
                              : t("discovery.metric_btn_add", { defaultValue:"ADICIONAR MÉTRICA" }))}
                        </button>
                      </div>
                    </>
                  )}
                </div>
                <div style={{ fontSize:11, color:"#7899b0", borderTop:"1px solid rgba(0,212,255,0.08)", paddingTop:10 }}>
                  {t("discovery.discovery_readiness_progress", { defaultValue:"Prontidão de discovery: {{count}}/4 blocos iniciados.", count: completedDiscoverBlocks })}
                </div>
              </StageSection>
            )}
          </div>
        </div>
      );
    }

    if (viewStage === "evaluate") {
      const getTabProgress = (values:Array<string | undefined>) => {
        const total = values.length;
        const filled = values.filter(value => !!value?.trim()).length;
        const pending = total - filled;
        return { total, filled, pending, complete: pending === 0 };
      };

      const overviewProgress = getTabProgress([
        businessCaseForm.executive_summary,
        businessCaseForm.problem_statement,
        businessCaseForm.current_scenario,
        businessCaseForm.proposed_solution,
      ]);
      const valueProgress = getTabProgress([
        businessCaseForm.expected_benefits,
        businessCaseForm.strategic_alignment,
        businessCaseForm.financial_impact,
        businessCaseForm.success_metrics,
        businessCaseForm.baseline,
        businessCaseForm.target_outcome,
        businessCaseForm.consequence_of_inaction,
        businessCaseForm.cost_of_delay,
      ]);
      const deliveryProgress = getTabProgress([
        businessCaseForm.estimated_cost,
        businessCaseForm.estimated_effort,
        businessCaseForm.implementation_horizon,
        businessCaseForm.time_to_value,
        businessCaseForm.dependencies_summary,
        businessCaseForm.critical_dependencies,
        businessCaseForm.dependency_readiness,
      ]);
      const riskGovernanceProgress = getTabProgress([
        businessCaseForm.risks_summary,
        businessCaseForm.risk_mitigation_plan,
        businessCaseForm.contingency_plan,
        businessCaseForm.assumptions,
        businessCaseForm.constraints,
        businessCaseForm.key_stakeholders,
        businessCaseForm.owner_name,
        businessCaseForm.sponsor_name,
      ]);
      const decisionProgress = getTabProgress([
        businessCaseForm.go_no_go_recommendation,
        businessCaseForm.recommended_option,
        businessCaseForm.alternatives_considered,
        businessCaseForm.why_this_option,
        businessCaseForm.decision_rationale,
        businessCaseForm.evidence_strength,
        businessCaseForm.confidence_level,
      ]);

      const businessCaseTabButtonStyle = (active:boolean, dirty:boolean):React.CSSProperties => ({
        fontSize:9,
        padding:"7px 12px",
        cursor:"pointer",
        letterSpacing:1,
        fontFamily:"var(--font-mono,monospace)",
        borderRadius:2,
        border:`1px solid ${active ? "#2d7aad" : dirty ? "rgba(255,153,0,0.45)" : "rgba(0,212,255,0.2)"}`,
        background:active ? "#1a4a6b" : dirty ? "rgba(255,153,0,0.08)" : "transparent",
        color:active ? "#e0f0ff" : dirty ? "#ffb84d" : "#7899b0",
        fontWeight:active ? 700 : 400,
        transition:"all 0.15s",
      });

      const businessCaseTabMetaStyle = (active:boolean, complete:boolean):React.CSSProperties => ({
        fontSize:8,
        letterSpacing:0.6,
        color: complete ? (active ? "#9ff7cf" : "#6fbe97") : (active ? "#9fb7c7" : "#5f7685"),
        textTransform:"none",
      });

      return (
        <StageSection title={t("discovery.evaluate_title")} subtitle={t("discovery.evaluate_subtitle")}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>{t("discovery.business_case_eyebrow")}</div>
              <button
                type="button"
                onClick={()=>setShowBusinessCaseInfo(v=>!v)}
                title={t("discovery.business_case_info_title", { defaultValue:"Informações sobre business case" })}
                style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}
              >i</button>
            </div>
            <button
              type="button"
              className="btn-icon"
              onClick={exportBusinessCasePdf}
              disabled={exportingBusinessCasePdf || !businessCaseForm.title.trim()}
              style={{ fontSize:9, padding:"7px 12px", whiteSpace:"nowrap" }}
            >
              {exportingBusinessCasePdf
                ? t("discovery.business_case_btn_exporting_pdf", { defaultValue:"EXPORTING PDF..." })
                : t("discovery.business_case_btn_export_pdf", { defaultValue:"EXPORT PDF" })}
            </button>
          </div>
          {showBusinessCaseInfo && (
            <div style={{ marginBottom:12, padding:"10px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)", borderRadius:3 }}>
              <pre style={{ fontSize:10, color:"#7899b0", lineHeight:1.6, whiteSpace:"pre-wrap", margin:0, fontFamily:"inherit" }}>{businessCaseInfoText}</pre>
              <div style={{ marginTop:8, textAlign:"right" }}>
                <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>setShowBusinessCaseInfo(false)}>{t("discovery.btn_close")}</button>
              </div>
            </div>
          )}

          <div style={{ display:"grid", gridTemplateColumns:"1fr 280px", gap:12, marginBottom:12 }}>
            <Fld lbl={t("discovery.business_case_field_title")} info={t("discovery.business_case_help_title_field", { defaultValue:"Name the business case clearly so stakeholders can quickly recognize the opportunity under evaluation." })}>
              <input
                className="mod-input"
                value={businessCaseForm.title}
                onChange={e=>setBusinessCaseForm(p=>({ ...p, title:e.target.value }))}
              />
            </Fld>
            <Fld lbl={t("discovery.business_case_field_status")} info={t("discovery.business_case_help_status_field", { defaultValue:"Indicate the current review stage of the business case, such as draft, under review, approved or rejected." })}>
              <select className="mod-select" value={businessCaseForm.status} onChange={e=>setBusinessCaseForm(p=>({ ...p, status:e.target.value }))}>
                <option value="draft">{t("discovery.business_case_status_draft")}</option>
                <option value="in_review">{t("discovery.business_case_status_in_review")}</option>
                <option value="approved">{t("discovery.business_case_status_approved")}</option>
                <option value="rejected">{t("discovery.business_case_status_rejected")}</option>
              </select>
            </Fld>
          </div>

          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, flexWrap:"wrap", marginBottom:12 }}>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              <button type="button" style={businessCaseTabButtonStyle(businessCaseTab==="overview", getBusinessCaseTabDirty("overview"))} onClick={()=>setBusinessCaseTab("overview")}>
              <span>{t("discovery.business_case_tab_overview", { defaultValue:"OVERVIEW" })}</span>{" "}
              <span style={businessCaseTabMetaStyle(businessCaseTab==="overview", overviewProgress.complete)}>
                ({overviewProgress.complete ? t("discovery.business_case_tab_complete", { defaultValue:"Complete" }) : t("discovery.business_case_tab_filled", { count: overviewProgress.filled, total: overviewProgress.total, defaultValue: `${overviewProgress.filled}/${overviewProgress.total} filled` })})
              </span>
            </button>
            <button type="button" style={businessCaseTabButtonStyle(businessCaseTab==="value", getBusinessCaseTabDirty("value"))} onClick={()=>setBusinessCaseTab("value")}>
              <span>{t("discovery.business_case_tab_value", { defaultValue:"VALUE" })}</span>{" "}
              <span style={businessCaseTabMetaStyle(businessCaseTab==="value", valueProgress.complete)}>
                ({valueProgress.complete ? t("discovery.business_case_tab_complete", { defaultValue:"Complete" }) : t("discovery.business_case_tab_filled", { count: valueProgress.filled, total: valueProgress.total, defaultValue: `${valueProgress.filled}/${valueProgress.total} filled` })})
              </span>
            </button>
            <button type="button" style={businessCaseTabButtonStyle(businessCaseTab==="delivery", getBusinessCaseTabDirty("delivery"))} onClick={()=>setBusinessCaseTab("delivery")}>
              <span>{t("discovery.business_case_tab_delivery", { defaultValue:"DELIVERY" })}</span>{" "}
              <span style={businessCaseTabMetaStyle(businessCaseTab==="delivery", deliveryProgress.complete)}>
                ({deliveryProgress.complete ? t("discovery.business_case_tab_complete", { defaultValue:"Complete" }) : t("discovery.business_case_tab_filled", { count: deliveryProgress.filled, total: deliveryProgress.total, defaultValue: `${deliveryProgress.filled}/${deliveryProgress.total} filled` })})
              </span>
            </button>
            <button type="button" style={businessCaseTabButtonStyle(businessCaseTab==="risk_governance", getBusinessCaseTabDirty("risk_governance"))} onClick={()=>setBusinessCaseTab("risk_governance")}>
              <span>{t("discovery.business_case_tab_risk_governance", { defaultValue:"RISK & GOVERNANCE" })}</span>{" "}
              <span style={businessCaseTabMetaStyle(businessCaseTab==="risk_governance", riskGovernanceProgress.complete)}>
                ({riskGovernanceProgress.complete ? t("discovery.business_case_tab_complete", { defaultValue:"Complete" }) : t("discovery.business_case_tab_filled", { count: riskGovernanceProgress.filled, total: riskGovernanceProgress.total, defaultValue: `${riskGovernanceProgress.filled}/${riskGovernanceProgress.total} filled` })})
              </span>
            </button>
            <button type="button" style={businessCaseTabButtonStyle(businessCaseTab==="decision", getBusinessCaseTabDirty("decision"))} onClick={()=>setBusinessCaseTab("decision")}>
              <span>{t("discovery.business_case_tab_decision", { defaultValue:"DECISION" })}</span>{" "}
              <span style={businessCaseTabMetaStyle(businessCaseTab==="decision", decisionProgress.complete)}>
                ({decisionProgress.complete ? t("discovery.business_case_tab_complete", { defaultValue:"Complete" }) : t("discovery.business_case_tab_filled", { count: decisionProgress.filled, total: decisionProgress.total, defaultValue: `${decisionProgress.filled}/${decisionProgress.total} filled` })})
              </span>
            </button>
            </div>
            {businessCaseDirty && (
              <div style={{ display:"flex", alignItems:"center", gap:6, padding:"6px 10px", border:"1px solid rgba(255,153,0,0.35)", background:"rgba(255,153,0,0.08)", color:"#ffb84d", fontSize:9, letterSpacing:0.6, borderRadius:2, whiteSpace:"nowrap" }}>
                <span style={{ width:6, height:6, borderRadius:"50%", background:"#ff9900", boxShadow:"0 0 4px rgba(255,153,0,0.7)" }} />
                {t("discovery.business_case_unsaved_changes", { defaultValue:"Unsaved changes" })}
              </div>
            )}
          </div>

          <div style={{ maxHeight:"calc(100vh - 360px)", overflowY:"auto", paddingRight:8 }}>
            {businessCaseTab==="overview" && (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <TextAreaField label={t("discovery.business_case_field_executive_summary")} info={t("discovery.business_case_help_executive_summary", { defaultValue:"Summarize the opportunity, the rationale and the recommendation in a concise executive view." })} value={businessCaseForm.executive_summary} onChange={v=>setBusinessCaseForm(p=>({ ...p, executive_summary:v }))} />
                <TextAreaField label={t("discovery.business_case_field_problem_statement")} info={t("discovery.business_case_help_problem_statement", { defaultValue:"Describe the business problem that justifies the investment decision." })} value={businessCaseForm.problem_statement} onChange={v=>setBusinessCaseForm(p=>({ ...p, problem_statement:v }))} />
                <TextAreaField label={t("discovery.business_case_field_current_scenario")} info={t("discovery.business_case_help_current_scenario", { defaultValue:"Explain the current situation, including how the process or context works today." })} value={businessCaseForm.current_scenario} onChange={v=>setBusinessCaseForm(p=>({ ...p, current_scenario:v }))} />
                <TextAreaField label={t("discovery.business_case_field_proposed_solution")} info={t("discovery.business_case_help_proposed_solution", { defaultValue:"Describe the proposed solution direction at a level sufficient for evaluation." })} value={businessCaseForm.proposed_solution} onChange={v=>setBusinessCaseForm(p=>({ ...p, proposed_solution:v }))} />
              </div>
            )}

            {businessCaseTab==="value" && (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <TextAreaField label={t("discovery.business_case_field_expected_benefits")} info={t("discovery.business_case_help_expected_benefits", { defaultValue:"Register the expected benefits for users, operations or the business if the opportunity is implemented." })} value={businessCaseForm.expected_benefits} onChange={v=>setBusinessCaseForm(p=>({ ...p, expected_benefits:v }))} />
                <TextAreaField label={t("discovery.business_case_field_strategic_alignment")} info={t("discovery.business_case_help_strategic_alignment", { defaultValue:"Explain how this opportunity supports product, business or organizational strategy." })} value={businessCaseForm.strategic_alignment} onChange={v=>setBusinessCaseForm(p=>({ ...p, strategic_alignment:v }))} />
                <TextAreaField label={t("discovery.business_case_field_financial_impact")} info={t("discovery.business_case_help_financial_impact", { defaultValue:"Describe the expected financial effect, such as savings, revenue impact or avoided losses." })} value={businessCaseForm.financial_impact} onChange={v=>setBusinessCaseForm(p=>({ ...p, financial_impact:v }))} />
                <TextAreaField label={t("discovery.business_case_field_success_metrics")} info={t("discovery.business_case_help_success_metrics", { defaultValue:"List the outcomes or indicators that will demonstrate whether the initiative generated value." })} value={businessCaseForm.success_metrics} onChange={v=>setBusinessCaseForm(p=>({ ...p, success_metrics:v }))} />
                <TextAreaField label={t("discovery.business_case_field_baseline")} info={t("discovery.business_case_help_baseline", { defaultValue:"Record the current baseline so improvement can be measured against the present state." })} value={businessCaseForm.baseline} onChange={v=>setBusinessCaseForm(p=>({ ...p, baseline:v }))} />
                <TextAreaField label={t("discovery.business_case_field_target_outcome")} info={t("discovery.business_case_help_target_outcome", { defaultValue:"Define the target outcome expected after implementation or validation." })} value={businessCaseForm.target_outcome} onChange={v=>setBusinessCaseForm(p=>({ ...p, target_outcome:v }))} />
                <TextAreaField label={t("discovery.business_case_field_consequence_of_inaction")} info={t("discovery.business_case_help_consequence_of_inaction", { defaultValue:"Explain what is likely to happen if the organization chooses not to act." })} value={businessCaseForm.consequence_of_inaction} onChange={v=>setBusinessCaseForm(p=>({ ...p, consequence_of_inaction:v }))} />
                <TextAreaField label={t("discovery.business_case_field_cost_of_delay")} info={t("discovery.business_case_help_cost_of_delay", { defaultValue:"Describe the impact of postponing the decision or delaying implementation." })} value={businessCaseForm.cost_of_delay} onChange={v=>setBusinessCaseForm(p=>({ ...p, cost_of_delay:v }))} />
              </div>
            )}

            {businessCaseTab==="delivery" && (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <TextAreaField label={t("discovery.business_case_field_estimated_cost")} info={t("discovery.business_case_help_estimated_cost", { defaultValue:"Estimate the financial cost required to deliver the initiative at the expected scope." })} value={businessCaseForm.estimated_cost} onChange={v=>setBusinessCaseForm(p=>({ ...p, estimated_cost:v }))} />
                <TextAreaField label={t("discovery.business_case_field_estimated_effort")} info={t("discovery.business_case_help_estimated_effort", { defaultValue:"Estimate the level of effort, capacity or time needed to execute the initiative." })} value={businessCaseForm.estimated_effort} onChange={v=>setBusinessCaseForm(p=>({ ...p, estimated_effort:v }))} />
                <TextAreaField label={t("discovery.business_case_field_dependencies_summary")} info={t("discovery.business_case_help_dependencies_summary", { defaultValue:"Register the most important dependencies that influence delivery or viability." })} value={businessCaseForm.dependencies_summary} onChange={v=>setBusinessCaseForm(p=>({ ...p, dependencies_summary:v }))} />
                <TextAreaField label={t("discovery.business_case_field_critical_dependencies")} info={t("discovery.business_case_help_critical_dependencies", { defaultValue:"Detail the dependencies that are critical for the initiative to move forward." })} value={businessCaseForm.critical_dependencies} onChange={v=>setBusinessCaseForm(p=>({ ...p, critical_dependencies:v }))} />
                <TextAreaField label={t("discovery.business_case_field_dependency_readiness")} info={t("discovery.business_case_help_dependency_readiness", { defaultValue:"Assess whether the required dependencies are available, aligned and ready." })} value={businessCaseForm.dependency_readiness} onChange={v=>setBusinessCaseForm(p=>({ ...p, dependency_readiness:v }))} />
                <TextAreaField label={t("discovery.business_case_field_implementation_horizon")} info={t("discovery.business_case_help_implementation_horizon", { defaultValue:"Indicate the expected implementation horizon, such as short, medium or long term." })} value={businessCaseForm.implementation_horizon} onChange={v=>setBusinessCaseForm(p=>({ ...p, implementation_horizon:v }))} minHeight={44} />
                <TextAreaField label={t("discovery.business_case_field_time_to_value")} info={t("discovery.business_case_help_time_to_value", { defaultValue:"Estimate how long it should take until meaningful value starts being realized." })} value={businessCaseForm.time_to_value} onChange={v=>setBusinessCaseForm(p=>({ ...p, time_to_value:v }))} minHeight={44} />
              </div>
            )}

            {businessCaseTab==="risk_governance" && (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <TextAreaField label={t("discovery.business_case_field_risks_summary")} info={t("discovery.business_case_help_risks_summary", { defaultValue:"Summarize the main risks that could affect success, cost, timing or adoption." })} value={businessCaseForm.risks_summary} onChange={v=>setBusinessCaseForm(p=>({ ...p, risks_summary:v }))} />
                <TextAreaField label={t("discovery.business_case_field_risk_mitigation_plan")} info={t("discovery.business_case_help_risk_mitigation_plan", { defaultValue:"Describe how the main identified risks can be reduced or managed." })} value={businessCaseForm.risk_mitigation_plan} onChange={v=>setBusinessCaseForm(p=>({ ...p, risk_mitigation_plan:v }))} />
                <TextAreaField label={t("discovery.business_case_field_contingency_plan")} info={t("discovery.business_case_help_contingency_plan", { defaultValue:"Explain what fallback or response plan should be used if key risks materialize." })} value={businessCaseForm.contingency_plan} onChange={v=>setBusinessCaseForm(p=>({ ...p, contingency_plan:v }))} />
                <TextAreaField label={t("discovery.business_case_field_assumptions")} info={t("discovery.business_case_help_assumptions", { defaultValue:"List the assumptions considered true for this analysis to remain valid." })} value={businessCaseForm.assumptions} onChange={v=>setBusinessCaseForm(p=>({ ...p, assumptions:v }))} />
                <TextAreaField label={t("discovery.business_case_field_constraints")} info={t("discovery.business_case_help_constraints", { defaultValue:"Describe the restrictions, limitations or boundaries that shape the recommendation." })} value={businessCaseForm.constraints} onChange={v=>setBusinessCaseForm(p=>({ ...p, constraints:v }))} />
                <TextAreaField label={t("discovery.business_case_field_key_stakeholders")} info={t("discovery.business_case_help_key_stakeholders", { defaultValue:"Identify the key stakeholders affected by, sponsoring or influencing the decision." })} value={businessCaseForm.key_stakeholders} onChange={v=>setBusinessCaseForm(p=>({ ...p, key_stakeholders:v }))} />
                <TextAreaField label={t("discovery.business_case_field_owner_name")} info={t("discovery.business_case_help_owner_name", { defaultValue:"Record who owns the business case and is accountable for moving it forward." })} value={businessCaseForm.owner_name} onChange={v=>setBusinessCaseForm(p=>({ ...p, owner_name:v }))} minHeight={44} />
                <TextAreaField label={t("discovery.business_case_field_sponsor_name")} info={t("discovery.business_case_help_sponsor_name", { defaultValue:"Record the sponsor who supports or authorizes the initiative from a business perspective." })} value={businessCaseForm.sponsor_name} onChange={v=>setBusinessCaseForm(p=>({ ...p, sponsor_name:v }))} minHeight={44} />
              </div>
            )}

            {businessCaseTab==="decision" && (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <TextAreaField label={t("discovery.business_case_field_go_no_go_recommendation")} info={t("discovery.business_case_help_go_no_go_recommendation", { defaultValue:"State whether the recommendation is to proceed, not proceed or revisit before deciding." })} value={businessCaseForm.go_no_go_recommendation} onChange={v=>setBusinessCaseForm(p=>({ ...p, go_no_go_recommendation:v }))} />
                <TextAreaField label={t("discovery.business_case_field_recommended_option")} info={t("discovery.business_case_help_recommended_option", { defaultValue:"Identify the option that should be recommended among the evaluated alternatives." })} value={businessCaseForm.recommended_option} onChange={v=>setBusinessCaseForm(p=>({ ...p, recommended_option:v }))} minHeight={44} />
                <TextAreaField label={t("discovery.business_case_field_alternatives_considered")} info={t("discovery.business_case_help_alternatives_considered", { defaultValue:"List the main alternatives considered before arriving at the recommendation." })} value={businessCaseForm.alternatives_considered} onChange={v=>setBusinessCaseForm(p=>({ ...p, alternatives_considered:v }))} />
                <TextAreaField label={t("discovery.business_case_field_why_this_option")} info={t("discovery.business_case_help_why_this_option", { defaultValue:"Explain why the recommended option is stronger than the other available alternatives." })} value={businessCaseForm.why_this_option} onChange={v=>setBusinessCaseForm(p=>({ ...p, why_this_option:v }))} />
                <TextAreaField label={t("discovery.business_case_field_decision_rationale")} info={t("discovery.business_case_help_decision_rationale", { defaultValue:"Summarize the reasoning that supports the final recommendation and decision path." })} value={businessCaseForm.decision_rationale} onChange={v=>setBusinessCaseForm(p=>({ ...p, decision_rationale:v }))} />
                <TextAreaField label={t("discovery.business_case_field_evidence_strength")} info={t("discovery.business_case_help_evidence_strength", { defaultValue:"Assess how strong and reliable the supporting evidence is for this recommendation." })} value={businessCaseForm.evidence_strength} onChange={v=>setBusinessCaseForm(p=>({ ...p, evidence_strength:v }))} minHeight={44} />
                <TextAreaField label={t("discovery.business_case_field_confidence_level")} info={t("discovery.business_case_help_confidence_level", { defaultValue:"Indicate the confidence level in the analysis and recommendation given the available evidence." })} value={businessCaseForm.confidence_level} onChange={v=>setBusinessCaseForm(p=>({ ...p, confidence_level:v }))} minHeight={44} />
              </div>
            )}
          </div>

          <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12 }}>
            <button
              className="btn-save"
              onClick={saveBusinessCase}
              disabled={!businessCaseDirty}
              style={businessCaseDirty ? { boxShadow:"0 0 0 1px rgba(255,153,0,0.35), 0 0 12px rgba(255,153,0,0.18)" } : undefined}
            >
              {t("discovery.btn_save")}
            </button>
          </div>
        </StageSection>
      );
    }

    if (viewStage === "decide") {
      const linkedRisksForOpp: LinkEntityOption[] = Array.from(new Map(solutionItems.flatMap(s=>s.linked_risks??[]).map(r=>[r.id,{id:r.id,label:r.title}] as [string,LinkEntityOption])).values());
      const intakeOppOption: LinkEntityOption[] = selectedOpp?.source_type==="external_demand_system"&&selectedOpp?.external_reference?[{id:selectedOpp.external_reference,label:`Intake ${selectedOpp.external_reference}`}]:[];
      const stakeholderOppOptions: LinkEntityOption[] = oppStakeholders.map(s=>({id:String(s.stakeholder_id),label:s.full_name+(s.position_title?` — ${s.position_title}`:"")}));
      const oppScopedLinkOptions: Record<string,LinkEntityOption[]> = {
        opportunity: selectedOpp ? [{ id:selectedOpp.id, label:selectedOpp.title }] : [],
        business_case:businessCase?[{id:businessCase.id,label:businessCase.title}]:[],
        risk:linkedRisksForOpp,
        stakeholder:stakeholderOppOptions,
        intake:intakeOppOption,
        roadmap_item:decisionLinkEntityOptions.roadmap_item||[],
        requirement:decisionLinkEntityOptions.requirement||[],
        meeting:decisionLinkEntityOptions.meeting||[],
        backlog_item:decisionLinkEntityOptions.backlog_item||[],
        communication:decisionLinkEntityOptions.communication||[],
        process:decisionLinkEntityOptions.process||[],
        knowledge_article:decisionLinkEntityOptions.knowledge_article||[],
        discovery:decisionLinkEntityOptions.discovery||[],
        product:decisionLinkEntityOptions.product||[],
        custom:[]
      };

      const decisionActiveId = viewingDecisionId || editingDecisionId;
      const activeDecisionItem = decisionActiveId ? decisions.find(d=>d.id===decisionActiveId)??null : null;
      const activeDecisionIndex = decisionActiveId ? decisions.findIndex(d=>d.id===decisionActiveId) : -1;
      const decisionPageSize = 3;
      const decisionTotalPages = Math.max(1, Math.ceil(decisions.length/decisionPageSize));
      const safeDecisionPageIndex = Math.min(decisionNavIndex, Math.max(0, decisionTotalPages-1));
      const decisionWindowStart = safeDecisionPageIndex*decisionPageSize;
      const showDecisionNavigation = decisions.length > decisionPageSize;
      const decisionPaginationLabel = decisions.length ? `${(activeDecisionIndex>=0?activeDecisionIndex:decisionWindowStart)+1}/${decisions.length}` : undefined;
      const hasDecisionPrev = decisionActiveId&&activeDecisionIndex>0 ? true : decisions.length>decisionPageSize&&safeDecisionPageIndex>0;
      const hasDecisionNext = decisionActiveId&&activeDecisionIndex>=0&&activeDecisionIndex<decisions.length-1 ? true : decisions.length>decisionPageSize&&safeDecisionPageIndex<decisionTotalPages-1;
      const visibleDecisionItems = decisionActiveId ? decisions.filter(d=>d.id===decisionActiveId) : decisions.slice(decisionWindowStart, decisionWindowStart+decisionPageSize);
      const loadedDecisionForm = activeDecisionItem ? {
        title:activeDecisionItem.title||"", context:activeDecisionItem.context||"", decision:activeDecisionItem.decision||"", consequences:activeDecisionItem.consequences||"",
        status:activeDecisionItem.status||"draft", decision_type:activeDecisionItem.decision_type||"product", priority:activeDecisionItem.priority||"medium",
        impact_level:activeDecisionItem.impact_level||"medium", urgency:activeDecisionItem.urgency||"medium",
        tags:Array.isArray(activeDecisionItem.tags)?activeDecisionItem.tags.join(", "):"",
        decided_by:activeDecisionItem.decided_by||"", decision_date:activeDecisionItem.decision_date?activeDecisionItem.decision_date.slice(0,16):"",
        rationale:activeDecisionItem.rationale||"", owner:activeDecisionItem.owner||"", approver:activeDecisionItem.approver||"",
        decision_forum:activeDecisionItem.decision_forum||"",
        effective_date:activeDecisionItem.effective_date?activeDecisionItem.effective_date.slice(0,16):"",
        review_date:activeDecisionItem.review_date?activeDecisionItem.review_date.slice(0,16):"",
        expiration_date:activeDecisionItem.expiration_date?activeDecisionItem.expiration_date.slice(0,16):"",
        alternatives_considered:activeDecisionItem.alternatives_considered||"",
        assumptions:activeDecisionItem.assumptions||"", constraints:activeDecisionItem.constraints||"",
        evidence_summary:activeDecisionItem.evidence_summary||"",
        links:activeDecisionItem.links?.length?activeDecisionItem.links.map(l=>({entity_type:l.entity_type,entity_id:l.entity_id,relationship_type:l.relationship_type,label:l.label||"",is_primary:!!l.is_primary})):[{entity_type:"opportunity",entity_id:"",relationship_type:"related_to",label:"",is_primary:true}],
        reviews:activeDecisionItem.reviews?.length?activeDecisionItem.reviews.map(review=>({review_type:review.review_type,reviewer:review.reviewer||"",status:review.status,notes:review.notes||"",due_date:review.due_date?review.due_date.slice(0,16):"",reviewed_at:review.reviewed_at?review.reviewed_at.slice(0,16):""})):[{review_type:"governance_review",reviewer:"",status:"pending",notes:"",due_date:"",reviewed_at:""}],
      } : EMPTY_DECISION;
      const decisionDirty = !!viewingDecisionId && JSON.stringify(decisionForm) !== JSON.stringify(loadedDecisionForm);
      return (
        <StageSection title={t("discovery.decide_title")} subtitle={t("discovery.decide_stage_subtitle")}>
          {phaseSkips.decide && (<div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, padding:"10px 14px", borderRadius:3, background:"rgba(255,153,0,0.06)", border:"1px solid rgba(255,153,0,0.3)", borderLeft:"3px solid rgba(255,153,0,0.7)", marginBottom:12 }}>
            <div style={{ display:"flex", alignItems:"flex-start", gap:10 }}><span style={{ fontSize:14, color:"rgba(255,153,0,0.8)" }}>⊘</span><div><div style={{ fontSize:10, color:"#ff9900", letterSpacing:1 }}>{t("discovery.phase_skipped_banner_title")}</div>{phaseSkips.decide?.reason&&<div style={{ fontSize:10, color:"#7899b0" }}>{phaseSkips.decide.reason}</div>}</div></div>
            <button className="btn-icon" style={{ fontSize:8, padding:"3px 8px", color:"#ff9900", borderColor:"rgba(255,153,0,0.4)" }} onClick={()=>{ setSkipModal({ phase:"decide", mode:"revert" }); setSkipReason(""); }}>{t("discovery.phase_skip_btn_revert")}</button>
          </div>)}
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2 }}>{t("discovery.decide_title")}</div>
              <button type="button" onClick={()=>setShowDecideInfo(v=>!v)} title={t("discovery.decide_info_title")} style={{ width:16, height:16, borderRadius:"50%", border:"1px solid rgba(0,212,255,0.4)", background:"rgba(0,212,255,0.08)", color:"#00d4ff", fontSize:9, fontWeight:700, cursor:"pointer", lineHeight:"14px", textAlign:"center", flexShrink:0 }}>i</button>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
              {!decisionActiveId&&showDecisionNavigation&&(<ItemNavigator currentIndex={safeDecisionPageIndex} total={decisionTotalPages} canPrev={hasDecisionPrev} canNext={hasDecisionNext} prevLabel={t("backlog.btn_prev")} nextLabel={t("backlog.btn_next")} onPrev={()=>{ if(!hasDecisionPrev) return; setDecisionNavIndex(i=>Math.max(0,i-1)); }} onNext={()=>{ if(!hasDecisionNext) return; setDecisionNavIndex(i=>Math.min(decisionTotalPages-1,i+1)); }} />)}
              {(decisionActiveId||showDecisionForm)&&(<button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>{ setViewingDecisionId(null); setEditingDecisionId(null); setShowDecisionForm(false); setDecisionForm(EMPTY_DECISION); }}>{t("discovery.btn_close")}</button>)}
              {!decisionActiveId&&!showDecisionForm&&(<button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>{ setViewingDecisionId(null); setEditingDecisionId(null); setDecisionForm(EMPTY_DECISION); setShowDecisionForm(true); }}>{t("discovery.decide_btn_new")}</button>)}
            </div>
          </div>
          {showDecideInfo&&(<div style={{ marginBottom:12, padding:"10px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)", borderRadius:3 }}>
            <pre style={{ fontSize:10, color:"#7899b0", lineHeight:1.6, whiteSpace:"pre-wrap", margin:0, fontFamily:"inherit" }}>{t("discovery.decide_info_body")}</pre>
            <div style={{ marginTop:8, textAlign:"right" }}><button className="btn-icon" style={{ fontSize:8, padding:"3px 8px" }} onClick={()=>setShowDecideInfo(false)}>{t("discovery.btn_close")}</button></div>
          </div>)}
          <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:12, position:"sticky", top:0, zIndex:2, background:"rgba(6,16,27,0.96)", paddingBottom:8 }}>
            {visibleDecisionItems.length===0&&!showDecisionForm&&<div style={{ fontSize:11, color:"#556677", padding:"8px 0" }}>{t("discovery.decide_empty")}</div>}
            {visibleDecisionItems.map((d)=>{
              const isActive=!!decisionActiveId&&d.id===decisionActiveId;
              return (<div key={d.id} onClick={()=>{ if(editingDecisionId===d.id) return; const nId=viewingDecisionId===d.id?null:d.id; setViewingDecisionId(nId); setEditingDecisionId(null); setShowDecisionForm(!!nId); if(nId) { setDecisionForm({...EMPTY_DECISION,title:d.title,context:d.context||"",decision:d.decision||"",consequences:d.consequences||"",status:d.status||"draft",decision_type:d.decision_type||"product",priority:d.priority||"medium",impact_level:d.impact_level||"medium",urgency:d.urgency||"medium",tags:Array.isArray(d.tags)?d.tags.join(", "):"",decided_by:d.decided_by||"",decision_date:d.decision_date?d.decision_date.slice(0,16):"",rationale:d.rationale||"",owner:d.owner||"",approver:d.approver||"",decision_forum:d.decision_forum||"",effective_date:d.effective_date?d.effective_date.slice(0,16):"",review_date:d.review_date?d.review_date.slice(0,16):"",expiration_date:d.expiration_date?d.expiration_date.slice(0,16):"",alternatives_considered:d.alternatives_considered||"",assumptions:d.assumptions||"",constraints:d.constraints||"",evidence_summary:d.evidence_summary||"",links:d.links?.length?d.links.map(l=>({entity_type:l.entity_type,entity_id:l.entity_id,relationship_type:l.relationship_type,label:l.label||"",is_primary:!!l.is_primary})):[{entity_type:"opportunity",entity_id:selectedOpp?.id||"",relationship_type:"related_to",label:"",is_primary:true}],reviews:d.reviews?.length?d.reviews.map(review=>({review_type:review.review_type,reviewer:review.reviewer||"",status:review.status,notes:review.notes||"",due_date:review.due_date?review.due_date.slice(0,16):"",reviewed_at:review.reviewed_at?review.reviewed_at.slice(0,16):""})):[{review_type:"governance_review",reviewer:"",status:"pending",notes:"",due_date:"",reviewed_at:""}]}); } else setDecisionForm(EMPTY_DECISION); }}
                style={{ border:isActive?"1px solid rgba(0,212,255,0.45)":"1px solid rgba(0,212,255,0.10)", background:isActive?"rgba(0,212,255,0.08)":"rgba(0,212,255,0.015)", padding:"10px 12px", borderRadius:3, cursor:"pointer" }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:3 }}>
                  <div style={{ flex:1, fontSize:11, color:"#c8dce8", fontWeight:700, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{d.title}</div>
                  <span style={{ fontSize:9, color:sClr(d.status||"draft"), letterSpacing:0.6, whiteSpace:"nowrap" }}>{(d.status||"draft").replace(/_/g," ").toUpperCase()}</span>
                  <button className="btn-icon" style={{ fontSize:8, padding:"3px 6px", color:"#ff7788", borderColor:"rgba(255,119,136,0.35)" }} onClick={(e)=>{ e.stopPropagation(); deleteDecision(d as unknown as DiscoveryItem); }}>DEL</button>
                </div>
                {isActive&&<div style={{ fontSize:8, letterSpacing:1.2, color:"#00d4ff" }}>{editingDecisionId?t("discovery.decide_editing_label"):t("discovery.decide_viewing_label")}{decisionPaginationLabel?` · ${decisionPaginationLabel}`:""}</div>}
                <div style={{ fontSize:9, color:"#7899b0" }}>{t("discovery.field_responsible")}: <span style={{ color:"#9cb3c7" }}>{d.owner||"—"}</span></div>
              </div>);
            })}
          </div>
          {(showDecisionForm||editingDecisionId||(decisions.length===0&&!viewingDecisionId)||(viewingDecisionId&&activeDecisionItem))&&(<>
            <div style={{ display:"grid", gap:12, maxHeight:"calc(100vh - 430px)", overflowY:"auto", paddingRight:8 }}>
              <Fld lbl={t("discovery.decide_field_title")}><input className="mod-input" value={decisionForm.title} onChange={e=>setDecisionForm(p=>({...p,title:e.target.value}))} /></Fld>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <Fld lbl={t("discovery.decide_field_status")}><select className="mod-select" value={decisionForm.status} onChange={e=>setDecisionForm(p=>({...p,status:e.target.value}))}>
                  {["draft","proposed","under_review","approved","rejected","implemented","deprecated","superseded","archived"].map((status)=><option key={status} value={status}>{t(`discovery.decide_status_${status}`,{defaultValue:status.replace(/_/g," ").toUpperCase()})}</option>)}
                </select></Fld>

                <Fld lbl={t("decisions.field_decision_type", { defaultValue:"Decision type" })}><select className="mod-select" value={decisionForm.decision_type} onChange={e=>setDecisionForm(p=>({...p,decision_type:e.target.value}))}>
                  {["strategic","tactical","operational","architecture","product","process","financial","compliance","technology"].map((type)=><option key={type} value={type}>{t(`decisions.decision_type_${type}`, { defaultValue:type.replace(/_/g," ").replace(/\b\w/g, c=>c.toUpperCase()) })}</option>)}
                </select></Fld>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
                <Fld lbl={t("decisions.field_priority", { defaultValue:"Priority" })}><select className="mod-select" value={decisionForm.priority} onChange={e=>setDecisionForm(p=>({...p,priority:e.target.value}))}>
                  {["low","medium","high","critical"].map((level)=><option key={level} value={level}>{t(`decisions.priority_${level}`, { defaultValue:level.replace(/\b\w/g, c=>c.toUpperCase()) })}</option>)}
                </select></Fld>
                <Fld lbl={t("decisions.field_impact_level", { defaultValue:"Impact level" })}><select className="mod-select" value={decisionForm.impact_level} onChange={e=>setDecisionForm(p=>({...p,impact_level:e.target.value}))}>
                  {["low","medium","high","critical"].map((level)=><option key={level} value={level}>{t(`decisions.priority_${level}`, { defaultValue:level.replace(/\b\w/g, c=>c.toUpperCase()) })}</option>)}
                </select></Fld>
                <Fld lbl={t("decisions.field_urgency", { defaultValue:"Urgency" })}><select className="mod-select" value={decisionForm.urgency} onChange={e=>setDecisionForm(p=>({...p,urgency:e.target.value}))}>
                  {["low","medium","high","critical"].map((level)=><option key={level} value={level}>{t(`decisions.priority_${level}`, { defaultValue:level.replace(/\b\w/g, c=>c.toUpperCase()) })}</option>)}
                </select></Fld>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:12 }}>
                <TextAreaField label={t("discovery.decide_field_context")} value={decisionForm.context} onChange={v=>setDecisionForm(p=>({...p,context:v}))} />
                <TextAreaField label={t("discovery.decide_field_decision")} value={decisionForm.decision} onChange={v=>setDecisionForm(p=>({...p,decision:v}))} />
                <TextAreaField label={t("decisions.field_consequences", { defaultValue:"Consequences" })} value={decisionForm.consequences} onChange={v=>setDecisionForm(p=>({...p,consequences:v}))} />
                <TextAreaField label={t("decisions.field_rationale", { defaultValue:"Rationale" })} value={decisionForm.rationale} onChange={v=>setDecisionForm(p=>({...p,rationale:v}))} />
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <Fld lbl={t("decisions.field_responsible", { defaultValue:"Responsible" })}><select className="mod-select" value={decisionForm.owner} onChange={e=>setDecisionForm(p=>({...p,owner:e.target.value}))}>
                  <option value="">{t("decisions.select_responsible", { defaultValue:"Select responsible" })}</option>
                  {decisionReviewerOptions.filter(r=>r.group==="stakeholder").length>0&&<optgroup label={t("decisions.reviewer_group_stakeholder", { defaultValue:"Stakeholders" })}>{decisionReviewerOptions.filter(r=>r.group==="stakeholder").map(r=><option key={r.id} value={r.name}>{r.name}</option>)}</optgroup>}
                  {decisionReviewerOptions.filter(r=>r.group==="team").length>0&&<optgroup label={t("decisions.reviewer_group_team", { defaultValue:"Team" })}>{decisionReviewerOptions.filter(r=>r.group==="team").map(r=><option key={r.id} value={r.name}>{r.name}</option>)}</optgroup>}
                </select></Fld>
                <Fld lbl={t("decisions.field_approver", { defaultValue:"Approver" })}><select className="mod-select" value={decisionForm.approver} onChange={e=>setDecisionForm(p=>({...p,approver:e.target.value}))}>
                  <option value="">{t("decisions.select_approver", { defaultValue:"Select approver" })}</option>
                  {decisionReviewerOptions.filter(r=>r.group==="stakeholder").length>0&&<optgroup label="Stakeholders">{decisionReviewerOptions.filter(r=>r.group==="stakeholder").map(r=><option key={r.id} value={r.name}>{r.name}</option>)}</optgroup>}
                  {decisionReviewerOptions.filter(r=>r.group==="team").length>0&&<optgroup label="Team">{decisionReviewerOptions.filter(r=>r.group==="team").map(r=><option key={r.id} value={r.name}>{r.name}</option>)}</optgroup>}
                </select></Fld>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
                <Fld lbl={t("decisions.field_decision_date", { defaultValue:"Decision date" })}><input className="mod-input" type="date" value={decisionForm.decision_date?decisionForm.decision_date.slice(0,10):""} onChange={e=>setDecisionForm(p=>({...p,decision_date:e.target.value}))} /></Fld>
                <Fld lbl={t("decisions.field_expiration_date", { defaultValue:"Expiration date" })}><input className="mod-input" type="date" value={decisionForm.expiration_date?decisionForm.expiration_date.slice(0,10):""} onChange={e=>setDecisionForm(p=>({...p,expiration_date:e.target.value}))} /></Fld>
                <Fld lbl={t("decisions.field_effective_date", { defaultValue:"Effective date" })}><input className="mod-input" type="date" value={decisionForm.effective_date?decisionForm.effective_date.slice(0,10):""} onChange={e=>setDecisionForm(p=>({...p,effective_date:e.target.value}))} /></Fld>
              </div>

              <TextAreaField label={t("decisions.field_alternatives_considered", { defaultValue:"Alternatives considered" })} value={decisionForm.alternatives_considered} onChange={v=>setDecisionForm(p=>({...p,alternatives_considered:v}))} />

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <TextAreaField label={t("decisions.field_assumptions", { defaultValue:"Assumptions" })} value={decisionForm.assumptions} onChange={v=>setDecisionForm(p=>({...p,assumptions:v}))} />
                <TextAreaField label={t("decisions.field_constraints", { defaultValue:"Constraints" })} value={decisionForm.constraints} onChange={v=>setDecisionForm(p=>({...p,constraints:v}))} />
              </div>

              <TextAreaField label={t("decisions.field_evidence_summary", { defaultValue:"Evidence summary" })} value={decisionForm.evidence_summary} onChange={v=>setDecisionForm(p=>({...p,evidence_summary:v}))} />

              <Fld lbl={t("decisions.field_links", { defaultValue:"Decision links" })}>
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  <div style={{ display:"flex", justifyContent:"flex-end" }}>
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={()=>{
                        setDecisionForm(prev=>({
                          ...prev,
                          links:[...prev.links, { entity_type:"business_case", entity_id:"", relationship_type:"supports", label:"", is_primary:false }]
                        }));
                      }}
                    >
                      {t("decisions.btn_add_link", { defaultValue:"+ Link" })}
                    </button>
                  </div>
                  {(decisionForm.links||[])
                    .filter(link=>!(link.entity_type==="opportunity" && !!link.is_primary))
                    .map((link, index)=>{
                    const availableEntityTypes = ["business_case","risk","stakeholder","intake","custom"];
                    const entityOptions = oppScopedLinkOptions[link.entity_type] || decisionLinkEntityOptions[link.entity_type] || [];
                    const relationshipOptions = (decisionLinkRelationshipOptions[link.entity_type] || ["related_to"]).filter((value, idx, arr)=>arr.indexOf(value)===idx);

                    return (
                      <div key={`${link.entity_type}-${index}-${link.entity_id}-${link.relationship_type}`} style={{ display:"grid", gridTemplateColumns:"1fr 1.2fr 1fr auto", gap:8 }}>
                        <select
                          className="mod-select"
                          value={link.entity_type}
                          disabled={link.entity_type==="opportunity" && !!link.is_primary}
                          onChange={e=>{
                            const nextType = e.target.value;
                            const nextRelationship = (decisionLinkRelationshipOptions[nextType] || ["related_to"])[0] || "related_to";
                            setDecisionForm(prev=>({
                              ...prev,
                              links:prev.links.map((current, currentIndex)=>currentIndex!==index ? current : {
                                ...current,
                                entity_type:nextType,
                                entity_id:"",
                                relationship_type:nextType==="opportunity" ? "origin" : nextRelationship,
                                label:"",
                              })
                            }));
                          }}
                        >
                          {availableEntityTypes.map(type=><option key={type} value={type}>{type.replace(/_/g," ").toUpperCase()}</option>)}
                        </select>

                        {link.entity_type==="custom" ? (
                          <input
                            className="mod-input"
                            value={link.label||""}
                            onChange={e=>{
                              const value = e.target.value;
                              setDecisionForm(prev=>({
                                ...prev,
                                links:prev.links.map((current, currentIndex)=>currentIndex!==index ? current : { ...current, label:value, entity_id:value })
                              }));
                            }}
                          />
                        ) : (
                        <select
                          className="mod-select"
                          value={link.entity_id}
                          onChange={e=>{
                              const entityId = e.target.value;
                              const selectedOption = entityOptions.find(option=>option.id===entityId);
                              setDecisionForm(prev=>({
                                ...prev,
                                links:prev.links.map((current, currentIndex)=>currentIndex!==index ? current : { ...current, entity_id:entityId, label:selectedOption?.label||current.label||"" })
                              }));
                            }}
                          >
                            <option value="">{t("decisions.select_linked_record", { defaultValue:"Select a record" })}</option>
                            {entityOptions.map(option=><option key={option.id} value={option.id}>{option.label}</option>)}
                          </select>
                        )}

                        <select
                          className="mod-select"
                          value={link.relationship_type}
                          onChange={e=>{
                            const relationship_type = e.target.value;
                            setDecisionForm(prev=>({
                              ...prev,
                              links:prev.links.map((current, currentIndex)=>currentIndex!==index ? current : { ...current, relationship_type })
                            }));
                          }}
                        >
                          {relationshipOptions.map(option=><option key={option} value={option}>{option.replace(/_/g," ").toUpperCase()}</option>)}
                        </select>

                        {link.entity_type==="opportunity" && !!link.is_primary ? (
                          <span style={{ fontSize:9, color:"#7899b0", alignSelf:"center" }}>{t("discovery.auto_label", { defaultValue:"Auto" })}</span>
                        ) : (
                          <button type="button" className="btn-icon btn-icon--danger" onClick={()=>setDecisionForm(prev=>({ ...prev, links:prev.links.filter((current, currentIndex)=>!(currentIndex===index && !(current.entity_type==="opportunity" && !!current.is_primary))) }))}>
                            DEL
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Fld>

              <Fld lbl={t("decisions.field_reviews", { defaultValue:"Decision reviews" })}>
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  <div style={{ display:"flex", justifyContent:"flex-end" }}>
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={()=>setDecisionForm(prev=>({
                        ...prev,
                        reviews:[...(prev.reviews||[]), { review_type:"governance_review", reviewer:"", status:"pending", notes:"", due_date:"", reviewed_at:"" }]
                      }))}
                    >
                      {t("decisions.btn_add_review", { defaultValue:"+ Review" })}
                    </button>
                  </div>
                  {(decisionForm.reviews||[]).map((review, index)=>(
                    <div key={`${review.review_type}-${index}`} style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1.2fr auto", gap:8 }}>
                      <select
                        className="mod-select"
                        value={review.review_type}
                        onChange={e=>setDecisionForm(prev=>({
                          ...prev,
                          reviews:(prev.reviews||[]).map((current, currentIndex)=>currentIndex!==index ? current : { ...current, review_type:e.target.value })
                        }))}
                      >
                        {REVIEW_TYPES.map(type=><option key={type} value={type}>{type.replace(/_/g," ").toUpperCase()}</option>)}
                      </select>

                      <select
                        className="mod-select"
                        value={review.reviewer||""}
                        onChange={e=>setDecisionForm(prev=>({
                          ...prev,
                          reviews:(prev.reviews||[]).map((current, currentIndex)=>currentIndex!==index ? current : { ...current, reviewer:e.target.value })
                        }))}
                      >
                        <option value="">{t("decisions.select_reviewer", { defaultValue:"Select reviewer" })}</option>
                        {decisionReviewerOptions.filter(r=>r.group==="stakeholder").length>0&&(
                          <optgroup label={t("decisions.reviewer_group_stakeholder", { defaultValue:"Stakeholders" })}>
                            {decisionReviewerOptions.filter(r=>r.group==="stakeholder").map(r=><option key={r.id} value={r.name}>{r.name}</option>)}
                          </optgroup>
                        )}
                        {decisionReviewerOptions.filter(r=>r.group==="team").length>0&&(
                          <optgroup label={t("decisions.reviewer_group_team", { defaultValue:"Team" })}>
                            {decisionReviewerOptions.filter(r=>r.group==="team").map(r=><option key={r.id} value={r.name}>{r.name}</option>)}
                          </optgroup>
                        )}
                      </select>

                      <select
                        className="mod-select"
                        value={review.status}
                        onChange={e=>setDecisionForm(prev=>({
                          ...prev,
                          reviews:(prev.reviews||[]).map((current, currentIndex)=>currentIndex!==index ? current : { ...current, status:e.target.value })
                        }))}
                      >
                        {REVIEW_STATUSES.map(status=><option key={status} value={status}>{status.replace(/_/g," ").toUpperCase()}</option>)}
                      </select>

                      <input
                        className="mod-input"
                        type="datetime-local"
                        value={review.due_date||""}
                        onChange={e=>setDecisionForm(prev=>({
                          ...prev,
                          reviews:(prev.reviews||[]).map((current, currentIndex)=>currentIndex!==index ? current : { ...current, due_date:e.target.value })
                        }))}
                      />

                      <button
                        type="button"
                        className="btn-icon btn-icon--danger"
                        onClick={()=>setDecisionForm(prev=>({
                          ...prev,
                          reviews:(prev.reviews||[]).filter((_, currentIndex)=>currentIndex!==index)
                        }))}
                      >
                        DEL
                      </button>
                    </div>
                  ))}
                </div>
              </Fld>
            </div>
            <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12 }}>
              <button className="btn-save" onClick={viewingDecisionId&&!editingDecisionId?updateDecision:(editingDecisionId?updateDecision:saveDecision)} disabled={viewingDecisionId&&!editingDecisionId?!decisionDirty:false}>
                {viewingDecisionId&&!editingDecisionId?t("discovery.btn_save"):(editingDecisionId?t("discovery.decide_btn_update"):t("discovery.decide_btn_register"))}
              </button>
            </div>
          </>)}
        </StageSection>
      );
    }

    return (
      <StageSection title={t("discovery.promotion_gate_label")} subtitle={t("discovery.promotion_gate_stage_subtitle")}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <TextAreaField label={t("project_charter_field_project_name", { defaultValue:"Project name" })} value={projectCharterForm.project_name} onChange={v=>setProjectCharterForm(p=>({ ...p, project_name:v }))} minHeight={44} />
          <Fld lbl={t("field_status", { defaultValue:"Status" })}><select className="mod-select" value={projectCharterForm.status} onChange={e=>setProjectCharterForm(p=>({ ...p, status:e.target.value }))}><option value="draft">{t("status_draft", { defaultValue:"Draft" })}</option><option value="under_review">{t("status_under_review", { defaultValue:"Under review" })}</option><option value="approved">{t("status_approved", { defaultValue:"Approved" })}</option><option value="archived">{t("status_archived", { defaultValue:"Archived" })}</option></select></Fld>
          <TextAreaField label={t("project_charter_field_project_purpose", { defaultValue:"Project purpose" })} value={projectCharterForm.project_purpose} onChange={v=>setProjectCharterForm(p=>({ ...p, project_purpose:v }))} />
          <TextAreaField label={t("project_charter_field_problem_statement", { defaultValue:"Problem statement" })} value={projectCharterForm.problem_statement} onChange={v=>setProjectCharterForm(p=>({ ...p, problem_statement:v }))} />
          <TextAreaField label={t("project_charter_field_business_objective", { defaultValue:"Business objective" })} value={projectCharterForm.business_objective} onChange={v=>setProjectCharterForm(p=>({ ...p, business_objective:v }))} />
          <TextAreaField label={t("project_charter_field_objectives", { defaultValue:"Objectives" })} value={projectCharterForm.objectives} onChange={v=>setProjectCharterForm(p=>({ ...p, objectives:v }))} />
          <TextAreaField label={t("project_charter_field_expected_outcomes", { defaultValue:"Expected outcomes" })} value={projectCharterForm.expected_outcomes} onChange={v=>setProjectCharterForm(p=>({ ...p, expected_outcomes:v }))} />
          <TextAreaField label={t("project_charter_field_scope_in", { defaultValue:"Scope in" })} value={projectCharterForm.scope_in} onChange={v=>setProjectCharterForm(p=>({ ...p, scope_in:v }))} />
          <TextAreaField label={t("project_charter_field_scope_out", { defaultValue:"Scope out" })} value={projectCharterForm.scope_out} onChange={v=>setProjectCharterForm(p=>({ ...p, scope_out:v }))} />
          <TextAreaField label={t("project_charter_field_out_of_scope", { defaultValue:"Out of scope" })} value={projectCharterForm.out_of_scope} onChange={v=>setProjectCharterForm(p=>({ ...p, out_of_scope:v }))} />
          <TextAreaField label={t("project_charter_field_impacted_stakeholders", { defaultValue:"Impacted stakeholders" })} value={projectCharterForm.impacted_stakeholders} onChange={v=>setProjectCharterForm(p=>({ ...p, impacted_stakeholders:v }))} />
          <TextAreaField label={t("project_charter_field_success_criteria", { defaultValue:"Success criteria" })} value={projectCharterForm.success_criteria} onChange={v=>setProjectCharterForm(p=>({ ...p, success_criteria:v }))} />
          <TextAreaField label={t("project_charter_field_success_measures", { defaultValue:"Success measures" })} value={projectCharterForm.success_measures} onChange={v=>setProjectCharterForm(p=>({ ...p, success_measures:v }))} />
          <TextAreaField label={t("project_charter_field_high_level_requirements", { defaultValue:"High level requirements" })} value={projectCharterForm.high_level_requirements} onChange={v=>setProjectCharterForm(p=>({ ...p, high_level_requirements:v }))} />
          <TextAreaField label={t("project_charter_field_major_deliverables", { defaultValue:"Major deliverables" })} value={projectCharterForm.major_deliverables} onChange={v=>setProjectCharterForm(p=>({ ...p, major_deliverables:v }))} />
          <TextAreaField label={t("project_charter_field_high_level_timeline", { defaultValue:"High level timeline" })} value={projectCharterForm.high_level_timeline} onChange={v=>setProjectCharterForm(p=>({ ...p, high_level_timeline:v }))} />
          <TextAreaField label={t("project_charter_field_execution_approach", { defaultValue:"Execution approach" })} value={projectCharterForm.execution_approach} onChange={v=>setProjectCharterForm(p=>({ ...p, execution_approach:v }))} />
          <TextAreaField label={t("project_charter_field_budget_summary", { defaultValue:"Budget summary" })} value={projectCharterForm.budget_summary} onChange={v=>setProjectCharterForm(p=>({ ...p, budget_summary:v }))} />
          <TextAreaField label={t("project_charter_field_risks_summary", { defaultValue:"Risks summary" })} value={projectCharterForm.risks_summary} onChange={v=>setProjectCharterForm(p=>({ ...p, risks_summary:v }))} />
          <TextAreaField label={t("project_charter_field_key_dependencies", { defaultValue:"Key dependencies" })} value={projectCharterForm.key_dependencies} onChange={v=>setProjectCharterForm(p=>({ ...p, key_dependencies:v }))} />
          <TextAreaField label={t("project_charter_field_key_restrictions", { defaultValue:"Key restrictions" })} value={projectCharterForm.key_restrictions} onChange={v=>setProjectCharterForm(p=>({ ...p, key_restrictions:v }))} />
          <TextAreaField label={t("project_charter_field_assumptions_constraints", { defaultValue:"Assumptions & constraints" })} value={projectCharterForm.assumptions_constraints} onChange={v=>setProjectCharterForm(p=>({ ...p, assumptions_constraints:v }))} />
          <TextAreaField label={t("project_charter_field_sponsor_name", { defaultValue:"Sponsor name" })} value={projectCharterForm.sponsor_name} onChange={v=>setProjectCharterForm(p=>({ ...p, sponsor_name:v }))} minHeight={44} />
          <TextAreaField label={t("project_charter_field_project_manager_name", { defaultValue:"Project manager name" })} value={projectCharterForm.project_manager_name} onChange={v=>setProjectCharterForm(p=>({ ...p, project_manager_name:v }))} minHeight={44} />
        </div>
        <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12 }}>
          <button className="btn-save" onClick={saveProjectCharter} disabled={!charterHasRequiredFields}>
            {projectCharter ? "UPDATE PROJECT CHARTER" : "CREATE PROJECT CHARTER"}
          </button>
        </div>
        <div style={{ marginTop:16, paddingTop:14, borderTop:"1px solid rgba(0,212,255,0.12)" }}>
          <div style={{ fontSize:9,color:"#00d4ff",letterSpacing:2,marginBottom:10 }}>{t("discovery.promotion_gate_formalize_initiative", { defaultValue:"Formalize initiative" })}</div>
          {hasIntakeOrigin(selectedOpp) && (
            <div style={{ display:"flex",alignItems:"flex-start",gap:8,padding:"8px 10px",background:"rgba(139,92,246,0.06)",border:"1px solid rgba(139,92,246,0.3)",borderRadius:3,marginBottom:10 }}>
              <span style={{ fontSize:11,color:"#8b5cf6",flexShrink:0 }}>⟲</span>
              <div>
                <div style={{ fontSize:10,color:"#c084fc",marginBottom:2 }}>ORIGEM: INTAKE ADO</div>
                <div style={{ fontSize:11,color:"#7899b0",lineHeight:1.5 }}>Ao formalizar, o intake será convertido para Iniciativa no ADO via sincronização automática.</div>
              </div>
            </div>
          )}
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,padding:"10px 12px",background:"rgba(0,212,255,0.03)",border:"1px solid rgba(0,212,255,0.12)",borderRadius:3 }}>
            <div style={{ fontSize:11,color:canPromote?"#c8dce8":"#7899b0",lineHeight:1.5 }}>
              {!canPromote&&!promotionGateIsBlocked?(!projectCharter?"⚠ Salve o Lean Project Charter antes de formalizar.":"⚠ Preencha Nome, Objetivo de Negócio, Escopo In e Critério de Sucesso no Lean Project Charter."):"Ao formalizar, a oportunidade será promovida a iniciativa e estará pronta para a fase de Definição."}
            </div>
            <button className="btn-save" onClick={forwardToRoadmap} disabled={!canPromote}
              style={canPromote?{ background:"rgba(0,255,136,0.12)",border:"1px solid rgba(0,255,136,0.5)",color:"#00ff88",whiteSpace:"nowrap" }:{ whiteSpace:"nowrap" }}>
              FORMALIZAR INICIATIVA →
            </button>
          </div>
        </div>
      </StageSection>
    );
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
              {hasIntakeOrigin(selectedOpp) && <span style={{ fontSize:8, letterSpacing:1, padding:"1px 5px", border:"1px solid rgba(139,92,246,0.4)", color:"#8b5cf6", background:"rgba(139,92,246,0.08)" }}>{t("discovery.via_intake_badge", { defaultValue:"Via intake" })}</span>}
            </div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button className="btn-cancel" onClick={()=>navigate("/modules/discovery")}>{t("discovery.back_button")}</button>
          </div>
        </div>

        <div style={{ display:"flex", gap:0, marginBottom:20, borderBottom:"1px solid rgba(0,212,255,0.12)" }}>
          <button style={tabBtnStyle(mainTab==="opportunity")} onClick={()=>setMainTab("opportunity")}>◎ {t("discovery.tab_opportunity")}</button>
          <button style={tabBtnStyle(mainTab==="journey")} onClick={()=>setMainTab("journey")}>◈ {t("discovery.tab_journey")}</button>
        </div>

        {mainTab==="opportunity" && (
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3, minmax(0,1fr))", gap:10 }}>
              <SummaryCard
                label={t("discovery.entry_label")}
                value={
                  hasIntakeOrigin(selectedOpp)
                    ? "INTAKE"
                    : (selectedOpp.source_type
                        ? t(`discovery.source_type_${selectedOpp.source_type}`, {
                            defaultValue: selectedOpp.source_type.replace(/_/g, " ").toUpperCase(),
                          })
                        : "—")
                }
              />
              <SummaryCard label={t("discovery.current_stage_label")} value={formatStageLabel(t, JOURNEY_STAGE_TO_VIEW[currentStage])} />
              <SummaryCard label={t("discovery.readiness_label")} value={readiness.replace(/_/g," ").toUpperCase()} />
            </div>

            <div style={{ position:"relative", border:`1px solid ${bdr}`, borderRadius:3, background:"rgba(0,212,255,0.01)" }}>
              <div style={{ overflowY:"auto", maxHeight:"calc(100vh - 340px)", padding:"0 4px 72px 0", display:"flex", flexDirection:"column", gap:14 }}>
                <StageSection title={t("discovery.sources_title")} subtitle={t("discovery.assess_sources_subtitle")}>
                  <TabSources oppId={selectedOpp.id} sources={sources} onReload={reloadAssessData} saveRef={sourceSaveRef} />
                </StageSection>

                <StageSection title={t("discovery.opportunity_details_title")} subtitle={t("discovery.opportunity_details_subtitle")}>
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
                const isSkipped = !!phaseSkips[stage];
                return (
                  <button key={stage} onClick={()=>setViewStage(stage)} style={{
                    fontSize:9, padding:"8px 6px", display:"flex", alignItems:"center", justifyContent:"center", gap:6,
                    background:viewStage===stage?"#1a4a6b":"transparent",
                    border:`1px solid ${viewStage===stage?"#2d7aad":isSkipped?"rgba(255,153,0,0.3)":"rgba(0,212,255,0.2)"}`,
                    color:viewStage===stage?"#e0f0ff":isSkipped?"#ff9900":"#c8dce8",
                    fontWeight:viewStage===stage?700:400,
                    cursor:"pointer", letterSpacing:1, fontFamily:"var(--font-mono,monospace)", borderRadius:2, transition:"background 0.15s",
                    opacity:isSkipped&&viewStage!==stage?0.65:1,
                  }}>
                    <span style={{ textDecoration:isSkipped&&viewStage!==stage?"line-through":"none" }}>{formatStageLabel(t, stage)}</span>
                    {isSkipped
                      ? <span title="Phase marked as not required" style={{ width:6, height:6, borderRadius:"50%", background:"#ff9900", boxShadow:"0 0 4px #ff990088" }} />
                      : <span style={{ width:6, height:6, borderRadius:"50%", background:getTabIndicatorColor(activeLed as TabStatus|undefined), boxShadow:activeLed==="complete"?"0 0 4px #00ff88":activeLed==="partial"?"0 0 4px #ff9900":"none" }} />
                    }
                  </button>
                );
              })}
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16, padding:"10px 14px", borderRadius:3, background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderLeft:"3px solid rgba(0,212,255,0.4)" }}>
              <span style={{ fontSize:14, color:"rgba(0,212,255,0.6)", flexShrink:0 }}>ℹ</span>
              <span style={{ flex:1, fontSize:11, color:"#7899b0", lineHeight:1.6 }}>{mainTab==="journey" && viewStage==="discover" ? t(`discovery.tab_hint_${activeDiscoverSection}`, { defaultValue:t(`discovery.tab_hint_${viewStage}`,{defaultValue:""}) }) : t(`discovery.tab_hint_${viewStage}`,{defaultValue:""})}</span>
              {viewStage === "discover" ? (
                !phaseSkips.discover && (
                  <button
                    onClick={()=>{ setSkipModal({ phase:"discover", mode:"skip" }); setSkipReason(""); }}
                    title="Mark discover as not required for this opportunity"
                    style={{ background:"transparent", border:"1px solid rgba(120,153,176,0.4)", color:"#7899b0", fontFamily:"var(--font-mono,monospace)", fontSize:9, letterSpacing:1, padding:"4px 12px", cursor:"pointer", borderRadius:2, display:"flex", alignItems:"center", gap:5, flexShrink:0 }}
                  >
                    {t("discovery.phase_skip_btn_not_required")} · {t("discovery.group_discover", { defaultValue:"DISCOVER" })}
                  </button>
                )
              ) : (
                !phaseSkips[viewStage] && (
                  <button
                    onClick={()=>{ setSkipModal({ phase:viewStage, mode:"skip" }); setSkipReason(""); }}
                    title="Mark this phase as not required for this opportunity"
                    style={{ background:"transparent", border:"1px solid rgba(120,153,176,0.4)", color:"#7899b0", fontFamily:"var(--font-mono,monospace)", fontSize:9, letterSpacing:1, padding:"4px 12px", cursor:"pointer", borderRadius:2, display:"flex", alignItems:"center", gap:5, flexShrink:0 }}
                  >
                    {t("discovery.phase_skip_btn_not_required")}
                  </button>
                )
              )}
            </div>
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

        {skipModal && (
          <div className="mod-overlay" onClick={()=>setSkipModal(null)}>
            <div className="mod-modal" style={{ maxWidth:480 }} onClick={e=>e.stopPropagation()}>
              <div className="mod-modal__header">
                <div>
                  <span className="mod-modal__eyebrow">{t("discovery.phase_management_eyebrow")}</span>
                  <h3 className="mod-modal__title">
                    {skipModal.mode==="skip" ? t("discovery.phase_skip_title") : t("discovery.phase_revert_title")}
                  </h3>
                </div>
                <button className="mod-modal__close" onClick={()=>setSkipModal(null)}>✕</button>
              </div>
              <div className="mod-modal__body">
                <div style={{ fontSize:11, color:"#7899b0", lineHeight:1.6, marginBottom:14 }}>
                  {skipModal.mode==="skip"
                    ? `The phase "${formatStageLabel(t, skipModal.phase as ViewStage)}" will be marked as not required for this opportunity. It will appear visually dimmed in the journey, and you can revert this at any time.`
                    : `The phase "${formatStageLabel(t, skipModal.phase as ViewStage)}" will be restored as required. The team will need to complete it before moving forward.`
                  }
                </div>
                {skipModal.mode==="skip" && (
                  <div className="mod-field">
                    <label className="mod-field__label">{t("discovery.phase_skip_reason")}</label>
                    <textarea
                      className="mod-textarea"
                      style={{ minHeight:64 }}
                      value={skipReason}
                      placeholder={t("discovery.phase_skip_reason_placeholder")}
                      onChange={e=>setSkipReason(e.target.value)}
                    />
                  </div>
                )}
              </div>
              <div className="mod-modal__footer">
                <button className="btn-cancel" onClick={()=>setSkipModal(null)}>{t("discovery.btn_cancel")}</button>
                <button
                  className="btn-save"
                  disabled={skipSaving}
                  style={skipModal.mode==="revert" ? { background:"rgba(255,70,100,0.12)", border:"1px solid rgba(255,70,100,0.4)", color:"#ff7788" } : {}}
                  onClick={async()=>{
                    if(!selectedOpp) return;
                    setSkipSaving(true);
                    try{
                      if(skipModal.mode==="skip"){
                        await apiPost(`/opportunities/opportunities/${selectedOpp.id}/phase-skips`, { phase:skipModal.phase, reason:skipReason||null });
                      } else {
                        await apiDelete(`/opportunities/opportunities/${selectedOpp.id}/phase-skips/${skipModal.phase}`);
                      }
                      await reloadPhaseSkips();
                      setSkipModal(null);
                    }catch{
                      setError(t("discovery.err_save"));
                    }finally{
                      setSkipSaving(false);
                    }
                  }}
                >
                  {skipSaving ? t("discovery.btn_saving") : (skipModal.mode==="skip" ? t("discovery.phase_skip_confirm") : t("discovery.phase_revert_confirm"))}
                </button>
              </div>
            </div>
          </div>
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
          {productId&&<button className="btn-add" onClick={openNewOpp}>{t("discovery.btn_new_opp")}</button>}
        </div>
      </div>
      {error&&<div className="mod-error">⚠ {error}</div>}
      {!productId&&<div className="mod-empty"><div className="mod-empty__icon">◎</div><div className="mod-empty__title">{t("discovery.no_product")}</div></div>}

      {productId&&opps.length===0&&(
        <div className="mod-empty"><div className="mod-empty__icon">◎</div><div className="mod-empty__title">{t("discovery.sidebar_empty")}</div><div className="mod-empty__sub">{t("discovery.sidebar_empty_sub")}</div></div>
      )}
      {productId&&opps.length>0&&(
        <div>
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
                    <td style={{ color:"#7899b0", fontSize:10, textAlign:"center", wordBreak:"break-word" }}>
                      {o.source_type
                        ? t(`discovery.source_type_${o.source_type}`, { defaultValue:o.source_type.replace(/_/g," ").toUpperCase() })
                        : (o.origin ? t(`discovery.origin_${o.origin}`, { defaultValue:o.origin }) : "—")}
                    </td>
                    <td style={{ whiteSpace:"nowrap", textAlign:"center" }}><span style={{ fontSize:9, letterSpacing:1, padding:"2px 7px", borderRadius:2, border:`1px solid ${statusColor(getDisplayedJourneyStage(o) ?? "discover")}44`, color:statusColor(getDisplayedJourneyStage(o) ?? "discover"), background:`${statusColor(getDisplayedJourneyStage(o) ?? "discover")}0d` }}>{formatStageLabel(t, JOURNEY_STAGE_TO_VIEW[getDisplayedJourneyStage(o)])}</span></td>
                    <td style={{ whiteSpace:"nowrap", textAlign:"center" }}><span style={{ fontSize:9, letterSpacing:1, padding:"2px 7px", borderRadius:2, border:`1px solid ${statusColor(o.lifecycle_status ?? "active")}44`, color:statusColor(o.lifecycle_status ?? "active"), background:`${statusColor(o.lifecycle_status ?? "active")}0d` }}>{(o.lifecycle_status ?? "active").replace(/_/g," ").toUpperCase()}</span></td>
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
