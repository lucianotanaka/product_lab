import { useEffect, useState, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import ModuleLayout from "../../../shared/components/ModuleLayout";
import { useAuth } from "../../../contexts/AuthContext";
import { apiGet, apiPost, apiPatch, apiPut, apiDelete } from "../../../shared/services/api";
import { OpportunityDiscover } from "./OpportunityDiscover";
import { OpportunityEvaluate } from "./OpportunityEvaluate";
import { OpportunityDecide } from "./OpportunityDecide";
import { OpportunityPromotionGate } from "./OpportunityPromotionGate";
import type { OpportunityBusinessCaseForm } from "./OpportunityEvaluate";
import type { DecisionFormState, LinkEntityOption } from "./OpportunityDecide";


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
interface OppDecisionLink {
  id?:string;
  entity_type:string;
  entity_id:string;
  relationship_type:string;
  label:string;
  is_primary:boolean;
}

interface OppDecisionReview {
  id?:string;
  review_type:string;
  reviewer:string;
  status:string;
  notes:string;
  due_date:string;
  reviewed_at:string;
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
interface Opp { id:string; product_id:number; title:string; description?:string; origin?:string; source_type?:string; source_system?:string; external_reference?:string; external_url?:string; requester_reference?:string; requester_name?:string; sponsor_reference?:string; sponsor_name?:string; received_at?:string; original_context?:string; impacted_area_id?:number; impacted_area_name?:string; impacted_areas?:OppArea[]; responsible_po_id?:number; responsible_name?:string; identified_at?:string; status:string; journey_stage?:string; lifecycle_status?:string; priority:number; primary_source?:OppSource|null; latest_assessment?:OppAssessmentSummary|null; created_at:string; updated_at:string; }
interface BizArea { id:number; area_name:string; area_type:string; }
interface OppStakeholder {
  stakeholder_id:number;
  full_name:string;
  position_title?:string;
  products?: Array<{ product_id:number; role?:string|null }>;
}
interface TeamMemberProduct { id:number; member_id:number; product_id:number; role?:string|null; start_date?:string; end_date?:string; is_active:boolean; }
interface TeamMember { member_id:number; full_name:string; email?:string; resource_type:string; department?:string; company?:string; is_active:boolean; products?:TeamMemberProduct[]; }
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
interface DiscoveryItem { id:string; title?:string; name?:string; content?:string; description?:string; summary?:string; hypothesis?:string; metric_name?:string; metric?:string; idea?:string; insight?:string; status?:string; priority?:number; frequency?:string; created_at?:string; linked_risks?:LinkedRiskItem[]; }
interface JTBDDisplayItem extends DiscoveryItem { title?:string; status?:string; description?:string; }
interface ResearchTemplateSummary { id:string; research_type:string; name:string; description?:string|null; objective?:string|null; when_to_use?:string|null; expected_outputs?:string|null; opening_script?:string|null; reference?:string|null; version?:string; is_active?:boolean; sort_order?:number; }
interface ResearchAnswerOut { id:string; research_id:string; question_id?:string|null; custom_question?:string|null; answer?:string|null; status:string; section?:string|null; question_text?:string|null; hint?:string|null; question_type?:string|null; sort_order?:number|null; }
interface VpcCanvasSummary { id:string; name:string; description?:string; opportunity_id?:string|null; created_at?:string; }
interface PhaseSkipOut { id:string; phase:string; skipped_at:string; skipped_by?:string|null; reason?:string|null; }

const ORIGIN_KEYS = ["intake","customer_feedback","internal_analysis","market_research","stakeholder_request","support_tickets","competitive_analysis","data_analysis","team_suggestion","regulatory_compliance","user_interview","nps_survey","other"] as const;
const EMPTY_BUSINESS_CASE = { title:"", executive_summary:"", problem_statement:"", current_scenario:"", proposed_solution:"", expected_benefits:"", strategic_alignment:"", financial_impact:"", estimated_cost:"", estimated_effort:"", risks_summary:"", dependencies_summary:"", assumptions:"", constraints:"", go_no_go_recommendation:"", success_metrics:"", baseline:"", target_outcome:"", alternatives_considered:"", recommended_option:"", why_this_option:"", consequence_of_inaction:"", cost_of_delay:"", key_stakeholders:"", critical_dependencies:"", dependency_readiness:"", risk_mitigation_plan:"", contingency_plan:"", implementation_horizon:"", time_to_value:"", decision_rationale:"", evidence_strength:"", confidence_level:"", owner_name:"", sponsor_name:"", status:"draft" };
const EMPTY_PROJECT_CHARTER = { business_case_id:"", roadmap_item_id:"", project_name:"", project_purpose:"", problem_statement:"", business_objective:"", objectives:"", expected_outcomes:"", scope_in:"", scope_out:"", out_of_scope:"", impacted_stakeholders:"", success_criteria:"", success_measures:"", high_level_requirements:"", major_deliverables:"", high_level_timeline:"", execution_approach:"", budget_summary:"", risks_summary:"", key_dependencies:"", key_restrictions:"", assumptions_constraints:"", sponsor_name:"", project_manager_name:"", status:"draft", charter_completion_status:"draft" };
const EMPTY_DECISION: DecisionFormState = {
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
const EMPTY_JTBD_FORM = { name:"", description:"", job_type:"functional", priority:3, frequency:"", context:"", expected_result:"", impacted_area_id:"" };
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
function normalizeTemplateSection(section?:string | null) {
  if (section === "before" || section === "after") return section;
  return "during";
}

function toDateInputValue(value?: string | null) {
  if (!value) return "";
  const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

function toDateTimeLocalInputValue(value?: string | null) {
  if (!value) return "";
  const normalized = value.trim().replace(" ", "T");
  const match = normalized.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/);
  return match ? match[1] : "";
}
export type JourneyStage = "discover" | "evaluate" | "decide";
export type ViewStage = "discover" | "evaluate" | "decide" | "promotion_gate";
export type DiscoverSection = "understand" | "learn" | "explore" | "experiment" | "validate";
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
  jtbdItems: DiscoveryItem[];
  researchItems: DiscoveryItem[];
  insightItems: DiscoveryItem[];
  solutionItems: DiscoveryItem[];
  assumptionItems: DiscoveryItem[];
  experimentItems: DiscoveryItem[];
  metricItems: DiscoveryItem[];
}) {
  const {
    selectedOpp,
    businessCase,
    problemStatement,
    decisions,
    jtbdItems,
    researchItems,
    insightItems,
    solutionItems,
    assumptionItems,
    experimentItems,
    metricItems,
  } = params;

  const approvedDecision = decisions.find(d => d.status === "approved" || d.status === "implemented");

  const decisionSummary = [approvedDecision?.title, approvedDecision?.decision]
    .filter(hasMeaningfulText)
    .join("\n");

  const jtbdLines = jtbdItems
    .map(item => [
      item.description,
      (item as unknown as { context?: string }).context,
      (item as unknown as { expected_result?: string }).expected_result,
    ].filter(hasMeaningfulText).join(" | "))
    .filter(hasMeaningfulText);

  const researchSummaryLines = researchItems
    .map(item => [
      item.summary,
      (item as unknown as { objective?: string }).objective,
      (item as unknown as { findings?: string }).findings,
    ].filter(hasMeaningfulText).join(" | "))
    .filter(hasMeaningfulText);

  const insightLines = insightItems
    .map(item => item.insight || item.title || item.description || "")
    .filter(hasMeaningfulText);

  const solutionIdeaLines = solutionItems
    .map(item => item.idea || item.title || "")
    .filter(hasMeaningfulText);

  const solutionBenefitLines = solutionItems
    .map(item => (item as unknown as { expected_benefit?: string }).expected_benefit || "")
    .filter(hasMeaningfulText);

  const solutionDependencyLines = solutionItems
    .map(item => (item as unknown as { dependencies?: string }).dependencies || "")
    .filter(hasMeaningfulText);

  const assumptionLines = assumptionItems
    .map(item => item.hypothesis || item.title || "")
    .filter(hasMeaningfulText);

  const experimentLines = experimentItems
    .map(item => [
      (item as unknown as { method?: string }).method,
      (item as unknown as { success_criteria?: string }).success_criteria,
      (item as unknown as { next_action?: string }).next_action,
      (item as unknown as { conclusion?: string }).conclusion,
    ].filter(hasMeaningfulText).join(" | "))
    .filter(hasMeaningfulText);

  const metricLines = metricItems
    .map(item => [
      item.metric || item.metric_name || item.title || "",
      (item as unknown as { target?: string }).target || "",
      (item as unknown as { baseline?: string }).baseline || "",
      (item as unknown as { responsible?: string }).responsible || "",
    ].filter(hasMeaningfulText).join(" | "))
    .filter(hasMeaningfulText);

  const linkedRiskLines = solutionItems
    .flatMap(item => (item.linked_risks ?? []).map(risk => risk.title || risk.description || ""))
    .filter(hasMeaningfulText);

  const uniqueRiskLines = Array.from(new Set(linkedRiskLines));

  const impactedStakeholderLines = [
    businessCase?.key_stakeholders,
    problemStatement?.who_is_affected,
    ...insightLines,
  ].filter(hasMeaningfulText);

  return {
    project_name: selectedOpp?.title ?? "",
    project_purpose: [
      businessCase?.executive_summary,
      problemStatement?.observed_problem,
      insightLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    problem_statement: [
      businessCase?.problem_statement,
      problemStatement?.observed_problem,
      problemStatement?.current_impact,
    ].filter(hasMeaningfulText).join("\n\n"),
    business_objective: [
      businessCase?.go_no_go_recommendation,
      businessCase?.expected_benefits,
      approvedDecision?.decision,
      solutionBenefitLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    objectives: [
      businessCase?.success_metrics,
      jtbdLines.join("\n"),
      researchSummaryLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    expected_outcomes: [
      businessCase?.expected_benefits,
      businessCase?.target_outcome,
      solutionBenefitLines.join("\n"),
      metricLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    scope_in: [
      businessCase?.proposed_solution,
      solutionIdeaLines.join("\n"),
      decisionSummary,
    ].filter(hasMeaningfulText).join("\n\n"),
    scope_out: [
      businessCase?.constraints,
      problemStatement?.consequence_of_inaction,
    ].filter(hasMeaningfulText).join("\n\n"),
    out_of_scope: [
      businessCase?.alternatives_considered,
    ].filter(hasMeaningfulText).join("\n\n"),
    impacted_stakeholders: impactedStakeholderLines.join("\n"),
    success_criteria: [
      businessCase?.target_outcome,
      businessCase?.success_metrics,
      experimentLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    success_measures: [
      businessCase?.success_metrics,
      businessCase?.baseline,
      metricLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    high_level_requirements: [
      businessCase?.critical_dependencies,
      jtbdLines.join("\n"),
      solutionIdeaLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    major_deliverables: [
      decisionSummary,
      solutionIdeaLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    high_level_timeline: [
      businessCase?.implementation_horizon,
      businessCase?.time_to_value,
      experimentLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    execution_approach: [
      businessCase?.recommended_option,
      businessCase?.why_this_option,
      researchSummaryLines.join("\n"),
      experimentLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    budget_summary: [
      businessCase?.estimated_cost,
      businessCase?.estimated_effort,
      businessCase?.financial_impact,
      businessCase?.cost_of_delay,
    ].filter(hasMeaningfulText).join("\n\n"),
    risks_summary: [
      businessCase?.risks_summary,
      uniqueRiskLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    key_dependencies: [
      businessCase?.dependencies_summary,
      businessCase?.critical_dependencies,
      solutionDependencyLines.join("\n"),
    ].filter(hasMeaningfulText).join("\n\n"),
    key_restrictions: [
      businessCase?.constraints,
    ].filter(hasMeaningfulText).join("\n\n"),
    assumptions_constraints: [
      businessCase?.assumptions,
      assumptionLines.join("\n"),
      problemStatement?.consequence_of_inaction,
    ].filter(hasMeaningfulText).join("\n\n"),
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
  const [form, setForm] = useState({ title:opp.title, description:opp.description??"", origin:opp.origin??"", impacted_area_id:opp.impacted_area_id?String(opp.impacted_area_id):"", responsible_po_id:opp.responsible_po_id?String(opp.responsible_po_id):"", identified_at:toDateInputValue(opp.identified_at), status:opp.status, priority:opp.priority });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const poOptions = oppStakeholders;

  const save = async () => {
    if (!form.title.trim()) return;
    setSaving(true); setErr("");
    const body = { ...form, identified_at:form.identified_at||null, description:form.description||null, origin:form.origin||null, impacted_area_id:form.impacted_area_id?Number(form.impacted_area_id):null, responsible_po_id:form.responsible_po_id?Number(form.responsible_po_id):null };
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
      <Fld lbl={t("discovery.field_title")} info={t("discovery.field_title_info_body","Informe um título curto, claro e orientado ao problema ou oportunidade identificada.")}><input className="mod-input" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} /></Fld>
      <Fld lbl={t("discovery.field_description")} info={t("discovery.field_description_info_body","Descreva o contexto, a necessidade e os principais sinais que ajudam a entender esta oportunidade.")}><textarea className="mod-textarea" style={{ minHeight:64 }} value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} /></Fld>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
                <Fld lbl={t("discovery.field_origin")}><select className="mod-select" value={form.origin} onChange={e=>setForm(p=>({...p,origin:e.target.value}))}><option value="">—</option>{ORIGIN_KEYS.map(k=><option key={k} value={k}>{t(`discovery.origin_${k}`)}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_impacted_area")}><select className="mod-select" value={form.impacted_area_id} onChange={e=>setForm(p=>({...p,impacted_area_id:e.target.value}))}><option value="">—</option>{bizAreas.map(a=><option key={a.id} value={a.id}>{a.area_name}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_responsible")}><select className="mod-select" value={form.responsible_po_id} onChange={e=>setForm(p=>({...p,responsible_po_id:e.target.value}))}><option value="">—</option>{poOptions.map(s=><option key={s.stakeholder_id} value={s.stakeholder_id}>{s.full_name}</option>)}</select></Fld>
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

function OppInlineForm({ opp, bizAreas, poOptions, onSaved, saveRef }:{ opp:Opp; bizAreas:BizArea[]; poOptions:{ stakeholder_id:number; full_name:string; position_title?:string }[]; onSaved:(o:Opp)=>void; saveRef?:React.MutableRefObject<(()=>Promise<void>)|null> }) {
  const { t } = useTranslation();
  const intakeOrigin = hasIntakeOrigin(opp);
  const normalizedOrigin = intakeOrigin ? "intake" : (opp.origin ?? "");
  const [form, setForm] = useState({ title:opp.title, description:opp.description??"", origin:normalizedOrigin, impacted_area_id:opp.impacted_area_id?String(opp.impacted_area_id):"", responsible_po_id:opp.responsible_po_id?String(opp.responsible_po_id):"", identified_at:toDateInputValue(opp.identified_at), status:opp.status, priority:opp.priority });
  useEffect(()=>{ setForm({ title:opp.title, description:opp.description??"", origin:hasIntakeOrigin(opp) ? "intake" : (opp.origin ?? ""), impacted_area_id:opp.impacted_area_id?String(opp.impacted_area_id):"", responsible_po_id:opp.responsible_po_id?String(opp.responsible_po_id):"", identified_at:toDateInputValue(opp.identified_at), status:opp.status, priority:opp.priority }); },[opp.id, opp.origin, opp.impacted_area_id, opp.responsible_po_id, opp.identified_at, opp.status, opp.priority]);
  const save = useCallback(async()=>{
    const body = { ...form, origin:intakeOrigin ? "intake" : (form.origin||null), identified_at:form.identified_at||null, description:form.description||null, impacted_area_id:form.impacted_area_id?Number(form.impacted_area_id):null, responsible_po_id:form.responsible_po_id?Number(form.responsible_po_id):null };
    await apiPatch<Opp>(`/opportunities/opportunities/${opp.id}`, body);
    const refreshed = await apiGet<Opp>(`/opportunities/opportunities/${opp.id}`);
    onSaved(refreshed);
  },[form, intakeOrigin, opp.id, onSaved]);
  useEffect(()=>{ if(saveRef) saveRef.current = save; },[save, saveRef]);

  return (
    <div>
      <Fld lbl={t("discovery.field_title")} info={t("discovery.field_title_info_body","Informe um título curto, claro e orientado ao problema ou oportunidade identificada.")}><input className="mod-input" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} /></Fld>
      <Fld lbl={t("discovery.field_description")} info={t("discovery.field_description_info_body","Descreva o contexto, a necessidade e os principais sinais que ajudam a entender esta oportunidade.")}><textarea className="mod-textarea" style={{ minHeight:64 }} value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} /></Fld>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
        <Fld lbl={t("discovery.field_impacted_area")} info={t("discovery.field_impacted_area_info_body","Selecione a principal área de negócio ou público mais diretamente impactado por esta oportunidade.")}><select className="mod-select" value={form.impacted_area_id} onChange={e=>setForm(p=>({...p,impacted_area_id:e.target.value}))}><option value="">—</option>{bizAreas.map(a=><option key={a.id} value={a.id}>{a.area_name}</option>)}</select></Fld>
        <Fld lbl={t("discovery.field_responsible")} info={t("discovery.field_responsible_info_body","Defina o Product Owner responsável por conduzir o tratamento e evolução desta oportunidade.")}><select className="mod-select" value={form.responsible_po_id} onChange={e=>setForm(p=>({...p,responsible_po_id:e.target.value}))}><option value="">—</option>{poOptions.map(s=><option key={s.stakeholder_id} value={s.stakeholder_id}>{s.full_name}</option>)}</select></Fld>
        <Fld lbl={t("discovery.field_identified_at")} info={t("discovery.field_identified_at_info_body","Registre a data em que a oportunidade foi identificada pela primeira vez.")}><input className="mod-input" type="date" value={form.identified_at} onChange={e=>setForm(p=>({...p,identified_at:e.target.value}))} /></Fld>
        <Fld lbl={t("discovery.field_status")} info={t("discovery.field_status_info_body","Indique o estado atual da oportunidade dentro do fluxo de Opportunity Journey.")}><select className="mod-select" value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))}>{["identified","under_investigation","validated","paused","discarded","forwarded_to_roadmap"].map(v=><option key={v} value={v}>{t(`discovery.opp_status_${v}`)}</option>)}</select></Fld>
        <Fld lbl={t("discovery.field_priority")} info={t("discovery.field_priority_info_body","Classifique a prioridade relativa desta oportunidade para apoiar triagem, foco e sequenciamento.")}><div style={{ display:"flex", gap:4 }}>{[1,2,3,4,5].map(n=><button key={n} type="button" style={{ padding:"2px 8px", cursor:"pointer", fontFamily:"var(--font-mono,monospace)", fontSize:9, letterSpacing:1, background:form.priority===n?"#1a4a6b":"transparent", border:"1px solid "+(form.priority===n?"#2d7aad":"rgba(0,212,255,0.2)"), color:form.priority===n?"#e0f0ff":"#7899b0", borderRadius:2 }} onClick={()=>setForm(p=>({...p,priority:n}))}>{n}</button>)}</div></Fld>
      </div>
    </div>
  );
}

interface AreaLeaderStakeholder { stakeholder_id: number; full_name: string; position_title?: string; areas: { area_name: string; leadership_level?: string }[]; }

function TabSources({ oppId, sources, onReload, saveRef, oppStakeholders }:{ oppId:string; sources:OppSource[]; onReload:()=>Promise<void>|void; saveRef?:React.MutableRefObject<(()=>Promise<void>)|null>; oppStakeholders:OppStakeholder[] }) {
  const { t } = useTranslation();
  const SOURCE_TYPES = ["intake","stakeholder_request","customer_feedback","data_analysis","market_research","consultant_discovery","external_demand_system","workshop","regulatory_requirement","internal_analysis","support_tickets","competitive_analysis","team_suggestion","regulatory_compliance","user_interview","nps_survey","other"];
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
    if (p) setForm({ source_type:p.source_type, source_system:p.source_system??"", external_reference:p.external_reference??"", external_url:p.external_url??"", requester_reference:p.requester_reference??"", requester_name:p.requester_name??"", sponsor_reference:p.sponsor_reference??"", sponsor_name:p.sponsor_name??"", received_at:toDateTimeLocalInputValue(p.received_at), original_context:p.original_context??"", is_primary:p.is_primary });
    else setForm({...EMPTY});
  },[sources]);

  const save = useCallback(async () => {
    const payload = {
      source_type: form.source_type || null,
      source_system: form.source_system || null,
      external_reference: form.external_reference || null,
      external_url: form.external_url || null,
      requester_reference: form.requester_reference || null,
      requester_name: form.requester_name || null,
      sponsor_reference: form.sponsor_reference || null,
      sponsor_name: form.sponsor_name || null,
      received_at: form.received_at || null,
      original_context: form.original_context || null,
    };
    await apiPatch(`/opportunities/opportunities/${oppId}`, payload);
    await onReload();
  },[form, oppId, onReload]);

  useEffect(()=>{ if(saveRef) saveRef.current = save; },[save, saveRef]);

  const handleRequesterSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    if (!selectedId) { setForm(p=>({...p, requester_name:"", requester_reference:""})); return; }
    const stakeholder = oppStakeholders.find(s=>String(s.stakeholder_id)===selectedId);
    if (stakeholder) {
      setForm(p=>({...p, requester_name:stakeholder.full_name, requester_reference:String(stakeholder.stakeholder_id)}));
    }
  };

  const handleSponsorSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    if (!selectedId) { setForm(p=>({...p, sponsor_name:"", sponsor_reference:""})); return; }
    const leader = areaLeaders.find(l=>String(l.stakeholder_id)===selectedId);
    if (leader) {
      setForm(p=>({...p, sponsor_name:leader.full_name, sponsor_reference:String(leader.stakeholder_id)}));
    }
  };

  const selectedRequesterId = oppStakeholders.find(s=>s.full_name===form.requester_name)?.stakeholder_id ?? (form.requester_reference && !isNaN(Number(form.requester_reference)) ? Number(form.requester_reference) : "");
  const selectedSponsorId = areaLeaders.find(l=>l.full_name===form.sponsor_name)?.stakeholder_id ?? (form.sponsor_reference && !isNaN(Number(form.sponsor_reference)) ? Number(form.sponsor_reference) : "");

  return (
    <div>
      <div style={{ marginBottom:14, display:"flex", alignItems:"center", gap:8 }}>
        <span className="mod-header__eyebrow" style={{ fontSize:10 }}>{t("discovery.sources_title")}</span>
        {primary && <span style={{ fontSize:8, letterSpacing:1, padding:"1px 5px", border:"1px solid rgba(0,212,255,0.3)", color:"#7899b0" }}>{t("discovery.editing_primary_source")}</span>}
      </div>
      <div style={{ display:"grid", gap:16 }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
          <Fld lbl={t("discovery.source_field_type")} info={t("discovery.source_field_type_info_body","Classifique a origem principal desta oportunidade para facilitar rastreabilidade, análise e priorização futura.")}><select className="mod-select" value={form.source_type} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,source_type:e.target.value}))}>{SOURCE_TYPES.map(v=><option key={v} value={v}>{t(`discovery.source_type_${v}`,{defaultValue:v.replace(/_/g," ").toUpperCase()})}</option>)}</select></Fld>
          <Fld lbl={t("discovery.source_field_received_at")} info={t("discovery.source_field_received_at_info_body","Registre quando a demanda, sinal ou oportunidade foi recebida para manter contexto temporal da origem.")}><input className="mod-input" type="datetime-local" value={form.received_at} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,received_at:e.target.value}))} /></Fld>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
          <Fld lbl={t("discovery.source_field_requester_name")} info={t("discovery.source_field_requester_name_info_body","Selecione quem formalizou ou encaminhou a demanda para esta oportunidade.")}>
            <select
              className="mod-select"
              value={String(selectedRequesterId)}
              onChange={handleRequesterSelect}
            >
              <option value="">— {t("discovery.source_field_requester_name")} —</option>
              {oppStakeholders.map(stakeholder=>(
                <option key={stakeholder.stakeholder_id} value={String(stakeholder.stakeholder_id)}>
                  {stakeholder.full_name}{stakeholder.position_title ? ` (${stakeholder.position_title})` : ""}
                </option>
              ))}
            </select>
          </Fld>
          <Fld lbl={t("discovery.source_field_sponsor_name")} info={t("discovery.source_field_sponsor_name_info_body","Indique o patrocinador de negócio ou liderança que apoia esta oportunidade.")} help={areaLeaders.length === 0 ? t("discovery.sponsor_no_leaders_hint","Nenhum líder de área cadastrado") : undefined}>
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
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0 16px" }}>
          <Fld lbl={t("discovery.source_field_external_url")} info={t("discovery.source_field_external_url_info_body","Informe o link externo da origem quando a demanda estiver registrada em sistema, portal, ticket ou documento.")}><input className="mod-input" value={form.external_url} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,external_url:e.target.value}))} /></Fld>
          <Fld lbl={t("discovery.source_field_external_reference")} info={t("discovery.source_field_external_reference_info_body","Registre o identificador externo da demanda para manter rastreabilidade com o sistema de origem.")}><input className="mod-input" value={form.external_reference} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,external_reference:e.target.value}))} /></Fld>
          <Fld lbl={t("discovery.source_field_system")} info={t("discovery.source_field_system_info_body","Identifique o sistema externo ou canal onde a demanda foi originalmente registrada.")}><input className="mod-input" value={form.source_system} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,source_system:e.target.value}))} /></Fld>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr", gap:"0 16px" }}>
          <Fld lbl={t("discovery.source_field_context")} info={t("discovery.source_field_context_info_body","Descreva o contexto original da solicitação, necessidade ou sinal que deu origem à oportunidade.")}><textarea className="mod-textarea" value={form.original_context} disabled={intakeLocked} onChange={e=>setForm(p=>({...p,original_context:e.target.value}))} /></Fld>
        </div>
      </div>
    </div>
  );
}

export default function OpportunityJourney() {
  const { t }=useTranslation();
  const navigate = useNavigate();
  const { id: routeOppId } = useParams();
  const journeyDetailTabStorageKey = routeOppId ? `pl_opportunity_journey_detail_tab:${routeOppId}` : "pl_opportunity_journey_detail_tab";
  const journeyStageStorageKey = routeOppId ? `pl_opportunity_journey_stage:${routeOppId}` : "pl_opportunity_journey_stage";
  const journeyDiscoverSectionStorageKey = routeOppId ? `pl_opportunity_journey_discover_section:${routeOppId}` : "pl_opportunity_journey_discover_section";
  const { user }=useAuth();
  const dark=user?.user_theme!=="light";
  const [productId, setProductId]=useState(localStorage.getItem("pl_product")??"");
  const [opps, setOpps]=useState<Opp[]>([]);
  const [bizAreas, setBizAreas]=useState<BizArea[]>([]);
  const [oppStakeholders, setOppStakeholders]=useState<OppStakeholder[]>([]);
  const [teamMembers, setTeamMembers]=useState<TeamMember[]>([]);
  const [selectedOpp, setSelectedOpp]=useState<Opp|null>(null);
  const [viewStage, setViewStage]=useState<ViewStage>(() => {
    const savedStage = localStorage.getItem(journeyStageStorageKey);
    return savedStage === "evaluate" || savedStage === "decide" || savedStage === "promotion_gate" ? savedStage : "discover";
  });
  const [sources, setSources] = useState<OppSource[]>([]);
  const [, setAssessments] = useState<OppAssessment[]>([]);
  const [problemStatement, setProblemStatement] = useState<DiscoveryProblemStatement|null>(null);
  const [jtbdItems, setJtbdItems] = useState<DiscoveryItem[]>([]);
  const [researchItems, setResearchItems] = useState<DiscoveryItem[]>([]);
  const [, setResearchTemplates] = useState<ResearchTemplateSummary[]>([]);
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
  const [businessCaseForm, setBusinessCaseForm] = useState<OpportunityBusinessCaseForm>(EMPTY_BUSINESS_CASE);
  const [projectCharter, setProjectCharter] = useState<ProjectCharter | null>(null);
  const [projectCharterForm, setProjectCharterForm] = useState(EMPTY_PROJECT_CHARTER);
  const [decisions, setDecisions] = useState<OppDecision[]>([]);
  const [decisionForm, setDecisionForm] = useState<DecisionFormState>(EMPTY_DECISION);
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
  const [jtbdNavIndex, setJtbdNavIndex] = useState(0);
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
  const [oppForm, setOppForm]=useState({ title:"", description:"", origin:"", impacted_area_id:"", responsible_po_id:"", identified_at:"", status:"identified", priority:3 });
  const [mainTab, setMainTab]=useState<"opportunity"|"journey">(()=>{
    const savedTab = localStorage.getItem(journeyDetailTabStorageKey);
    return savedTab === "journey" ? "journey" : "opportunity";
  });
  const opportunitySubtabStorageKey = routeOppId ? `pl_opportunity_journey_opportunity_subtab:${routeOppId}` : "pl_opportunity_journey_opportunity_subtab";
  const [opportunitySubtab, setOpportunitySubtab] = useState<"details"|"source">(()=>{
    const savedSubtab = localStorage.getItem(opportunitySubtabStorageKey);
    return savedSubtab === "source" ? "source" : "details";
  });
  const [activeDiscoverSection, setActiveDiscoverSection] = useState<DiscoverSection>(()=>{
    const savedSection = localStorage.getItem(journeyDiscoverSectionStorageKey);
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
    const savedTab = localStorage.getItem(journeyDetailTabStorageKey);
    setMainTab(savedTab === "journey" ? "journey" : "opportunity");
  },[journeyDetailTabStorageKey]);

  useEffect(()=>{
    const savedStage = localStorage.getItem(journeyStageStorageKey);
    setViewStage(savedStage === "evaluate" || savedStage === "decide" || savedStage === "promotion_gate" ? savedStage : "discover");
  },[journeyStageStorageKey]);

  useEffect(()=>{
    const savedSubtab = localStorage.getItem(opportunitySubtabStorageKey);
    setOpportunitySubtab(savedSubtab === "source" ? "source" : "details");
  },[opportunitySubtabStorageKey]);

  useEffect(()=>{
    const savedSection = localStorage.getItem(journeyDiscoverSectionStorageKey);
    setActiveDiscoverSection(savedSection === "learn" || savedSection === "explore" || savedSection === "experiment" || savedSection === "validate" ? savedSection : "understand");
  },[journeyDiscoverSectionStorageKey]);

  useEffect(()=>{
    localStorage.setItem(journeyDetailTabStorageKey, mainTab);
  },[journeyDetailTabStorageKey, mainTab]);

  useEffect(()=>{
    localStorage.setItem(journeyStageStorageKey, viewStage);
  },[journeyStageStorageKey, viewStage]);

  useEffect(()=>{
    localStorage.setItem(opportunitySubtabStorageKey, opportunitySubtab);
  },[opportunitySubtabStorageKey, opportunitySubtab]);

  useEffect(()=>{
    localStorage.setItem(journeyDiscoverSectionStorageKey, activeDiscoverSection);
  },[journeyDiscoverSectionStorageKey, activeDiscoverSection]);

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

  const loadStageCounts=useCallback(async(oppId:string)=>{
    try {
      const [jtbd,research,insights,assumptions,solutions,experiments,metrics,vpc,problem,businessCaseResult,projectCharterResult,decisionsResult]=await Promise.allSettled([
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
        businessCaseResult.status === "fulfilled" ? businessCaseResult.value : null;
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
          const rows = decisionsResult.status==="fulfilled" ? decisionsResult.value as OppDecision[] : [];
          const isPhaseSkipped = !!(phaseSkips?.decide);
          const openStatuses = ["draft", "proposed", "under_review"];
          if (rows.length === 0) return isPhaseSkipped ? "complete" : "empty";
          return rows.some(d => openStatuses.includes(d.status)) ? "partial" : "complete";
        })(),
        promotion_gate: projectCharterResult.status==="fulfilled"&&projectCharterResult.value ? "partial" : "empty",
      });
    } catch{/***/}
  },[phaseSkips]);

  const reloadPhaseSkips = useCallback(async()=>{
    if(!selectedOpp){ setPhaseSkips({}); return; }
    try{
      const data = await apiGet<Record<string, PhaseSkipOut|null>>(`/opportunities/opportunities/${selectedOpp.id}/phase-skips`);
      setPhaseSkips(data ?? {});
    }catch{ setPhaseSkips({}); }
  },[selectedOpp]);

  useEffect(()=>{ if(selectedOpp) loadStageCounts(selectedOpp.id); },[selectedOpp?.id, loadStageCounts]);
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
      const nextBusinessCaseForm: OpportunityBusinessCaseForm = bc ? {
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
    const savedStage = localStorage.getItem(journeyStageStorageKey);
    if (savedStage === "discover" || savedStage === "evaluate" || savedStage === "decide" || savedStage === "promotion_gate") {
      setViewStage(savedStage);
      return;
    }
    setViewStage(JOURNEY_STAGE_TO_VIEW[getDisplayedJourneyStage(selectedOpp)]);
  },[selectedOpp?.id, journeyStageStorageKey]);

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
    const prefill = buildProjectCharterPrefill({
      selectedOpp,
      businessCase,
      problemStatement,
      decisions,
      jtbdItems,
      researchItems,
      insightItems,
      solutionItems,
      assumptionItems,
      experimentItems,
      metricItems,
    });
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
  },[
    selectedOpp?.id,
    projectCharter?.id,
    businessCase?.id,
    problemStatement?.id,
    decisions,
    jtbdItems,
    researchItems,
    insightItems,
    solutionItems,
    assumptionItems,
    experimentItems,
    metricItems,
  ]);

  useEffect(()=>{
    if(!routeOppId || opps.length===0) return;
    const match = opps.find(o=>o.id===routeOppId);
    if(match) setSelectedOpp(match);
  },[routeOppId, opps]);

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
  useEffect(()=>{ const pid=productId; if(!pid){setTeamMembers([]);return;} apiGet<TeamMember[]>(`/team-members/by-product/${pid}`).then(setTeamMembers).catch(()=>setTeamMembers([])); },[productId]);
  useEffect(()=>{
    apiGet<{ id:string; name:string; group:string }[]>(`/decisions/reviewer-options${productId ? `?product_id=${productId}` : ""}`)
      .then(setDecisionReviewerOptions)
      .catch(()=>setDecisionReviewerOptions([]));
  },[productId]);

  const handleProductChange=(id:string)=>{ localStorage.setItem("pl_product",id); setProductId(id); setSelectedOpp(null); setOppPage(1); };
  const openNewOpp=()=>{ setError(""); setOppForm({ title:"", description:"", origin:"", impacted_area_id:"", responsible_po_id:"", identified_at:"", status:"identified", priority:3 }); setOppModal("new"); };
  const saveNewOpp=async()=>{
    if(!oppForm.title.trim())return; setSaving(true);
    const body={ ...oppForm, identified_at:oppForm.identified_at||null, description:oppForm.description||null, origin:oppForm.origin||null, impacted_area_id:oppForm.impacted_area_id?Number(oppForm.impacted_area_id):null, responsible_po_id:oppForm.responsible_po_id?Number(oppForm.responsible_po_id):null };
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
        name: jtbdForm.name,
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

  const saveJTBD = async()=>{
    if(!editingJTBDId || !jtbdForm.description.trim()) return;
    try{
      await apiPatch(`/discovery/jtbd/${editingJTBDId}`, {
        name: jtbdForm.name,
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

  const deleteDecision = async(item:{ id:string })=>{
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
        jtbdItems,
        researchItems,
        insightItems,
        solutionItems,
        assumptionItems,
        experimentItems,
        metricItems,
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

  const jtbdItemsForDisplay: JTBDDisplayItem[] = jtbdItems.map((item, index) => ({
    ...item,
    title: item.name || item.title || `JTBD ${index + 1}`,
    status: undefined,
    description: [
      (item as unknown as { job_type?: string }).job_type
        ? String((item as unknown as { job_type?: string }).job_type).replace(/_/g, " ").toUpperCase()
        : "",
      item.frequency ? String(item.frequency).replace(/_/g, " ").toUpperCase() : "",
      item.priority ? `P${item.priority}` : "",
      (item as unknown as { context?: string }).context || "",
    ]
      .filter(hasMeaningfulText)
      .join(" - "),
  }));
  const jtbdActiveId = editingJTBDId;
  const activeJTBDItem = jtbdActiveId
    ? jtbdItems.find(item => item.id === jtbdActiveId) ?? null
    : null;
  const activeJTBDIndex = jtbdActiveId ? jtbdItems.findIndex(item => item.id === jtbdActiveId) : -1;
  const jtbdPageSize = 3;
  const jtbdTotalPages = Math.max(1, Math.ceil(jtbdItems.length / jtbdPageSize));
  const safeJTBDPageIndex = Math.min(jtbdNavIndex, Math.max(0, jtbdTotalPages - 1));
  const jtbdWindowStart = safeJTBDPageIndex * jtbdPageSize;
  const showJTBDNavigation = jtbdItems.length > jtbdPageSize;
  const jtbdPaginationLabel = jtbdItems.length
    ? `${(activeJTBDIndex >= 0 ? activeJTBDIndex : jtbdWindowStart) + 1}/${jtbdItems.length}`
    : undefined;
  const hasJTBDPrev = jtbdActiveId && activeJTBDIndex >= 0 ? activeJTBDIndex > 0 : jtbdItems.length > jtbdPageSize && safeJTBDPageIndex > 0;
  const hasJTBDNext = jtbdActiveId && activeJTBDIndex >= 0 ? activeJTBDIndex < jtbdItems.length - 1 : jtbdItems.length > jtbdPageSize && safeJTBDPageIndex < jtbdTotalPages - 1;
  const visibleJTBDItems = jtbdActiveId
    ? jtbdItemsForDisplay.filter(item => item.id === jtbdActiveId)
    : jtbdItemsForDisplay.slice(jtbdWindowStart, jtbdWindowStart + jtbdPageSize);
  const loadedJTBDForm = activeJTBDItem
    ? {
        name: activeJTBDItem.name || activeJTBDItem.title || "",
        description: activeJTBDItem.description || "",
        job_type: (activeJTBDItem as unknown as { job_type?: string }).job_type || "functional",
        priority: activeJTBDItem.priority || 3,
        frequency: (activeJTBDItem as unknown as { frequency?: string }).frequency || "",
        context: (activeJTBDItem as unknown as { context?: string }).context || "",
        expected_result:
          (activeJTBDItem as unknown as { expected_result?: string }).expected_result || "",
        impacted_area_id: String(
          (activeJTBDItem as unknown as { impacted_area_id?: number }).impacted_area_id || "",
        ),
      }
    : EMPTY_JTBD_FORM;
  const jtbdDirty = !!editingJTBDId && JSON.stringify(jtbdForm) !== JSON.stringify(loadedJTBDForm);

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
  const poOptions = teamMembers
    .filter(member => {
      const productRole = String(member.products?.find((p) => p.product_id === Number(productId))?.role || "").toLowerCase();
      return productRole === "po" || productRole === "product owner";
    })
    .map(member => ({
      stakeholder_id: member.member_id,
      full_name: member.full_name,
      position_title: member.products?.find((p) => p.product_id === Number(productId))?.role || member.resource_type,
    }));
  const sponsorOptions = [
    ...oppStakeholders
      .filter(stakeholder =>
        String(stakeholder.position_title || "").toLowerCase().includes("manager")
      )
      .map(stakeholder => ({
        stakeholder_id: stakeholder.stakeholder_id,
        full_name: stakeholder.full_name,
        position_title: stakeholder.position_title,
      })),
    ...teamMembers
      .filter(member => {
        const productRole = String(member.products?.find((p) => p.product_id === Number(productId))?.role || "").toLowerCase();
        const resourceType = String(member.resource_type || "").toLowerCase();
        return productRole.includes("manager") || resourceType.includes("manager");
      })
      .map(member => ({
        stakeholder_id: member.member_id,
        full_name: member.full_name,
        position_title: member.products?.find((p) => p.product_id === Number(productId))?.role || member.resource_type,
      })),
  ].filter((option, index, array) => array.findIndex((item) => item.full_name === option.full_name) === index);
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
  },[productId, selectedOpp, solutionActiveId, activeSolutionLinkedRisks]);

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
            <button className="btn-cancel" onClick={()=>navigate("/modules/opportunity-journey")}>{t("discovery.back_button")}</button>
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
              <div style={{ display:"flex", gap:0, padding:"0 14px", borderBottom:"1px solid rgba(0,212,255,0.12)" }}>
                <button style={tabBtnStyle(opportunitySubtab==="details")} onClick={()=>setOpportunitySubtab("details")}>
                  {t("discovery.tab_detail", { defaultValue:"DETAIL" })}
                </button>
                <button style={tabBtnStyle(opportunitySubtab==="source")} onClick={()=>setOpportunitySubtab("source")}>
                  {t("discovery.tab_source", { defaultValue:"SOURCE" })}
                </button>
              </div>

              <div style={{ overflowY:"auto", maxHeight:"calc(100vh - 340px)", padding:"14px 4px 72px 0", display:"flex", flexDirection:"column", gap:14 }}>
                {opportunitySubtab==="details" && (
                  <StageSection title={t("discovery.opportunity_details_title")} subtitle={t("discovery.opportunity_details_subtitle")}>
                    <OppInlineForm opp={selectedOpp} bizAreas={bizAreas} poOptions={poOptions} onSaved={(updated)=>{ setSelectedOpp(updated); setOpps(p=>p.map(o=>o.id===updated.id?updated:o)); }} saveRef={detailSaveRef} />
                  </StageSection>
                )}

                {opportunitySubtab==="source" && (
                  <StageSection title={t("discovery.sources_title")} subtitle={t("discovery.assess_sources_subtitle")}>
                    <TabSources oppId={selectedOpp.id} sources={sources} onReload={reloadAssessData} saveRef={sourceSaveRef} oppStakeholders={oppStakeholders} />
                  </StageSection>
                )}
              </div>

              <div style={{ position:"sticky", bottom:0, zIndex:5, display:"flex", justifyContent:"flex-end", alignItems:"center", gap:10, padding:"10px 14px", background:"linear-gradient(180deg, rgba(10,25,41,0.2), rgba(10,25,41,0.96))", borderTop:"1px solid rgba(0,212,255,0.12)" }}>
                {oppSaved && <span style={{ fontSize:10, color:"#00ff88" }}>✓</span>}
                <button className="btn-save" onClick={handleSaveOpportunity} disabled={oppSaving}>{oppSaving ? t("discovery.btn_saving") : t("discovery.btn_save")}</button>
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
                viewStage !== "promotion_gate" && !phaseSkips[viewStage] && (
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
              {viewStage === "discover" && (
                <OpportunityDiscover
                  selectedOpp={selectedOpp}
                  activeDiscoverSection={activeDiscoverSection}
                  setActiveDiscoverSection={setActiveDiscoverSection}
                  phaseSkips={phaseSkips}
                  setSkipModal={setSkipModal}
                  setSkipReason={setSkipReason}
                  problemStatement={problemStatement}
                  problemForm={problemForm}
                  setProblemForm={setProblemForm}
                  canSaveProblemStatement={canSaveProblemStatement}
                  saveProblemStatement={saveProblemStatement}
                  hasPersistedProblemStatement={hasPersistedProblemStatement}
                  affectedAreaForm={affectedAreaForm}
                  setAffectedAreaForm={setAffectedAreaForm}
                  editingAffectedAreaId={editingAffectedAreaId}
                  bizAreas={bizAreas}
                  startEditAffectedArea={startEditAffectedArea}
                  deleteAffectedArea={deleteAffectedArea}
                  saveAffectedArea={saveAffectedArea}
                  EMPTY_AFFECTED_AREA_FORM={EMPTY_AFFECTED_AREA_FORM}
                  jtbdItems={jtbdItems}
                  jtbdItemsForDisplay={jtbdItemsForDisplay}
                  jtbdForm={jtbdForm}
                  setJtbdForm={setJtbdForm}
                  editingJTBDId={editingJTBDId}
                  setEditingJTBDId={setEditingJTBDId}
                  createJTBD={createJTBD}
                  jtbdNavIndex={safeJTBDPageIndex}
                  setJtbdNavIndex={setJtbdNavIndex}
                  showJTBDNavigation={showJTBDNavigation}
                  safeJTBDPageIndex={safeJTBDPageIndex}
                  jtbdTotalPages={jtbdTotalPages}
                  hasJTBDPrev={hasJTBDPrev}
                  hasJTBDNext={hasJTBDNext}
                  visibleJTBDItems={visibleJTBDItems}
                  jtbdPaginationLabel={jtbdPaginationLabel}
                  activeJTBDItem={activeJTBDItem}
                  jtbdDirty={jtbdDirty}
                  saveJTBD={saveJTBD}
                  deleteJTBD={deleteJTBD}
                  EMPTY_JTBD_FORM={EMPTY_JTBD_FORM}
                  navigate={navigate}
                  showResearchForm={showResearchForm}
                  setShowResearchForm={setShowResearchForm}
                  showResearchInfo={showResearchInfo}
                  setShowResearchInfo={setShowResearchInfo}
                  researchItems={researchItems}
                  researchItemsForDisplay={researchItemsForDisplay}
                  researchNavIndex={researchNavIndex}
                  setResearchNavIndex={setResearchNavIndex}
                  showResearchNavigation={showResearchNavigation}
                  safeResearchPageIndex={safeResearchPageIndex}
                  researchTotalPages={researchTotalPages}
                  hasResearchPrev={hasResearchPrev}
                  hasResearchNext={hasResearchNext}
                  viewingResearchId={viewingResearchId}
                  setViewingResearchId={setViewingResearchId}
                  editingResearchId={editingResearchId}
                  setEditingResearchId={setEditingResearchId}
                  activeResearchId={activeResearchId}
                  setActiveResearchId={setActiveResearchId}
                  researchForm={researchForm}
                  setResearchForm={setResearchForm}
                  EMPTY_RESEARCH_FORM={EMPTY_RESEARCH_FORM}
                  visibleResearchItems={visibleResearchItems}
                  deleteResearch={deleteResearch}
                  researchPaginationLabel={researchPaginationLabel}
                  activeResearchItem={activeResearchItem}
                  researchDirty={researchDirty}
                  saveResearch={saveResearch}
                  createResearch={createResearch}
                  researchInfoText={researchInfoText}
                  focusedResearchId={focusedResearchId}
                  showSessionQuestionForm={showSessionQuestionForm}
                  setShowSessionQuestionForm={setShowSessionQuestionForm}
                  sessionQuestionForm={sessionQuestionForm}
                  setSessionQuestionForm={setSessionQuestionForm}
                  EMPTY_SESSION_QUESTION_FORM={EMPTY_SESSION_QUESTION_FORM}
                  createSessionQuestion={createSessionQuestion}
                  researchAnswers={researchAnswers}
                  researchAnswersLoading={researchAnswersLoading}
                  updateResearchAnswer={updateResearchAnswer}
                  deleteResearchAnswer={deleteResearchAnswer}
                  beforeAnswers={beforeAnswers}
                  duringAnswers={duringAnswers}
                  afterAnswers={afterAnswers}
                  showInsightForm={showInsightForm}
                  setShowInsightForm={setShowInsightForm}
                  showInsightInfo={showInsightInfo}
                  setShowInsightInfo={setShowInsightInfo}
                  insightItems={insightItems}
                  insightNavIndex={insightNavIndex}
                  setInsightNavIndex={setInsightNavIndex}
                  showInsightNavigation={showInsightNavigation}
                  safeInsightPageIndex={safeInsightPageIndex}
                  insightTotalPages={insightTotalPages}
                  hasInsightPrev={hasInsightPrev}
                  hasInsightNext={hasInsightNext}
                  viewingInsightId={viewingInsightId}
                  setViewingInsightId={setViewingInsightId}
                  editingInsightId={editingInsightId}
                  setEditingInsightId={setEditingInsightId}
                  insightForm={insightForm}
                  setInsightForm={setInsightForm}
                  EMPTY_INSIGHT_FORM={EMPTY_INSIGHT_FORM}
                  visibleInsightItems={visibleInsightItems}
                  deleteInsight={deleteInsight}
                  insightPaginationLabel={insightPaginationLabel}
                  activeInsightItem={activeInsightItem}
                  insightDirty={insightDirty}
                  saveInsight={saveInsight}
                  createInsight={createInsight}
                  insightInfoText={insightInfoText}
                  researchPreviewActiveId={researchPreviewActiveId}
                  insightItemsForActiveResearch={insightItemsForActiveResearch}
                  showSolutionForm={showSolutionForm}
                  setShowSolutionForm={setShowSolutionForm}
                  showSolutionInfo={showSolutionInfo}
                  setShowSolutionInfo={setShowSolutionInfo}
                  solutionItems={solutionItems}
                  viewingSolutionId={viewingSolutionId}
                  setViewingSolutionId={setViewingSolutionId}
                  editingSolutionId={editingSolutionId}
                  setEditingSolutionId={setEditingSolutionId}
                  solutionForm={solutionForm}
                  setSolutionForm={setSolutionForm}
                  EMPTY_SOLUTION_FORM={EMPTY_SOLUTION_FORM}
                  deleteSolution={deleteSolution}
                  solutionPaginationLabel={solutionPaginationLabel}
                  solutionActiveId={solutionActiveId}
                  activeSolutionItem={activeSolutionItem}
                  solutionDirty={solutionDirty}
                  saveSolution={saveSolution}
                  createSolution={createSolution}
                  solutionInfoText={solutionInfoText}
                  solutionItemsLength={solutionItems.length}
                  hasSolutionPrev={hasSolutionPrev}
                  hasSolutionNext={hasSolutionNext}
                  solutionNavIndex={solutionNavIndex}
                  setSolutionNavIndex={setSolutionNavIndex}
                  activeSolutionIndex={activeSolutionIndex}
                  activeSolutionLinkedRisks={activeSolutionLinkedRisks}
                  solutionRiskOptionsLoading={solutionRiskOptionsLoading}
                  solutionRiskOptions={solutionRiskOptions}
                  selectedRiskToLink={selectedRiskToLink}
                  setSelectedRiskToLink={setSelectedRiskToLink}
                  solutionRiskLinking={solutionRiskLinking}
                  linkRiskToSolution={linkRiskToSolution}
                  unlinkRiskFromSolution={unlinkRiskFromSolution}
                  vpcCanvases={vpcCanvases}
                  showVpcInfo={showVpcInfo}
                  setShowVpcInfo={setShowVpcInfo}
                  vpcInfoText={vpcInfoText}
                  showAssumptionInfo={showAssumptionInfo}
                  setShowAssumptionInfo={setShowAssumptionInfo}
                  assumptionItems={assumptionItems}
                  assumptionNavIndex={assumptionNavIndex}
                  setAssumptionNavIndex={setAssumptionNavIndex}
                  showAssumptionNavigation={showAssumptionNavigation}
                  safeAssumptionPageIndex={safeAssumptionPageIndex}
                  assumptionTotalPages={assumptionTotalPages}
                  hasAssumptionPrev={hasAssumptionPrev}
                  hasAssumptionNext={hasAssumptionNext}
                  viewingAssumptionId={viewingAssumptionId}
                  setViewingAssumptionId={setViewingAssumptionId}
                  editingAssumptionId={editingAssumptionId}
                  setEditingAssumptionId={setEditingAssumptionId}
                  assumptionForm={assumptionForm}
                  setAssumptionForm={setAssumptionForm}
                  EMPTY_ASSUMPTION_FORM={EMPTY_ASSUMPTION_FORM}
                  visibleAssumptionItems={visibleAssumptionItems}
                  deleteAssumption={deleteAssumption}
                  assumptionPaginationLabel={assumptionPaginationLabel}
                  assumptionActiveId={assumptionActiveId}
                  assumptionDirty={assumptionDirty}
                  saveAssumption={saveAssumption}
                  createAssumption={createAssumption}
                  showAssumptionForm={showAssumptionForm}
                  setShowAssumptionForm={setShowAssumptionForm}
                  assumptionInfoText={assumptionInfoText}
                  showExperimentInfo={showExperimentInfo}
                  setShowExperimentInfo={setShowExperimentInfo}
                  experimentItems={experimentItems}
                  filteredExperimentItems={filteredExperimentItems}
                  experimentNavIndex={experimentNavIndex}
                  setExperimentNavIndex={setExperimentNavIndex}
                  showExperimentNavigation={showExperimentNavigation}
                  safeExperimentPageIndex={safeExperimentPageIndex}
                  experimentTotalPages={experimentTotalPages}
                  hasExperimentPrev={hasExperimentPrev}
                  hasExperimentNext={hasExperimentNext}
                  viewingExperimentId={viewingExperimentId}
                  setViewingExperimentId={setViewingExperimentId}
                  editingExperimentId={editingExperimentId}
                  setEditingExperimentId={setEditingExperimentId}
                  experimentForm={experimentForm}
                  setExperimentForm={setExperimentForm}
                  EMPTY_EXPERIMENT_FORM={EMPTY_EXPERIMENT_FORM}
                  visibleExperimentItems={visibleExperimentItems}
                  deleteExperiment={deleteExperiment}
                  experimentPaginationLabel={experimentPaginationLabel}
                  experimentActiveId={experimentActiveId}
                  experimentDirty={experimentDirty}
                  saveExperiment={saveExperiment}
                  createExperiment={createExperiment}
                  showExperimentForm={showExperimentForm}
                  setShowExperimentForm={setShowExperimentForm}
                  experimentInfoText={experimentInfoText}
                  showMetricInfo={showMetricInfo}
                  setShowMetricInfo={setShowMetricInfo}
                  metricItems={metricItems}
                  showMetricForm={showMetricForm}
                  setShowMetricForm={setShowMetricForm}
                  viewingMetricId={viewingMetricId}
                  setViewingMetricId={setViewingMetricId}
                  editingMetricId={editingMetricId}
                  setEditingMetricId={setEditingMetricId}
                  metricForm={metricForm}
                  setMetricForm={setMetricForm}
                  EMPTY_METRIC_FORM={EMPTY_METRIC_FORM}
                  visibleMetricItems={visibleMetricItems}
                  deleteMetric={deleteMetric}
                  metricPaginationLabel={metricPaginationLabel}
                  metricActiveId={metricActiveId}
                  metricDirty={metricDirty}
                  saveMetric={saveMetric}
                  createMetric={createMetric}
                  metricInfoText={metricInfoText}
                  showMetricNavigation={showMetricNavigation}
                  safeMetricPageIndex={safeMetricPageIndex}
                  metricTotalPages={metricTotalPages}
                  hasMetricPrev={hasMetricPrev}
                  hasMetricNext={hasMetricNext}
                  metricNavIndex={metricNavIndex}
                  setMetricNavIndex={setMetricNavIndex}
                  metricItemsLength={metricItems.length}
                  loadMetricFormFromItem={startEditMetric}
                  understandProblemObservedInfoText={understandProblemObservedInfoText}
                  understandProblemWhoInfoText={understandProblemWhoInfoText}
                  understandProblemImpactInfoText={understandProblemImpactInfoText}
                  understandProblemEvidenceInfoText={understandProblemEvidenceInfoText}
                  understandProblemConsequenceInfoText={understandProblemConsequenceInfoText}
                />
              )}

              {viewStage === "evaluate" && (
                <OpportunityEvaluate
                  businessCaseForm={businessCaseForm}
                  setBusinessCaseForm={setBusinessCaseForm}
                  businessCaseTab={businessCaseTab}
                  setBusinessCaseTab={setBusinessCaseTab}
                  showBusinessCaseInfo={showBusinessCaseInfo}
                  setShowBusinessCaseInfo={setShowBusinessCaseInfo}
                  exportingBusinessCasePdf={exportingBusinessCasePdf}
                  businessCaseDirty={businessCaseDirty}
                  exportBusinessCasePdf={exportBusinessCasePdf}
                  saveBusinessCase={saveBusinessCase}
                  getBusinessCaseTabDirty={getBusinessCaseTabDirty}
                  businessCaseInfoText={businessCaseInfoText}
                />
              )}

              {viewStage === "decide" && (
                <OpportunityDecide
                  selectedOpp={selectedOpp}
                  businessCase={businessCase ? { id: businessCase.id, title: businessCase.title } : null}
                  solutionItems={solutionItems}
                  oppStakeholders={oppStakeholders}
                  decisionLinkEntityOptions={decisionLinkEntityOptions}
                  decisionLinkRelationshipOptions={decisionLinkRelationshipOptions}
                  decisions={decisions}
                  decisionForm={decisionForm}
                  setDecisionForm={setDecisionForm}
                  viewingDecisionId={viewingDecisionId}
                  setViewingDecisionId={setViewingDecisionId}
                  editingDecisionId={editingDecisionId}
                  setEditingDecisionId={setEditingDecisionId}
                  showDecisionForm={showDecisionForm}
                  setShowDecisionForm={setShowDecisionForm}
                  decisionNavIndex={decisionNavIndex}
                  setDecisionNavIndex={setDecisionNavIndex}
                  decisionReviewerOptions={decisionReviewerOptions}
                  phaseSkips={phaseSkips}
                  setSkipModal={setSkipModal}
                  setSkipReason={setSkipReason}
                  showDecideInfo={showDecideInfo}
                  setShowDecideInfo={setShowDecideInfo}
                  EMPTY_DECISION={EMPTY_DECISION}
                  REVIEW_TYPES={REVIEW_TYPES}
                  REVIEW_STATUSES={REVIEW_STATUSES}
                  saveDecision={saveDecision}
                  updateDecision={updateDecision}
                  deleteDecision={deleteDecision}
                />
              )}

              {viewStage === "promotion_gate" && (
                <OpportunityPromotionGate
                  selectedOpp={selectedOpp}
                  projectCharter={projectCharter ? {
                    id: projectCharter.id,
                    business_case_id: projectCharter.business_case_id,
                    opportunity_id: projectCharter.opportunity_id,
                    roadmap_item_id: projectCharter.roadmap_item_id,
                    product_id: projectCharter.product_id,
                    project_name: projectCharter.project_name,
                    project_purpose: projectCharter.project_purpose,
                    problem_statement: projectCharter.problem_statement,
                    business_objective: projectCharter.business_objective,
                    objectives: projectCharter.objectives,
                    expected_outcomes: projectCharter.expected_outcomes,
                    scope_in: projectCharter.scope_in,
                    scope_out: projectCharter.scope_out,
                    out_of_scope: projectCharter.out_of_scope,
                    benefited_areas: (projectCharter as unknown as { benefited_areas?: string }).benefited_areas,
                    key_stakeholders: (projectCharter as unknown as { key_stakeholders?: string }).key_stakeholders ?? projectCharter.impacted_stakeholders,
                    success_criteria: projectCharter.success_criteria,
                    success_measures: projectCharter.success_measures,
                    high_level_requirements: projectCharter.high_level_requirements,
                    major_deliverables: projectCharter.major_deliverables,
                    high_level_timeline: projectCharter.high_level_timeline,
                    execution_approach: projectCharter.execution_approach,
                    budget_summary: projectCharter.budget_summary,
                    risks_summary: projectCharter.risks_summary,
                    key_dependencies: projectCharter.key_dependencies,
                    key_restrictions: projectCharter.key_restrictions,
                    assumptions_constraints: projectCharter.assumptions_constraints,
                    sponsor_name: projectCharter.sponsor_name,
                    project_manager_name: projectCharter.project_manager_name,
                    status: projectCharter.status,
                    charter_completion_status: projectCharter.charter_completion_status,
                  } : null}
                  projectCharterForm={{
                    business_case_id: projectCharterForm.business_case_id,
                    roadmap_item_id: projectCharterForm.roadmap_item_id,
                    project_name: projectCharterForm.project_name,
                    project_purpose: projectCharterForm.project_purpose,
                    problem_statement: projectCharterForm.problem_statement,
                    business_objective: projectCharterForm.business_objective,
                    objectives: projectCharterForm.objectives,
                    expected_outcomes: projectCharterForm.expected_outcomes,
                    scope_in: projectCharterForm.scope_in,
                    scope_out: projectCharterForm.scope_out,
                    out_of_scope: projectCharterForm.out_of_scope,
                    benefited_areas: (projectCharterForm as unknown as { benefited_areas?: string }).benefited_areas ?? "",
                    key_stakeholders: (projectCharterForm as unknown as { key_stakeholders?: string }).key_stakeholders ?? projectCharterForm.impacted_stakeholders,
                    success_criteria: projectCharterForm.success_criteria,
                    success_measures: projectCharterForm.success_measures,
                    high_level_requirements: projectCharterForm.high_level_requirements,
                    major_deliverables: projectCharterForm.major_deliverables,
                    high_level_timeline: projectCharterForm.high_level_timeline,
                    execution_approach: projectCharterForm.execution_approach,
                    budget_summary: projectCharterForm.budget_summary,
                    risks_summary: projectCharterForm.risks_summary,
                    key_dependencies: projectCharterForm.key_dependencies,
                    key_restrictions: projectCharterForm.key_restrictions,
                    assumptions_constraints: projectCharterForm.assumptions_constraints,
                    sponsor_name: projectCharterForm.sponsor_name,
                    project_manager_name: projectCharterForm.project_manager_name,
                    status: projectCharterForm.status,
                    charter_completion_status: projectCharterForm.charter_completion_status,
                  }}
                  setProjectCharterForm={setProjectCharterForm as React.Dispatch<React.SetStateAction<any>>}
                  charterHasRequiredFields={charterHasRequiredFields}
                  canPromote={canPromote}
                  promotionGateIsBlocked={promotionGateIsBlocked}
                  poOptions={poOptions}
                  sponsorOptions={sponsorOptions}
                  saveProjectCharter={saveProjectCharter}
                  forwardToRoadmap={forwardToRoadmap}
                />
              )}
            </div>
          </div>
        )}

        {oppModal === "new" && (
          <div className="mod-overlay" onClick={()=>setOppModal(null)}>
            <div className="mod-modal" onClick={e=>e.stopPropagation()}>
              <div className="mod-modal__header">
                <div>
                  <span className="mod-modal__eyebrow">{t("discovery.eyebrow")}</span>
                  <h3 className="mod-modal__title">{t("discovery.modal_new_opp_title")}</h3>
                </div>
                <button className="mod-modal__close" onClick={()=>setOppModal(null)}>✕</button>
              </div>
              <div className="mod-modal__body">
              <Fld lbl={t("discovery.field_title")} info={t("discovery.field_title_info_body","Informe um título curto, claro e orientado ao problema ou oportunidade identificada.")}><input className="mod-input" value={oppForm.title} onChange={e=>setOppForm(p=>({...p,title:e.target.value}))} /></Fld>
              <Fld lbl={t("discovery.field_description")} info={t("discovery.field_description_info_body","Descreva o contexto, a necessidade e os principais sinais que ajudam a entender esta oportunidade.")}><textarea className="mod-textarea" value={oppForm.description} onChange={e=>setOppForm(p=>({...p,description:e.target.value}))} /></Fld>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
                  <Fld lbl={t("discovery.field_origin")}><select className="mod-select" value={oppForm.origin} onChange={e=>setOppForm(p=>({...p,origin:e.target.value}))}><option value="">—</option>{ORIGIN_KEYS.map(k=><option key={k} value={k}>{t(`discovery.origin_${k}`)}</option>)}</select></Fld>
                  <Fld lbl={t("discovery.field_impacted_area")}><select className="mod-select" value={oppForm.impacted_area_id} onChange={e=>setOppForm(p=>({...p,impacted_area_id:e.target.value}))}><option value="">—</option>{bizAreas.map(a=><option key={a.id} value={a.id}>{a.area_name}</option>)}</select></Fld>
                  <Fld lbl={t("discovery.field_responsible")}><select className="mod-select" value={oppForm.responsible_po_id} onChange={e=>setOppForm(p=>({...p,responsible_po_id:e.target.value}))}><option value="">—</option>{poOptions.map(s=><option key={s.stakeholder_id} value={s.stakeholder_id}>{s.full_name}</option>)}</select></Fld>
                  <Fld lbl={t("discovery.field_identified_at")}><input className="mod-input" type="date" value={oppForm.identified_at} onChange={e=>setOppForm(p=>({...p,identified_at:e.target.value}))} /></Fld>
                  <Fld lbl={t("discovery.field_status")}><select className="mod-select" value={oppForm.status} onChange={e=>setOppForm(p=>({...p,status:e.target.value}))}>{["identified","under_investigation","validated","paused","discarded","forwarded_to_roadmap"].map(v=><option key={v} value={v}>{t(`discovery.opp_status_${v}`)}</option>)}</select></Fld>
                  <Fld lbl={t("discovery.field_priority")}><div className="influence-grid">{[1,2,3,4,5].map(n=><button key={n} type="button" className={`influence-btn ${oppForm.priority===n?"influence-btn--active":""}`} onClick={()=>setOppForm(p=>({...p,priority:n}))}>{n}</button>)}</div></Fld>
                </div>
              </div>
              <div className="mod-modal__footer">
                <button className="btn-cancel" onClick={()=>setOppModal(null)}>{t("discovery.btn_cancel")}</button>
                <button className="btn-save" onClick={saveNewOpp} disabled={saving || !productId}>{saving?t("discovery.btn_saving"):t("discovery.btn_save")}</button>
              </div>
            </div>
          </div>
        )}

        {detailModal && (
          <OppDetailModal
            opp={detailModal.opp}
            initialMode={detailModal.mode}
            onClose={()=>setDetailModal(null)}
            onSaved={(updated)=>{
              setOpps(p=>p.map(o=>o.id===updated.id?updated:o));
              if(selectedOpp?.id===updated.id) setSelectedOpp(updated);
            }}
            bizAreas={bizAreas}
            oppStakeholders={oppStakeholders}
          />
        )}

        {skipModal && selectedOpp && (
          <div className="mod-overlay" onClick={()=>!skipSaving&&setSkipModal(null)}>
            <div className="mod-modal" style={{ maxWidth:560 }} onClick={e=>e.stopPropagation()}>
              <div className="mod-modal__header">
                <div>
                  <span className="mod-modal__eyebrow">{t("discovery.skip_modal_eyebrow", { defaultValue:"PHASE CONTROL" })}</span>
                  <h3 className="mod-modal__title">
                    {skipModal.mode==="skip"
                      ? t("discovery.skip_modal_title_skip", { defaultValue:"MARK PHASE AS NOT REQUIRED" })
                      : t("discovery.skip_modal_title_revert", { defaultValue:"REVERT PHASE SKIP" })}
                  </h3>
                </div>
                <button className="mod-modal__close" onClick={()=>!skipSaving&&setSkipModal(null)}>✕</button>
              </div>
              <div className="mod-modal__body">
                {skipModal.mode==="skip" ? (
                  <>
                    <div style={{ fontSize:11, color:"#7899b0", lineHeight:1.6, marginBottom:12 }}>
                      {skipModal.phase === "discover"
                        ? t("discovery.skip_modal_group_message", { defaultValue:"This will mark the entire DISCOVER group as not required for this opportunity. Use this only when discovery activities do not add value for the current context." })
                        : t("discovery.skip_modal_message", { defaultValue:"Provide a short justification for why this phase is not required for the current opportunity." })}
                    </div>
                    <Fld lbl={t("discovery.skip_modal_reason_label", { defaultValue:"Justification" })}>
                      <textarea
                        className="mod-textarea"
                        style={{ minHeight:110 }}
                        value={skipReason}
                        onChange={e=>setSkipReason(e.target.value)}
                        placeholder={t("discovery.skip_modal_reason_placeholder", { defaultValue:"Explain why this phase can be skipped..." })}
                      />
                    </Fld>
                  </>
                ) : (
                  <div style={{ fontSize:11, color:"#7899b0", lineHeight:1.6 }}>
                    {t("discovery.skip_modal_revert_message", { defaultValue:"This will re-activate the phase in the journey and remove the skip mark. Continue?" })}
                  </div>
                )}
              </div>
              <div className="mod-modal__footer">
                <button className="btn-cancel" onClick={()=>setSkipModal(null)} disabled={skipSaving}>{t("discovery.btn_cancel")}</button>
                <button
                  className="btn-save"
                  disabled={skipSaving || (skipModal.mode==="skip" && !skipReason.trim())}
                  onClick={async()=>{
                    try{
                      setSkipSaving(true);
                      if(skipModal.mode==="skip"){
                        await apiPost(`/opportunities/opportunities/${selectedOpp.id}/phase-skips`, { phase: skipModal.phase, reason: skipReason.trim() });
                        const nextPhaseSkips = { ...phaseSkips, [skipModal.phase]: { id:"tmp", phase: skipModal.phase, skipped_at:new Date().toISOString(), reason: skipReason.trim() } as PhaseSkipOut };
                        setPhaseSkips(nextPhaseSkips);
                        setSkipModal(null);
                        setSkipReason("");

                        if(skipModal.phase === "discover"){
                          const sectionMap: DiscoverSection[] = ["understand", "learn", "explore", "experiment", "validate"];
                          const discoverProgress = selectedOpp ? await Promise.allSettled(
                            sectionMap.map(async (section) => {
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
                              const assumptionsList = normalizeList(assumptions);
                              const experimentsList = normalizeList(experiments);
                              const experimentationStatus = getExperimentationStatus(assumptionsList, experimentsList);
                              const status = getDiscoverSectionStatus(section, {
                                problemStatement: problem,
                                jtbdItems: normalizeList(jtbd),
                                researchItems: normalizeList(research),
                                insightItems: normalizeList(insights),
                                solutionItems: normalizeList(solutions),
                                vpcCanvases: Array.isArray(canvases) ? canvases : [],
                                metricItems: normalizeList(metrics),
                                experimentationStatus,
                                phaseSkips: nextPhaseSkips,
                              });
                              return { section, status };
                            })
                          ) : [];
                          const discoverStatuses = discoverProgress
                            .filter(result => result.status === "fulfilled")
                            .map(result => result.value.status);
                          const completeCount = discoverStatuses.filter(status => status==="complete").length;
                          const partialCount = discoverStatuses.filter(status => status==="partial").length;
                          const discoverStatus:TabStatus = completeCount>0 ? (partialCount>0 || completeCount<discoverStatuses.length ? "partial" : "complete") : partialCount>0 ? "partial" : "empty";
                          setTabHasContent(prev => ({ ...prev, discover: discoverStatus }));
                        } else {
                          setTabHasContent(prev => ({ ...prev, [skipModal.phase]: "complete" }));
                        }
                      } else {
                        const phase = skipModal.phase;
                        await apiDelete(`/opportunities/opportunities/${selectedOpp.id}/phase-skips/${phase}`);
                        await reloadPhaseSkips();
                        await loadStageCounts(selectedOpp.id);
                        setSkipModal(null);
                      }
                    }catch{
                      setError(t("discovery.err_save"));
                    }finally{
                      setSkipSaving(false);
                    }
                  }}
                >
                  {skipSaving
                    ? t("discovery.btn_saving")
                    : skipModal.mode==="skip"
                      ? t("discovery.phase_skip_btn_confirm", { defaultValue:"CONFIRM" })
                      : t("discovery.phase_skip_btn_revert", { defaultValue:"REVERT SKIP" })}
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
          <h1 className="mod-header__title">{t("discovery.title")}</h1>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button className="btn-save" onClick={openNewOpp} disabled={!productId}>{t("discovery.btn_new_opp")}</button>
        </div>
      </div>

      {error && <div className="mod-error" style={{ marginBottom:12 }}>⚠ {error}</div>}

      <div style={{ border:`1px solid ${bdr}`, borderRadius:3, overflow:"hidden" }}>
        <table className="mod-table">
          <thead>
            <tr>
              <th>{t("discovery.field_title")}</th>
              <th>{t("discovery.field_origin")}</th>
              <th>{t("discovery.field_status")}</th>
              <th>{t("discovery.field_priority")}</th>
              <th>{t("discovery.current_stage_label")}</th>
            </tr>
          </thead>
          <tbody>
            {pagedOpps.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign:"center", color:"#7899b0" }}>—</td></tr>
            ) : pagedOpps.map(opp=>(
              <tr key={opp.id} style={{ cursor:"pointer" }} onClick={()=>navigate(`/modules/opportunity-journey/${opp.id}`)}>
                <td>
                  <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
                    <span>{opp.title}</span>
                    <span style={{ fontSize:10, color:"#7899b0" }}>
                      {opp.responsible_name
                        ? `${t("intakes.detail.labels.responsible", { defaultValue: "Responsible" })}: ${opp.responsible_name}`
                        : "—"}
                    </span>
                  </div>
                </td>
                <td>{opp.source_type ? t(`discovery.source_type_${opp.source_type}`, { defaultValue:opp.source_type.replace(/_/g," ").toUpperCase() }) : "—"}</td>
                <td><Badge v={opp.status} /></td>
                <td>P{opp.priority}</td>
                <td>{formatStageLabel(t, JOURNEY_STAGE_TO_VIEW[getDisplayedJourneyStage(opp)])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalOppPages > 1 && (
        <div style={{ display:"flex", justifyContent:"flex-end", gap:8, marginTop:12 }}>
          <button className="btn-icon" onClick={()=>setOppPage(p=>Math.max(1,p-1))} disabled={oppPage===1}>{t("backlog.btn_prev")}</button>
          <span style={{ fontSize:11, color:"#7899b0", alignSelf:"center" }}>{oppPage}/{totalOppPages}</span>
          <button className="btn-icon" onClick={()=>setOppPage(p=>Math.min(totalOppPages,p+1))} disabled={oppPage===totalOppPages}>{t("backlog.btn_next")}</button>
        </div>
      )}

      {oppModal === "new" && (
        <div className="mod-overlay" onClick={()=>setOppModal(null)}>
          <div className="mod-modal" onClick={e=>e.stopPropagation()}>
            <div className="mod-modal__header">
              <div>
                <span className="mod-modal__eyebrow">{t("discovery.eyebrow")}</span>
                <h3 className="mod-modal__title">{t("discovery.modal_new_opp_title")}</h3>
              </div>
              <button className="mod-modal__close" onClick={()=>setOppModal(null)}>✕</button>
            </div>
            <div className="mod-modal__body">
              <Fld lbl={t("discovery.field_title")}><input className="mod-input" value={oppForm.title} onChange={e=>setOppForm(p=>({...p,title:e.target.value}))} /></Fld>
              <Fld lbl={t("discovery.field_description")}><textarea className="mod-textarea" value={oppForm.description} onChange={e=>setOppForm(p=>({...p,description:e.target.value}))} /></Fld>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
                <Fld lbl={t("discovery.field_origin")}><select className="mod-select" value={oppForm.origin} onChange={e=>setOppForm(p=>({...p,origin:e.target.value}))}><option value="">—</option>{ORIGIN_KEYS.map(k=><option key={k} value={k}>{t(`discovery.origin_${k}`)}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_impacted_area")}><select className="mod-select" value={oppForm.impacted_area_id} onChange={e=>setOppForm(p=>({...p,impacted_area_id:e.target.value}))}><option value="">—</option>{bizAreas.map(a=><option key={a.id} value={a.id}>{a.area_name}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_responsible")}><select className="mod-select" value={oppForm.responsible_po_id} onChange={e=>setOppForm(p=>({...p,responsible_po_id:e.target.value}))}><option value="">—</option>{poOptions.map(s=><option key={s.stakeholder_id} value={s.stakeholder_id}>{s.full_name}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_identified_at")}><input className="mod-input" type="date" value={oppForm.identified_at} onChange={e=>setOppForm(p=>({...p,identified_at:e.target.value}))} /></Fld>
                <Fld lbl={t("discovery.field_status")}><select className="mod-select" value={oppForm.status} onChange={e=>setOppForm(p=>({...p,status:e.target.value}))}>{["identified","under_investigation","validated","paused","discarded","forwarded_to_roadmap"].map(v=><option key={v} value={v}>{t(`discovery.opp_status_${v}`)}</option>)}</select></Fld>
                <Fld lbl={t("discovery.field_priority")}><div className="influence-grid">{[1,2,3,4,5].map(n=><button key={n} type="button" className={`influence-btn ${oppForm.priority===n?"influence-btn--active":""}`} onClick={()=>setOppForm(p=>({...p,priority:n}))}>{n}</button>)}</div></Fld>
              </div>
            </div>
            <div className="mod-modal__footer">
              <button className="btn-cancel" onClick={()=>setOppModal(null)}>{t("discovery.btn_cancel")}</button>
              <button className="btn-save" onClick={saveNewOpp} disabled={saving || !productId}>{saving?t("discovery.btn_saving"):t("discovery.btn_save")}</button>
            </div>
          </div>
        </div>
      )}

      {detailModal && (
        <OppDetailModal
          opp={detailModal.opp}
          initialMode={detailModal.mode}
          onClose={()=>setDetailModal(null)}
          onSaved={(updated)=>{
            setOpps(p=>p.map(o=>o.id===updated.id?updated:o));
            if(selectedOpp?.id===updated.id) setSelectedOpp(updated);
          }}
          bizAreas={bizAreas}
          oppStakeholders={oppStakeholders}
        />
      )}
    </ModuleLayout>
  );
}
