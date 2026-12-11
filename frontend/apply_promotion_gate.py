#!/usr/bin/env python3
"""Apply Promotion Gate improvements to DiscoveryPage.tsx - clean version"""
import sys

FILE = "frontend/src/modules/discovery/pages/DiscoveryPage.tsx"

with open(FILE, encoding="utf-8") as f:
    content = f.read()

print(f"File loaded: {len(content)} chars, {content.count(chr(10))} lines")

# CHANGE 1: buildProjectCharterPrefill function
M1 = '    risks_summary: uniqueLinkedRiskLines.join("\\n"),\n  };\n}'
if M1 not in content:
    print("ERROR: M1 not found"); sys.exit(1)
content = content.replace(M1, M1 + '''

function buildProjectCharterPrefill(params:{
  selectedOpp: Opp | null;
  businessCase: BusinessCase | null;
  problemStatement: DiscoveryProblemStatement | null;
  decisions: OppDecision[];
}) {
  const { selectedOpp, businessCase, problemStatement, decisions } = params;
  const approvedDecision = decisions.find(d => d.status === "approved");
  return {
    project_name: selectedOpp?.title ?? "",
    project_purpose: businessCase?.executive_summary || problemStatement?.observed_problem || "",
    business_objective: businessCase?.go_no_go_recommendation || businessCase?.expected_benefits || approvedDecision?.decision || "",
    objectives: businessCase?.success_metrics || "",
    scope_in: businessCase?.proposed_solution || "",
    scope_out: businessCase?.constraints || "",
    success_criteria: businessCase?.target_outcome || businessCase?.success_metrics || "",
    high_level_requirements: businessCase?.critical_dependencies || "",
    major_deliverables: "",
    high_level_timeline: businessCase?.implementation_horizon || businessCase?.time_to_value || "",
    budget_summary: businessCase?.estimated_cost || "",
    risks_summary: businessCase?.risks_summary || "",
    assumptions_constraints: [businessCase?.assumptions, problemStatement?.consequence_of_inaction].filter(Boolean).join("\\n"),
    sponsor_name: businessCase?.sponsor_name || selectedOpp?.sponsor_name || "",
    project_manager_name: businessCase?.owner_name || "",
  };
}''', 1)
print("Change 1 OK")

# CHANGE 2: charter prefill useEffect
M2 = "  },[selectedOpp, problemStatement, insightItems, solutionItems, assumptionItems]);"
if M2 not in content:
    print("ERROR: M2 not found"); sys.exit(1)
content = content.replace(M2, M2 + """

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
  },[selectedOpp?.id, projectCharter?.id, businessCase?.id, problemStatement?.id]);""", 1)
print("Change 2 OK")

# CHANGE 3: computed gate values
M3 = "  const businessCaseDirty = JSON.stringify(businessCaseForm) !== savedBusinessCaseSnapshot;"
if M3 not in content:
    print("ERROR: M3 not found"); sys.exit(1)
content = content.replace(M3, M3 + """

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
  const charterHasRequiredFields = !!projectCharterForm.project_name.trim() && !!projectCharterForm.business_objective.trim();
  const canPromote = !promotionGateIsBlocked && !!projectCharter && charterHasRequiredFields;""", 1)
print("Change 3 OK")

# CHANGE 4: Replace promotion gate render section
# Find the entire promotion gate section from opening to closing
START = '      <StageSection title={t("discovery.promotion_gate_label")} subtitle={t("discovery.promotion_gate_stage_subtitle")}>'
END = '      </StageSection>\n    );\n  };'

if START not in content:
    print("ERROR: START not found"); sys.exit(1)
if END not in content:
    print("ERROR: END not found"); sys.exit(1)

idx_start = content.index(START)
idx_end = content.index(END, idx_start) + len(END)
old_section = content[idx_start:idx_end]
print(f"Found old section: {len(old_section)} chars")

# Build the new section — same indentation as original (8sp for direct children of StageSection)
readiness = """      <StageSection title={t("discovery.promotion_gate_label")} subtitle={t("discovery.promotion_gate_stage_subtitle")}>

        {/* Stage Readiness Summary */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:16 }}>
          {(["discover","evaluate","decide"] as const).map(stage=>{
            const ready = promotionGateStageReadiness[stage];
            const skipped = !!phaseSkips[stage];
            const status = tabHasContent[stage as ViewStage];
            const color = ready ? "#00ff88" : status === "partial" ? "#ff9900" : "rgba(0,212,255,0.3)";
            return (
              <button key={stage} type="button" onClick={()=>setViewStage(stage as ViewStage)}
                style={{ border:"1px solid "+color+"55", background:color+"08", padding:"10px 12px", borderRadius:3, cursor:"pointer", textAlign:"left", transition:"all 0.15s" }}>
                <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:4 }}>
                  <span style={{ width:8, height:8, borderRadius:"50%", background:color, flexShrink:0, boxShadow:ready?"0 0 5px "+color:"none" }} />
                  <div style={{ fontSize:9, color, letterSpacing:1 }}>{formatStageLabel(t, stage as ViewStage)}</div>
                </div>
                <div style={{ fontSize:10, color: ready ? "#9ff7cf" : status === "partial" ? "#ffb84d" : "#7899b0" }}>
                  {skipped ? "NOT REQUIRED" : ready ? "COMPLETE" : status === "partial" ? "IN PROGRESS" : "NOT STARTED"}
                </div>
              </button>
            );
          })}
        </div>

        {/* Blocking banner */}
        {promotionGateIsBlocked && (
          <div style={{ display:"flex", alignItems:"flex-start", gap:10, padding:"12px 14px", borderRadius:3, background:"rgba(255,153,0,0.06)", border:"1px solid rgba(255,153,0,0.3)", borderLeft:"3px solid rgba(255,153,0,0.7)", marginBottom:16 }}>
            <span style={{ fontSize:16, color:"rgba(255,153,0,0.8)", flexShrink:0, marginTop:1 }}>⚠</span>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:10, color:"#ff9900", letterSpacing:1, marginBottom:4 }}>ETAPAS INCOMPLETAS — FORMALIZAÇÃO BLOQUEADA</div>
              <div style={{ fontSize:11, color:"#7899b0", lineHeight:1.6, marginBottom:10 }}>Complete as etapas abaixo antes de formalizar a iniciativa.</div>
              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                {!promotionGateStageReadiness.discover && (<div style={{ display:"flex", alignItems:"center", gap:8 }}><span style={{ color:"#ff9900", fontSize:9 }}>→</span><button type="button" className="btn-icon" style={{ fontSize:9, color:"#ff9900", borderColor:"rgba(255,153,0,0.4)" }} onClick={()=>setViewStage("discover")}>{formatStageLabel(t,"discover")} — ver pendências</button></div>)}
                {!promotionGateStageReadiness.evaluate && (<div style={{ display:"flex", alignItems:"center", gap:8 }}><span style={{ color:"#ff9900", fontSize:9 }}>→</span><button type="button" className="btn-icon" style={{ fontSize:9, color:"#ff9900", borderColor:"rgba(255,153,0,0.4)" }} onClick={()=>setViewStage("evaluate")}>{formatStageLabel(t,"evaluate")} — ver pendências</button></div>)}
                {!promotionGateStageReadiness.decide && (<div style={{ display:"flex", alignItems:"center", gap:8 }}><span style={{ color:"#ff9900", fontSize:9 }}>→</span><button type="button" className="btn-icon" style={{ fontSize:9, color:"#ff9900", borderColor:"rgba(255,153,0,0.4)" }} onClick={()=>setViewStage("decide")}>{formatStageLabel(t,"decide")} — ver pendências</button></div>)}
              </div>
            </div>
          </div>
        )}

        {/* Pre-fill notice */}
        {!projectCharter && (businessCase || problemStatement) && (
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderRadius:3, marginBottom:12 }}>
            <span style={{ fontSize:11, color:"#00d4ff" }}>✦</span>
            <span style={{ fontSize:10, color:"#7899b0" }}>Campos pré-preenchidos com informações das etapas anteriores.
