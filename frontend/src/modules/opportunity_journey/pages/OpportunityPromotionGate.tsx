import React from "react";
import { useTranslation } from "react-i18next";
import { StageSection, Fld, TextAreaField } from "./OpportunityJourneyShared";

export interface OpportunityProjectCharter {
  id: string;
  business_case_id?: string | null;
  opportunity_id?: string | null;
  roadmap_item_id?: string | null;
  product_id: number;
  project_name: string;
  project_purpose?: string;
  problem_statement?: string;
  business_objective?: string;
  objectives?: string;
  expected_outcomes?: string;
  scope_in?: string;
  scope_out?: string;
  out_of_scope?: string;
  benefited_areas?: string;
  key_stakeholders?: string;
  success_criteria?: string;
  success_measures?: string;
  high_level_requirements?: string;
  major_deliverables?: string;
  high_level_timeline?: string;
  execution_approach?: string;
  budget_summary?: string;
  risks_summary?: string;
  key_dependencies?: string;
  key_restrictions?: string;
  assumptions_constraints?: string;
  sponsor_name?: string;
  project_manager_name?: string;
  status: string;
  charter_completion_status?: string;
}

export type OpportunityProjectCharterForm = {
  business_case_id: string;
  roadmap_item_id: string;
  project_name: string;
  project_purpose: string;
  problem_statement: string;
  business_objective: string;
  objectives: string;
  expected_outcomes: string;
  scope_in: string;
  scope_out: string;
  out_of_scope: string;
  benefited_areas: string;
  key_stakeholders: string;
  success_criteria: string;
  success_measures: string;
  high_level_requirements: string;
  major_deliverables: string;
  high_level_timeline: string;
  execution_approach: string;
  budget_summary: string;
  risks_summary: string;
  key_dependencies: string;
  key_restrictions: string;
  assumptions_constraints: string;
  sponsor_name: string;
  project_manager_name: string;
  status: string;
  charter_completion_status: string;
};

interface OpportunityRef {
  source_type?: string;
  external_reference?: string;
}

interface PromotionGateProps {
  selectedOpp: OpportunityRef | null;
  projectCharter: OpportunityProjectCharter | null;
  projectCharterForm: OpportunityProjectCharterForm;
  setProjectCharterForm: React.Dispatch<React.SetStateAction<OpportunityProjectCharterForm>>;
  charterHasRequiredFields: boolean;
  canPromote: boolean;
  promotionGateIsBlocked: boolean;
  saveProjectCharter: () => Promise<void>;
  forwardToRoadmap: () => Promise<void>;
}

function hasIntakeOrigin(opp?: OpportunityRef | null) {
  if (!opp) return false;
  return opp.source_type === "external_demand_system" && !!opp.external_reference;
}

export function OpportunityPromotionGate({
  selectedOpp,
  projectCharter,
  projectCharterForm,
  setProjectCharterForm,
  charterHasRequiredFields,
  canPromote,
  promotionGateIsBlocked,
  saveProjectCharter,
  forwardToRoadmap,
}: PromotionGateProps) {
  const { t } = useTranslation();

  const updateForm = (key: keyof OpportunityProjectCharterForm, value: string) => {
    setProjectCharterForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <StageSection
      title={t("discovery.promotion_gate_label")}
      subtitle={t("discovery.promotion_gate_stage_subtitle")}
    >
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 10, color: "#00d4ff", letterSpacing: 2, marginBottom: 4 }}>
          {t("discovery.promotion_gate_charter_section_title", {
            defaultValue: "LEAN PROJECT CHARTER",
          })}
        </div>
        <div style={{ fontSize: 11, color: "#7899b0", lineHeight: 1.5 }}>
          {t("discovery.promotion_gate_charter_section_subtitle", {
            defaultValue:
              "Fill in the minimum required fields to formalize the approved initiative.",
          })}
        </div>
      </div>
      <div
        style={{
          maxHeight: "calc(100vh - 360px)",
          overflowY: "auto",
          paddingRight: 8,
          textTransform: "uppercase",
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <TextAreaField
            label={t("discovery.project_charter_field_project_name", { defaultValue: "Project name" })}
            info={t("discovery.project_charter_help_project_name", {
              defaultValue:
                "Name the initiative clearly so it can be formally created and tracked after promotion.",
            })}
            value={projectCharterForm.project_name}
            onChange={(value) => updateForm("project_name", value)}
            minHeight={44}
          />
          <Fld
            lbl={t("discovery.project_charter_field_status", { defaultValue: "Status" })}
            info={t("discovery.project_charter_help_status", {
              defaultValue:
                "Indicate the current charter lifecycle state, such as draft, under review or approved.",
            })}
          >
            <select
              className="mod-select"
              style={{ textTransform: "uppercase" }}
              value={projectCharterForm.status}
              onChange={(e) => updateForm("status", e.target.value)}
            >
              <option value="draft">{t("discovery.project_charter_status_draft", { defaultValue: "Draft" })}</option>
              <option value="under_review">
                {t("discovery.project_charter_status_under_review", { defaultValue: "Under review" })}
              </option>
              <option value="approved">
                {t("discovery.project_charter_status_approved", { defaultValue: "Approved" })}
              </option>
              <option value="archived">
                {t("discovery.project_charter_status_archived", { defaultValue: "Archived" })}
              </option>
            </select>
          </Fld>
          <TextAreaField
            label={t("discovery.project_charter_field_project_purpose", { defaultValue: "Project purpose" })}
            info={t("discovery.project_charter_help_project_purpose", {
              defaultValue: "Summarize why this initiative should exist and what business need it addresses.",
            })}
            value={projectCharterForm.project_purpose}
            onChange={(value) => updateForm("project_purpose", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_problem_statement", { defaultValue: "Problem statement" })}
            info={t("discovery.project_charter_help_problem_statement", {
              defaultValue: "Describe the core problem or opportunity the initiative will address.",
            })}
            value={projectCharterForm.problem_statement}
            onChange={(value) => updateForm("problem_statement", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_business_objective", {
              defaultValue: "Business objective",
            })}
            info={t("discovery.project_charter_help_business_objective", {
              defaultValue: "Define the business result expected from the initiative once delivered.",
            })}
            value={projectCharterForm.business_objective}
            onChange={(value) => updateForm("business_objective", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_objectives", { defaultValue: "Objectives" })}
            info={t("discovery.project_charter_help_objectives", {
              defaultValue: "List the main objectives that guide execution and expected outcomes.",
            })}
            value={projectCharterForm.objectives}
            onChange={(value) => updateForm("objectives", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_expected_outcomes", {
              defaultValue: "Expected outcomes",
            })}
            info={t("discovery.project_charter_help_expected_outcomes", {
              defaultValue: "Describe the concrete outcomes expected if the initiative succeeds.",
            })}
            value={projectCharterForm.expected_outcomes}
            onChange={(value) => updateForm("expected_outcomes", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_scope_in", { defaultValue: "Scope in" })}
            info={t("discovery.project_charter_help_scope_in", {
              defaultValue: "State what is included in the initiative scope and should be delivered.",
            })}
            value={projectCharterForm.scope_in}
            onChange={(value) => updateForm("scope_in", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_scope_out", { defaultValue: "Scope out" })}
            info={t("discovery.project_charter_help_scope_out", {
              defaultValue: "Clarify what is intentionally outside the scope to avoid ambiguity.",
            })}
            value={projectCharterForm.scope_out}
            onChange={(value) => updateForm("scope_out", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_out_of_scope", { defaultValue: "Out of scope" })}
            info={t("discovery.project_charter_help_out_of_scope", {
              defaultValue:
                "Document excluded items, requests or expectations that should not be addressed by this initiative.",
            })}
            value={projectCharterForm.out_of_scope}
            onChange={(value) => updateForm("out_of_scope", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_benefited_areas", {
              defaultValue: "Benefited areas",
            })}
            info={t("discovery.project_charter_help_benefited_areas", {
              defaultValue:
                "Identify the business areas or organizational units that will benefit from this initiative.",
            })}
            value={projectCharterForm.benefited_areas}
            onChange={(value) => updateForm("benefited_areas", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_key_stakeholders", {
              defaultValue: "Key stakeholders",
            })}
            info={t("discovery.project_charter_help_key_stakeholders", {
              defaultValue:
                "Identify the key people, groups or governance actors required for alignment, sponsorship or decision-making.",
            })}
            value={projectCharterForm.key_stakeholders}
            onChange={(value) => updateForm("key_stakeholders", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_success_criteria", {
              defaultValue: "Success criteria",
            })}
            info={t("discovery.project_charter_help_success_criteria", {
              defaultValue:
                "Define the conditions that must be met for the initiative to be considered successful.",
            })}
            value={projectCharterForm.success_criteria}
            onChange={(value) => updateForm("success_criteria", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_success_measures", {
              defaultValue: "Success measures",
            })}
            info={t("discovery.project_charter_help_success_measures", {
              defaultValue: "Register how success will be measured, including indicators or metrics.",
            })}
            value={projectCharterForm.success_measures}
            onChange={(value) => updateForm("success_measures", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_high_level_requirements", {
              defaultValue: "High level requirements",
            })}
            info={t("discovery.project_charter_help_high_level_requirements", {
              defaultValue: "Capture the major requirements or capabilities needed at a high level.",
            })}
            value={projectCharterForm.high_level_requirements}
            onChange={(value) => updateForm("high_level_requirements", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_major_deliverables", {
              defaultValue: "Major deliverables",
            })}
            info={t("discovery.project_charter_help_major_deliverables", {
              defaultValue: "List the main deliverables expected from the initiative.",
            })}
            value={projectCharterForm.major_deliverables}
            onChange={(value) => updateForm("major_deliverables", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_high_level_timeline", {
              defaultValue: "High level timeline",
            })}
            info={t("discovery.project_charter_help_high_level_timeline", {
              defaultValue: "Describe the main phases, milestones or expected timeline at a high level.",
            })}
            value={projectCharterForm.high_level_timeline}
            onChange={(value) => updateForm("high_level_timeline", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_execution_approach", {
              defaultValue: "Execution approach",
            })}
            info={t("discovery.project_charter_help_execution_approach", {
              defaultValue: "Explain the intended approach for delivering the initiative.",
            })}
            value={projectCharterForm.execution_approach}
            onChange={(value) => updateForm("execution_approach", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_budget_summary", {
              defaultValue: "Budget summary",
            })}
            info={t("discovery.project_charter_help_budget_summary", {
              defaultValue: "Summarize the expected budget, cost ranges or financial considerations.",
            })}
            value={projectCharterForm.budget_summary}
            onChange={(value) => updateForm("budget_summary", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_risks_summary", {
              defaultValue: "Risks summary",
            })}
            info={t("discovery.project_charter_help_risks_summary", {
              defaultValue: "Summarize the main risks that should be monitored during execution.",
            })}
            value={projectCharterForm.risks_summary}
            onChange={(value) => updateForm("risks_summary", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_key_dependencies", {
              defaultValue: "Key dependencies",
            })}
            info={t("discovery.project_charter_help_key_dependencies", {
              defaultValue: "List the critical dependencies required for the initiative to progress.",
            })}
            value={projectCharterForm.key_dependencies}
            onChange={(value) => updateForm("key_dependencies", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_key_restrictions", {
              defaultValue: "Key restrictions",
            })}
            info={t("discovery.project_charter_help_key_restrictions", {
              defaultValue:
                "Capture the main restrictions, limitations or guardrails affecting delivery.",
            })}
            value={projectCharterForm.key_restrictions}
            onChange={(value) => updateForm("key_restrictions", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_assumptions_constraints", {
              defaultValue: "Assumptions & constraints",
            })}
            info={t("discovery.project_charter_help_assumptions_constraints", {
              defaultValue:
                "Document relevant assumptions and constraints that shape the initiative.",
            })}
            value={projectCharterForm.assumptions_constraints}
            onChange={(value) => updateForm("assumptions_constraints", value)}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_sponsor_name", { defaultValue: "Sponsor name" })}
            info={t("discovery.project_charter_help_sponsor_name", {
              defaultValue: "Record the sponsor who endorses and supports this initiative.",
            })}
            value={projectCharterForm.sponsor_name}
            onChange={(value) => updateForm("sponsor_name", value)}
            minHeight={44}
          />
          <TextAreaField
            label={t("discovery.project_charter_field_project_manager_name", {
              defaultValue: "Project manager name",
            })}
            info={t("discovery.project_charter_help_project_manager_name", {
              defaultValue:
                "Record the person expected to coordinate or manage delivery of the initiative.",
            })}
            value={projectCharterForm.project_manager_name}
            onChange={(value) => updateForm("project_manager_name", value)}
            minHeight={44}
          />
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
        <button className="btn-save" onClick={saveProjectCharter} disabled={!charterHasRequiredFields}>
          {projectCharter
            ? t("discovery.promotion_gate_update_project_charter", {
                defaultValue: "UPDATE PROJECT CHARTER",
              })
            : t("discovery.promotion_gate_create_project_charter", {
                defaultValue: "CREATE PROJECT CHARTER",
              })}
        </button>
      </div>
      <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid rgba(0,212,255,0.12)" }}>
        <div style={{ fontSize: 9, color: "#00d4ff", letterSpacing: 2, marginBottom: 10 }}>
          {t("discovery.promotion_gate_formalize_initiative", {
            defaultValue: "Formalize initiative",
          })}
        </div>
        {hasIntakeOrigin(selectedOpp) && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 8,
              padding: "8px 10px",
              background: "rgba(139,92,246,0.06)",
              border: "1px solid rgba(139,92,246,0.3)",
              borderRadius: 3,
              marginBottom: 10,
            }}
          >
            <span style={{ fontSize: 11, color: "#8b5cf6", flexShrink: 0 }}>⟲</span>
            <div>
              <div style={{ fontSize: 10, color: "#c084fc", marginBottom: 2 }}>
                {t("discovery.promotion_gate_intake_origin_title", {
                  defaultValue: "ORIGEM: INTAKE ADO",
                })}
              </div>
              <div style={{ fontSize: 11, color: "#7899b0", lineHeight: 1.5 }}>
                {t("discovery.promotion_gate_intake_origin_description", {
                  defaultValue:
                    "Ao formalizar, o intake será convertido para Iniciativa no ADO via sincronização automática.",
                })}
              </div>
            </div>
          </div>
        )}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "10px 12px",
            background: "rgba(0,212,255,0.03)",
            border: "1px solid rgba(0,212,255,0.12)",
            borderRadius: 3,
          }}
        >
          <div style={{ fontSize: 11, color: canPromote ? "#c8dce8" : "#7899b0", lineHeight: 1.5 }}>
            {!canPromote && !promotionGateIsBlocked
              ? !projectCharter
                ? t("discovery.promotion_gate_charter_save_required", {
                    defaultValue: "⚠ Salve o Lean Project Charter antes de formalizar.",
                  })
                : t("discovery.promotion_gate_charter_required_fields", {
                    defaultValue:
                      "⚠ Preencha Nome, Objetivo de Negócio, Escopo In e Critério de Sucesso no Lean Project Charter.",
                  })
              : t("discovery.promotion_gate_formalize_description", {
                  defaultValue:
                    "Ao formalizar, a oportunidade será promovida a iniciativa e estará pronta para a fase de Definição.",
                })}
          </div>
          <button
            className="btn-save"
            onClick={forwardToRoadmap}
            disabled={!canPromote}
            style={
              canPromote
                ? {
                    background: "rgba(0,255,136,0.12)",
                    border: "1px solid rgba(0,255,136,0.5)",
                    color: "#00ff88",
                    whiteSpace: "nowrap",
                  }
                : { whiteSpace: "nowrap" }
            }
          >
            {t("discovery.promotion_gate_formalize_cta", {
              defaultValue: "FORMALIZAR INICIATIVA →",
            })}
          </button>
        </div>
      </div>
    </StageSection>
  );
}
