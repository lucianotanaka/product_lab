import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  Fld,
  StageSection,
  TextAreaField,
} from "./OpportunityJourneyShared";

export interface OpportunityBusinessCase {
  id: string;
  opportunity_id: string;
  product_id: number;
  title: string;
  executive_summary?: string;
  problem_statement?: string;
  current_scenario?: string;
  proposed_solution?: string;
  expected_benefits?: string;
  strategic_alignment?: string;
  financial_impact?: string;
  estimated_cost?: string;
  estimated_effort?: string;
  risks_summary?: string;
  dependencies_summary?: string;
  assumptions?: string;
  constraints?: string;
  go_no_go_recommendation?: string;
  success_metrics?: string;
  baseline?: string;
  target_outcome?: string;
  alternatives_considered?: string;
  recommended_option?: string;
  why_this_option?: string;
  consequence_of_inaction?: string;
  cost_of_delay?: string;
  key_stakeholders?: string;
  critical_dependencies?: string;
  dependency_readiness?: string;
  risk_mitigation_plan?: string;
  contingency_plan?: string;
  implementation_horizon?: string;
  time_to_value?: string;
  decision_rationale?: string;
  evidence_strength?: string;
  confidence_level?: string;
  owner_name?: string;
  sponsor_name?: string;
  status: string;
}

export type OpportunityBusinessCaseForm = {
  title: string;
  executive_summary: string;
  problem_statement: string;
  current_scenario: string;
  proposed_solution: string;
  expected_benefits: string;
  strategic_alignment: string;
  financial_impact: string;
  estimated_cost: string;
  estimated_effort: string;
  risks_summary: string;
  dependencies_summary: string;
  assumptions: string;
  constraints: string;
  go_no_go_recommendation: string;
  success_metrics: string;
  baseline: string;
  target_outcome: string;
  alternatives_considered: string;
  recommended_option: string;
  why_this_option: string;
  consequence_of_inaction: string;
  cost_of_delay: string;
  key_stakeholders: string;
  critical_dependencies: string;
  dependency_readiness: string;
  risk_mitigation_plan: string;
  contingency_plan: string;
  implementation_horizon: string;
  time_to_value: string;
  decision_rationale: string;
  evidence_strength: string;
  confidence_level: string;
  owner_name: string;
  sponsor_name: string;
  status: string;
};

type BusinessCaseTab =
  | "overview"
  | "value"
  | "delivery"
  | "risk_governance"
  | "decision";

interface OpportunityEvaluateProps {
  businessCaseForm: OpportunityBusinessCaseForm;
  setBusinessCaseForm: React.Dispatch<React.SetStateAction<OpportunityBusinessCaseForm>>;
  businessCaseTab: BusinessCaseTab;
  setBusinessCaseTab: React.Dispatch<React.SetStateAction<BusinessCaseTab>>;
  showBusinessCaseInfo: boolean;
  setShowBusinessCaseInfo: React.Dispatch<React.SetStateAction<boolean>>;
  exportingBusinessCasePdf: boolean;
  businessCaseDirty: boolean;
  exportBusinessCasePdf: () => Promise<void>;
  saveBusinessCase: () => Promise<void>;
  getBusinessCaseTabDirty: (tab: BusinessCaseTab) => boolean;
  businessCaseInfoText: string;
}

function getTabProgress(values: Array<string | undefined>) {
  const total = values.length;
  const filled = values.filter((value) => !!value?.trim()).length;
  const pending = total - filled;
  return { total, filled, pending, complete: pending === 0 };
}

function businessCaseTabButtonStyle(active: boolean, dirty: boolean): React.CSSProperties {
  return {
    fontSize: 9,
    padding: "7px 12px",
    cursor: "pointer",
    letterSpacing: 1,
    fontFamily: "var(--font-mono,monospace)",
    borderRadius: 2,
    border: `1px solid ${
      active ? "#2d7aad" : dirty ? "rgba(255,153,0,0.45)" : "rgba(0,212,255,0.2)"
    }`,
    background: active ? "#1a4a6b" : dirty ? "rgba(255,153,0,0.08)" : "transparent",
    color: active ? "#e0f0ff" : dirty ? "#ffb84d" : "#7899b0",
    fontWeight: active ? 700 : 400,
    transition: "all 0.15s",
  };
}

function businessCaseTabMetaStyle(active: boolean, complete: boolean): React.CSSProperties {
  return {
    fontSize: 8,
    letterSpacing: 0.6,
    color: complete ? (active ? "#9ff7cf" : "#6fbe97") : active ? "#9fb7c7" : "#5f7685",
    textTransform: "none",
  };
}

export function OpportunityEvaluate({
  businessCaseForm,
  setBusinessCaseForm,
  businessCaseTab,
  setBusinessCaseTab,
  showBusinessCaseInfo,
  setShowBusinessCaseInfo,
  exportingBusinessCasePdf,
  businessCaseDirty,
  exportBusinessCasePdf,
  saveBusinessCase,
  getBusinessCaseTabDirty,
  businessCaseInfoText,
}: OpportunityEvaluateProps) {
  const { t } = useTranslation();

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

  const updateForm = useCallback(
    (key: keyof OpportunityBusinessCaseForm, value: string) => {
      setBusinessCaseForm((current) => ({ ...current, [key]: value }));
    },
    [setBusinessCaseForm],
  );

  return (
    <StageSection title={t("discovery.evaluate_title")} subtitle={t("discovery.evaluate_subtitle")}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          marginBottom: 8,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 9, color: "#00d4ff", letterSpacing: 2 }}>
            {t("discovery.business_case_eyebrow")}
          </div>
          <button
            type="button"
            onClick={() => setShowBusinessCaseInfo((value) => !value)}
            title={t("discovery.business_case_info_title", {
              defaultValue: "Informações sobre business case",
            })}
            style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              border: "1px solid rgba(0,212,255,0.4)",
              background: "rgba(0,212,255,0.08)",
              color: "#00d4ff",
              fontSize: 9,
              fontWeight: 700,
              cursor: "pointer",
              lineHeight: "14px",
              textAlign: "center",
              flexShrink: 0,
            }}
          >
            i
          </button>
        </div>
        <button
          type="button"
          className="btn-icon"
          onClick={exportBusinessCasePdf}
          disabled={exportingBusinessCasePdf || !businessCaseForm.title.trim()}
          style={{ fontSize: 9, padding: "7px 12px", whiteSpace: "nowrap" }}
        >
          {exportingBusinessCasePdf
            ? t("discovery.business_case_btn_exporting_pdf", { defaultValue: "EXPORTING PDF..." })
            : t("discovery.business_case_btn_export_pdf", { defaultValue: "EXPORT PDF" })}
        </button>
      </div>

      {showBusinessCaseInfo && (
        <div
          style={{
            marginBottom: 12,
            padding: "10px 12px",
            background: "rgba(0,212,255,0.04)",
            border: "1px solid rgba(0,212,255,0.15)",
            borderLeft: "3px solid rgba(0,212,255,0.4)",
            borderRadius: 3,
          }}
        >
          <pre
            style={{
              fontSize: 10,
              color: "#7899b0",
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
              margin: 0,
              fontFamily: "inherit",
            }}
          >
            {businessCaseInfoText}
          </pre>
          <div style={{ marginTop: 8, textAlign: "right" }}>
            <button
              className="btn-icon"
              style={{ fontSize: 8, padding: "3px 8px" }}
              onClick={() => setShowBusinessCaseInfo(false)}
            >
              {t("discovery.btn_close")}
            </button>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 12, marginBottom: 12 }}>
        <Fld
          lbl={t("discovery.business_case_field_title")}
          info={t("discovery.business_case_help_title_field", {
            defaultValue:
              "Name the business case clearly so stakeholders can quickly recognize the opportunity under evaluation.",
          })}
        >
          <input
            className="mod-input"
            value={businessCaseForm.title}
            onChange={(e) => updateForm("title", e.target.value)}
          />
        </Fld>
        <Fld
          lbl={t("discovery.business_case_field_status")}
          info={t("discovery.business_case_help_status_field", {
            defaultValue:
              "Indicate the current review stage of the business case, such as draft, under review, approved or rejected.",
          })}
        >
          <select
            className="mod-select"
            value={businessCaseForm.status}
            onChange={(e) => updateForm("status", e.target.value)}
          >
            <option value="draft">{t("discovery.business_case_status_draft")}</option>
            <option value="in_review">{t("discovery.business_case_status_in_review")}</option>
            <option value="approved">{t("discovery.business_case_status_approved")}</option>
            <option value="rejected">{t("discovery.business_case_status_rejected")}</option>
          </select>
        </Fld>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 12,
        }}
      >
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            style={businessCaseTabButtonStyle(
              businessCaseTab === "overview",
              getBusinessCaseTabDirty("overview"),
            )}
            onClick={() => setBusinessCaseTab("overview")}
          >
            <span>{t("discovery.business_case_tab_overview", { defaultValue: "OVERVIEW" })}</span>{" "}
            <span style={businessCaseTabMetaStyle(businessCaseTab === "overview", overviewProgress.complete)}>
              (
              {overviewProgress.complete
                ? t("discovery.business_case_tab_complete", { defaultValue: "Complete" })
                : t("discovery.business_case_tab_filled", {
                    count: overviewProgress.filled,
                    total: overviewProgress.total,
                    defaultValue: `${overviewProgress.filled}/${overviewProgress.total} filled`,
                  })}
              )
            </span>
          </button>
          <button
            type="button"
            style={businessCaseTabButtonStyle(
              businessCaseTab === "value",
              getBusinessCaseTabDirty("value"),
            )}
            onClick={() => setBusinessCaseTab("value")}
          >
            <span>{t("discovery.business_case_tab_value", { defaultValue: "VALUE" })}</span>{" "}
            <span style={businessCaseTabMetaStyle(businessCaseTab === "value", valueProgress.complete)}>
              (
              {valueProgress.complete
                ? t("discovery.business_case_tab_complete", { defaultValue: "Complete" })
                : t("discovery.business_case_tab_filled", {
                    count: valueProgress.filled,
                    total: valueProgress.total,
                    defaultValue: `${valueProgress.filled}/${valueProgress.total} filled`,
                  })}
              )
            </span>
          </button>
          <button
            type="button"
            style={businessCaseTabButtonStyle(
              businessCaseTab === "delivery",
              getBusinessCaseTabDirty("delivery"),
            )}
            onClick={() => setBusinessCaseTab("delivery")}
          >
            <span>{t("discovery.business_case_tab_delivery", { defaultValue: "DELIVERY" })}</span>{" "}
            <span
              style={businessCaseTabMetaStyle(businessCaseTab === "delivery", deliveryProgress.complete)}
            >
              (
              {deliveryProgress.complete
                ? t("discovery.business_case_tab_complete", { defaultValue: "Complete" })
                : t("discovery.business_case_tab_filled", {
                    count: deliveryProgress.filled,
                    total: deliveryProgress.total,
                    defaultValue: `${deliveryProgress.filled}/${deliveryProgress.total} filled`,
                  })}
              )
            </span>
          </button>
          <button
            type="button"
            style={businessCaseTabButtonStyle(
              businessCaseTab === "risk_governance",
              getBusinessCaseTabDirty("risk_governance"),
            )}
            onClick={() => setBusinessCaseTab("risk_governance")}
          >
            <span>
              {t("discovery.business_case_tab_risk_governance", { defaultValue: "RISK & GOVERNANCE" })}
            </span>{" "}
            <span
              style={businessCaseTabMetaStyle(
                businessCaseTab === "risk_governance",
                riskGovernanceProgress.complete,
              )}
            >
              (
              {riskGovernanceProgress.complete
                ? t("discovery.business_case_tab_complete", { defaultValue: "Complete" })
                : t("discovery.business_case_tab_filled", {
                    count: riskGovernanceProgress.filled,
                    total: riskGovernanceProgress.total,
                    defaultValue: `${riskGovernanceProgress.filled}/${riskGovernanceProgress.total} filled`,
                  })}
              )
            </span>
          </button>
          <button
            type="button"
            style={businessCaseTabButtonStyle(
              businessCaseTab === "decision",
              getBusinessCaseTabDirty("decision"),
            )}
            onClick={() => setBusinessCaseTab("decision")}
          >
            <span>{t("discovery.business_case_tab_decision", { defaultValue: "DECISION" })}</span>{" "}
            <span style={businessCaseTabMetaStyle(businessCaseTab === "decision", decisionProgress.complete)}>
              (
              {decisionProgress.complete
                ? t("discovery.business_case_tab_complete", { defaultValue: "Complete" })
                : t("discovery.business_case_tab_filled", {
                    count: decisionProgress.filled,
                    total: decisionProgress.total,
                    defaultValue: `${decisionProgress.filled}/${decisionProgress.total} filled`,
                  })}
              )
            </span>
          </button>
        </div>
        {businessCaseDirty && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 10px",
              border: "1px solid rgba(255,153,0,0.35)",
              background: "rgba(255,153,0,0.08)",
              color: "#ffb84d",
              fontSize: 9,
              letterSpacing: 0.6,
              borderRadius: 2,
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#ff9900",
                boxShadow: "0 0 4px rgba(255,153,0,0.7)",
              }}
            />
            {t("discovery.business_case_unsaved_changes", { defaultValue: "Unsaved changes" })}
          </div>
        )}
      </div>

      <div style={{ maxHeight: "calc(100vh - 360px)", overflowY: "auto", paddingRight: 8 }}>
        {businessCaseTab === "overview" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <TextAreaField
              label={t("discovery.business_case_field_executive_summary")}
              info={t("discovery.business_case_help_executive_summary", {
                defaultValue:
                  "Summarize the opportunity, the rationale and the recommendation in a concise executive view.",
              })}
              value={businessCaseForm.executive_summary}
              onChange={(value) => updateForm("executive_summary", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_problem_statement")}
              info={t("discovery.business_case_help_problem_statement", {
                defaultValue: "Describe the business problem that justifies the investment decision.",
              })}
              value={businessCaseForm.problem_statement}
              onChange={(value) => updateForm("problem_statement", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_current_scenario")}
              info={t("discovery.business_case_help_current_scenario", {
                defaultValue: "Explain the current situation, including how the process or context works today.",
              })}
              value={businessCaseForm.current_scenario}
              onChange={(value) => updateForm("current_scenario", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_proposed_solution")}
              info={t("discovery.business_case_help_proposed_solution", {
                defaultValue: "Describe the proposed solution direction at a level sufficient for evaluation.",
              })}
              value={businessCaseForm.proposed_solution}
              onChange={(value) => updateForm("proposed_solution", value)}
            />
          </div>
        )}

        {businessCaseTab === "value" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <TextAreaField
              label={t("discovery.business_case_field_expected_benefits")}
              info={t("discovery.business_case_help_expected_benefits", {
                defaultValue:
                  "Register the expected benefits for users, operations or the business if the opportunity is implemented.",
              })}
              value={businessCaseForm.expected_benefits}
              onChange={(value) => updateForm("expected_benefits", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_strategic_alignment")}
              info={t("discovery.business_case_help_strategic_alignment", {
                defaultValue:
                  "Explain how this opportunity supports product, business or organizational strategy.",
              })}
              value={businessCaseForm.strategic_alignment}
              onChange={(value) => updateForm("strategic_alignment", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_financial_impact")}
              info={t("discovery.business_case_help_financial_impact", {
                defaultValue:
                  "Describe the expected financial effect, such as savings, revenue impact or avoided losses.",
              })}
              value={businessCaseForm.financial_impact}
              onChange={(value) => updateForm("financial_impact", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_success_metrics")}
              info={t("discovery.business_case_help_success_metrics", {
                defaultValue:
                  "List the outcomes or indicators that will demonstrate whether the initiative generated value.",
              })}
              value={businessCaseForm.success_metrics}
              onChange={(value) => updateForm("success_metrics", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_baseline")}
              info={t("discovery.business_case_help_baseline", {
                defaultValue:
                  "Record the current baseline so improvement can be measured against the present state.",
              })}
              value={businessCaseForm.baseline}
              onChange={(value) => updateForm("baseline", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_target_outcome")}
              info={t("discovery.business_case_help_target_outcome", {
                defaultValue: "Define the target outcome expected after implementation or validation.",
              })}
              value={businessCaseForm.target_outcome}
              onChange={(value) => updateForm("target_outcome", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_consequence_of_inaction")}
              info={t("discovery.business_case_help_consequence_of_inaction", {
                defaultValue: "Explain what is likely to happen if the organization chooses not to act.",
              })}
              value={businessCaseForm.consequence_of_inaction}
              onChange={(value) => updateForm("consequence_of_inaction", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_cost_of_delay")}
              info={t("discovery.business_case_help_cost_of_delay", {
                defaultValue: "Describe the impact of postponing the decision or delaying implementation.",
              })}
              value={businessCaseForm.cost_of_delay}
              onChange={(value) => updateForm("cost_of_delay", value)}
            />
          </div>
        )}

        {businessCaseTab === "delivery" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <TextAreaField
              label={t("discovery.business_case_field_estimated_cost")}
              info={t("discovery.business_case_help_estimated_cost", {
                defaultValue:
                  "Estimate the financial cost required to deliver the initiative at the expected scope.",
              })}
              value={businessCaseForm.estimated_cost}
              onChange={(value) => updateForm("estimated_cost", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_estimated_effort")}
              info={t("discovery.business_case_help_estimated_effort", {
                defaultValue:
                  "Estimate the level of effort, capacity or time needed to execute the initiative.",
              })}
              value={businessCaseForm.estimated_effort}
              onChange={(value) => updateForm("estimated_effort", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_dependencies_summary")}
              info={t("discovery.business_case_help_dependencies_summary", {
                defaultValue:
                  "Register the most important dependencies that influence delivery or viability.",
              })}
              value={businessCaseForm.dependencies_summary}
              onChange={(value) => updateForm("dependencies_summary", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_critical_dependencies")}
              info={t("discovery.business_case_help_critical_dependencies", {
                defaultValue:
                  "Detail the dependencies that are critical for the initiative to move forward.",
              })}
              value={businessCaseForm.critical_dependencies}
              onChange={(value) => updateForm("critical_dependencies", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_dependency_readiness")}
              info={t("discovery.business_case_help_dependency_readiness", {
                defaultValue: "Assess whether the required dependencies are available, aligned and ready.",
              })}
              value={businessCaseForm.dependency_readiness}
              onChange={(value) => updateForm("dependency_readiness", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_implementation_horizon")}
              info={t("discovery.business_case_help_implementation_horizon", {
                defaultValue:
                  "Indicate the expected implementation horizon, such as short, medium or long term.",
              })}
              value={businessCaseForm.implementation_horizon}
              onChange={(value) => updateForm("implementation_horizon", value)}
              minHeight={44}
            />
            <TextAreaField
              label={t("discovery.business_case_field_time_to_value")}
              info={t("discovery.business_case_help_time_to_value", {
                defaultValue:
                  "Estimate how long it should take until meaningful value starts being realized.",
              })}
              value={businessCaseForm.time_to_value}
              onChange={(value) => updateForm("time_to_value", value)}
              minHeight={44}
            />
          </div>
        )}

        {businessCaseTab === "risk_governance" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <TextAreaField
              label={t("discovery.business_case_field_risks_summary")}
              info={t("discovery.business_case_help_risks_summary", {
                defaultValue:
                  "Summarize the main risks that could affect success, cost, timing or adoption.",
              })}
              value={businessCaseForm.risks_summary}
              onChange={(value) => updateForm("risks_summary", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_risk_mitigation_plan")}
              info={t("discovery.business_case_help_risk_mitigation_plan", {
                defaultValue: "Describe how the main identified risks can be reduced or managed.",
              })}
              value={businessCaseForm.risk_mitigation_plan}
              onChange={(value) => updateForm("risk_mitigation_plan", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_contingency_plan")}
              info={t("discovery.business_case_help_contingency_plan", {
                defaultValue:
                  "Explain what fallback or response plan should be used if key risks materialize.",
              })}
              value={businessCaseForm.contingency_plan}
              onChange={(value) => updateForm("contingency_plan", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_assumptions")}
              info={t("discovery.business_case_help_assumptions", {
                defaultValue: "List the assumptions considered true for this analysis to remain valid.",
              })}
              value={businessCaseForm.assumptions}
              onChange={(value) => updateForm("assumptions", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_constraints")}
              info={t("discovery.business_case_help_constraints", {
                defaultValue:
                  "Describe the restrictions, limitations or boundaries that shape the recommendation.",
              })}
              value={businessCaseForm.constraints}
              onChange={(value) => updateForm("constraints", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_key_stakeholders")}
              info={t("discovery.business_case_help_key_stakeholders", {
                defaultValue:
                  "Identify the key stakeholders affected by, sponsoring or influencing the decision.",
              })}
              value={businessCaseForm.key_stakeholders}
              onChange={(value) => updateForm("key_stakeholders", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_owner_name")}
              info={t("discovery.business_case_help_owner_name", {
                defaultValue:
                  "Record who owns the business case and is accountable for moving it forward.",
              })}
              value={businessCaseForm.owner_name}
              onChange={(value) => updateForm("owner_name", value)}
              minHeight={44}
            />
            <TextAreaField
              label={t("discovery.business_case_field_sponsor_name")}
              info={t("discovery.business_case_help_sponsor_name", {
                defaultValue:
                  "Record the sponsor who supports or authorizes the initiative from a business perspective.",
              })}
              value={businessCaseForm.sponsor_name}
              onChange={(value) => updateForm("sponsor_name", value)}
              minHeight={44}
            />
          </div>
        )}

        {businessCaseTab === "decision" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <TextAreaField
              label={t("discovery.business_case_field_go_no_go_recommendation")}
              info={t("discovery.business_case_help_go_no_go_recommendation", {
                defaultValue:
                  "State whether the recommendation is to proceed, not proceed or revisit before deciding.",
              })}
              value={businessCaseForm.go_no_go_recommendation}
              onChange={(value) => updateForm("go_no_go_recommendation", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_recommended_option")}
              info={t("discovery.business_case_help_recommended_option", {
                defaultValue:
                  "Identify the option that should be recommended among the evaluated alternatives.",
              })}
              value={businessCaseForm.recommended_option}
              onChange={(value) => updateForm("recommended_option", value)}
              minHeight={44}
            />
            <TextAreaField
              label={t("discovery.business_case_field_alternatives_considered")}
              info={t("discovery.business_case_help_alternatives_considered", {
                defaultValue:
                  "List the main alternatives considered before arriving at the recommendation.",
              })}
              value={businessCaseForm.alternatives_considered}
              onChange={(value) => updateForm("alternatives_considered", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_why_this_option")}
              info={t("discovery.business_case_help_why_this_option", {
                defaultValue:
                  "Explain why the recommended option is stronger than the other available alternatives.",
              })}
              value={businessCaseForm.why_this_option}
              onChange={(value) => updateForm("why_this_option", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_decision_rationale")}
              info={t("discovery.business_case_help_decision_rationale", {
                defaultValue:
                  "Summarize the reasoning that supports the final recommendation and decision path.",
              })}
              value={businessCaseForm.decision_rationale}
              onChange={(value) => updateForm("decision_rationale", value)}
            />
            <TextAreaField
              label={t("discovery.business_case_field_evidence_strength")}
              info={t("discovery.business_case_help_evidence_strength", {
                defaultValue:
                  "Assess how strong and reliable the supporting evidence is for this recommendation.",
              })}
              value={businessCaseForm.evidence_strength}
              onChange={(value) => updateForm("evidence_strength", value)}
              minHeight={44}
            />
            <TextAreaField
              label={t("discovery.business_case_field_confidence_level")}
              info={t("discovery.business_case_help_confidence_level", {
                defaultValue:
                  "Indicate the confidence level in the analysis and recommendation given the available evidence.",
              })}
              value={businessCaseForm.confidence_level}
              onChange={(value) => updateForm("confidence_level", value)}
              minHeight={44}
            />
          </div>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
        <button
          className="btn-save"
          onClick={saveBusinessCase}
          disabled={!businessCaseDirty}
          style={
            businessCaseDirty
              ? { boxShadow: "0 0 0 1px rgba(255,153,0,0.35), 0 0 12px rgba(255,153,0,0.18)" }
              : undefined
          }
        >
          {t("discovery.btn_save")}
        </button>
      </div>
    </StageSection>
  );
}
