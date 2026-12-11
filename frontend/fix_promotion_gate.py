#!/usr/bin/env python3
"""Fix the broken Promotion Gate section in DiscoveryPage.tsx."""
import subprocess, sys, os

FILE = "frontend/src/modules/discovery/pages/DiscoveryPage.tsx"

# Step 1: Restore original file from git
print("Restoring original file from git...")
result = subprocess.run(["git", "checkout", "HEAD", "--", FILE], capture_output=True, text=True)
if result.returncode != 0:
    print(f"Git checkout failed: {result.stderr}")
    sys.exit(1)
print("Git restore OK")

with open(FILE, encoding="utf-8") as f:
    content = f.read()
print(f"Original file: {len(content)} chars")

# ── CHANGE 1: Add buildProjectCharterPrefill() after buildBusinessCasePrefill ──
MARKER1 = '    risks_summary: uniqueLinkedRiskLines.join("\\n"),\n  };\n}'
ADDITION1 = '''

function buildProjectCharterPrefill(params:{
  selectedOpp: Opp | null;
  businessCase: BusinessCase | null;
  problemStatement: DiscoveryProblemStatement | null;
  decisions: OppDecision[];
}) {
  const { selectedOpp, businessCase, problemStatement, decisions } = params;
  const approvedDecision = decisions.find(d => d.status === "approved" || d.status === "implemented");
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
}'''
if MARKER1 not in content:
    print("ERROR: MARKER1 not found")
    sys.exit(1)
content = content.replace(MARKER1, MARKER1 + ADDITION1, 1)
print("Change 1 OK: buildProjectCharterPrefill")

# ── CHANGE 2: Add charter prefill useEffect after business case prefill useEffect ──
MARKER2 = "  },[selectedOpp, problemStatement, insightItems, solutionItems, assumptionItems]);"
ADDITION2 = '''

  // Pre-fill Project Charter from prior stage data when no charter exists yet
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
  },[selectedOpp?.id, projectCharter?.id, businessCase?.id, problemStatement?.id]);'''
if MARKER2 not in content:
    print("ERROR: MARKER2 not found")
    sys.exit(1)
content = content.replace(MARKER2, MARKER2 + ADDITION2, 1)
print("Change 2 OK: charter prefill useEffect")

# ── CHANGE 3: Add promotionGateIsBlocked computed values ──
MARKER3 = "  const businessCaseDirty = JSON.stringify(businessCaseForm) !== savedBusinessCaseSnapshot;"
ADDITION3 = '''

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
  const canPromote = !promotionGateIsBlocked && !!projectCharter && charterHasRequiredFields;'''
if MARKER3 not in content:
    print("ERROR: MARKER3 not found")
    sys.exit(1)
content = content.replace(MARKER3, MARKER3 + ADDITION3, 1)
print("Change 3 OK: promotionGateIsBlocked")

# ── CHANGE 4: Replace entire promotion gate render section ──
OLD4_START = '    return (\n      <StageSection title={t("discovery.promotion_gate_label")} subtitle={t("discovery.promotion_gate_stage_subtitle")}>'
OLD4_END = '          <button className="btn-save" onClick={saveProjectCharter}>{projectCharter ? t("discovery.project_charter_btn_update", { defaultValue:"UPDATE PROJECT CHARTER" }) : t("discovery.project_charter_btn_create", { defaultValue:"CREATE PROJECT CHARTER" })}</button>\n        </div>\n      </StageSection>\n    );\n  };'

if OLD4_START not in content:
    print("ERROR: OLD4_START not found")
    sys.exit(1)
if OLD4_END not in content:
    print("ERROR: OLD4_END not found")
    sys.exit(1)

idx_start = content.index(OLD4_START)
idx_end = content.index(OLD4_END) + len(OLD4_END)
OLD4 = content[idx_start:idx_end]

NEW4 = '''    return (
      <StageSection title={t("discovery.promotion_gate_label")} subtitle={t("discovery.promotion_gate_stage_subtitle")}>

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
                  {skipped ? t("discovery.phase_skipped_banner_title",{defaultValue:"NOT REQUIRED"})
                    : ready ? t("discovery.understand_status_complete",{defaultValue:"COMPLETE"})
                    : status === "partial" ? t("discovery.understand_status_in_progress")
                    : t("discovery.understand_status_empty")}
                </div>
              </button>
            );
          })}
        </div>

        {/* Blocking banner when prior stages are incomplete */}
        {promotionGateIsBlocked && (
          <div style={{ display:"flex", alignItems:"flex-start", gap:10, padding:"12px 14px", borderRadius:3, background:"rgba(255,153,0,0.06)", border:"1px solid rgba(255,153,0,0.3)", borderLeft:"3px solid rgba(255,153,0,0.7)", marginBottom:16 }}>
            <span style={{ fontSize:16, color:"rgba(255,153,0,0.8)", flexShrink:0, marginTop:1 }}>⚠</span>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:10, color:"#ff9900", letterSpacing:1, marginBottom:4 }}>
                {t("discovery.promotion_gate_blocked_title",{defaultValue:"ETAPAS INCOMPLETAS — FORMALIZAÇÃO BLOQUEADA"})}
              </div>
              <div style={{ fontSize:11, color:"#7899b0", lineHeight:1.6, marginBottom:10 }}>
                {t("discovery.promotion_gate_blocked_body",{defaultValue:"Complete as etapas abaixo antes de formalizar a iniciativa. As pendências são o que falta ser preenchido em cada etapa da jornada."})}
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                {!promotionGateStageReadiness.discover && (
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ fontSize:9, color:"#ff9900" }}>→</span>
                    <button type="button" className="btn-icon" style={{ fontSize:9, color:"#ff9900", borderColor:"rgba(255,153,0,0.4)" }} onClick={()=>setViewStage("discover")}>
                      {formatStageLabel(t,"discover")} — {t("discovery.promotion_gate_pending_link",{defaultValue:"ver pendências"})}
                    </button>
                  </div>
                )}
                {!promotionGateStageReadiness.evaluate && (
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ fontSize:9, color:"#ff9900" }}>→</span>
                    <button type="button" className="btn-icon" style={{ fontSize:9, color:"#ff9900", borderColor:"rgba(255,153,0,0.4)" }} onClick={()=>setViewStage("evaluate")}>
                      {formatStageLabel(t,"evaluate")} — {t("discovery.promotion_gate_pending_link",{defaultValue:"ver pendências"})}
                    </button>
                  </div>
                )}
                {!promotionGateStageReadiness.decide && (
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ fontSize:9, color:"#ff9900" }}>→</span>
                    <button type="button" className="btn-icon" style={{ fontSize:9, color:"#ff9900", borderColor:"rgba(255,153,0,0.4)" }} onClick={()=>setViewStage("decide")}>
                      {formatStageLabel(t,"decide")} — {t("discovery.promotion_gate_pending_link",{defaultValue:"ver pendências"})}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Lean Project Charter form */}
        <div style={{ opacity: promotionGateIsBlocked ? 0.5 : 1, pointerEvents: promotionGateIsBlocked ? "none" : "auto" }}>
          <div style={{ fontSize:9, color:"#00d4ff", letterSpacing:2, marginBottom:10 }}>
            {t("discovery.project_charter_eyebrow",{defaultValue:"LEAN PROJECT CHARTER"})}
          </div>
          {!projectCharter && (businessCase || problemStatement) && (
            <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 12px", background:"rgba(0,212,255,0.04)", border:"1px solid rgba(0,212,255,0.15)", borderRadius:3, marginBottom:12 }}>
              <span style={{ fontSize:11, color:"#00d4ff" }}>✦</span>
              <span style={{ fontSize:10, color:"#7899b0", lineHeight:1.5 }}>
                {t("discovery.project_charter_prefill_notice",{defaultValue:"Campos pré-preenchidos com informações das etapas anteriores. Revise e ajuste antes de salvar."})}
              </span>
            </div>
          )}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <div className="mod-field">
              <label className="mod-field__label" style={{ display:"flex", alignItems:"center", gap:4 }}>
                {t("discovery.project_charter_field_project_name")}<span style={{ color:"#ff4466", fontSize:10 }}> *</span>
              </label>
              <input className="mod-input" value={projectCharterForm.project_name}
                onChange={e=>setProjectCharterForm(p=>({...p,project_name:e.target.value}))}
                style={{ borderColor:!projectCharterForm.project_name.trim()?"rgba(255,70,100,0.4)":undefined }} />
              {!projectCharterForm.project_name.trim() && (
                <div
