import React from "react";
import { useTranslation } from "react-i18next";
import {
  DataList,
  Fld,
  InfoHint,
  ItemNavigator,
  LinkedModuleCard,
  MiniSummaryCard,
  ResearchAnswersPanel,
  StageSection,
  TextAreaField,
} from "./OpportunityJourneyShared";

type DiscoverSection = "understand" | "learn" | "explore" | "experiment" | "validate";
type TabStatus = "empty" | "partial" | "complete";

interface BizArea {
  id: number;
  area_name: string;
}

interface OppStakeholder {
  stakeholder_id: number;
  full_name: string;
  position_title?: string;
}

interface Opp {
  id: string;
  product_id: string | number;
  title: string;
  impacted_areas?: Array<{ area_name?: string }>;
  impacted_area_name?: string;
  sponsor_name?: string;
}

interface ProblemAffectedArea {
  id: string;
  problem_statement_id: string;
  area_id: number;
  area_name?: string;
  impact_type: string;
  description?: string;
  created_at?: string;
}

interface DiscoveryProblemStatement {
  id: string;
  observed_problem?: string;
  who_is_affected?: string;
  current_impact?: string;
  available_evidence?: string;
  consequence_of_inaction?: string;
  affected_areas?: ProblemAffectedArea[];
}

interface LinkedRiskItem {
  id: string;
  title: string;
  description?: string;
  probability: number;
  impact: number;
  risk_score: number;
  status: string;
  mitigation_plan?: string;
  created_at?: string;
  updated_at?: string;
}

interface DiscoveryItem {
  id: string;
  title?: string;
  name?: string;
  content?: string;
  description?: string;
  summary?: string;
  hypothesis?: string;
  metric_name?: string;
  metric?: string;
  idea?: string;
  insight?: string;
  status?: string;
  priority?: number;
  frequency?: string;
  job_type?: string;
  context?: string;
  expected_result?: string;
  impacted_area_id?: number | null;
  impacted_area_name?: string | null;
  created_at?: string;
  linked_risks?: LinkedRiskItem[];
}

interface ResearchAnswerOut {
  id: string;
  research_id: string;
  question_id?: string | null;
  custom_question?: string | null;
  answer?: string | null;
  status: string;
  section?: string | null;
  question_text?: string | null;
  hint?: string | null;
  question_type?: string | null;
  sort_order?: number | null;
}

interface VpcCanvasSummary {
  id: string;
  name: string;
  description?: string;
  opportunity_id?: string | null;
  created_at?: string;
}

interface PhaseSkipOut {
  id: string;
  phase: string;
  skipped_at: string;
  skipped_by?: string | null;
  reason?: string | null;
}

interface ProblemFormState {
  observed_problem: string;
  who_is_affected: string;
  current_impact: string;
  available_evidence: string;
  consequence_of_inaction: string;
}

interface AffectedAreaFormState {
  area_id: string;
  impact_type: string;
  description: string;
}

interface JTBDFormState {
  name: string;
  description: string;
  job_type: string;
  priority: number;
  frequency: string;
  context: string;
  expected_result: string;
  impacted_area_id: string;
}

interface ResearchFormState {
  research_title: string;
  research_type: string;
  template_id: string;
  participants: string;
  objective: string;
  findings: string;
  evidence: string;
  summary: string;
  reliability: string;
  session_status: string;
}

interface SessionQuestionFormState {
  question: string;
  section: string;
  sort_order: string;
  hint: string;
  save_to_template: boolean;
  is_required: boolean;
}

interface InsightFormState {
  insight: string;
  research_id: string;
  affected_audience: string;
  impact: string;
  observed_frequency: string;
  confidence: string;
  product_implication: string;
}

interface SolutionFormState {
  idea: string;
  description: string;
  related_problem: string;
  expected_benefit: string;
  estimated_complexity: string;
  dependencies: string;
  status: string;
}

interface AssumptionFormState {
  hypothesis: string;
  assumption_type: string;
  impact: string;
  uncertainty_level: string;
  existing_evidence: string;
  validation_method: string;
  status: string;
}

interface ExperimentFormState {
  method: string;
  assumption_id: string;
  participants: string;
  success_criteria: string;
  result: string;
  evidence: string;
  conclusion: string;
  next_action: string;
  status: string;
}

interface MetricFormState {
  metric: string;
  metric_type: string;
  status: string;
  baseline: string;
  target: string;
  data_source: string;
  measurement_frequency: string;
  responsible: string;
}

interface ResearchDisplayItem extends DiscoveryItem {
  title?: string;
  status?: string;
  description?: string;
}

interface JTBDDisplayItem extends DiscoveryItem {
  title?: string;
  status?: string;
  description?: string;
}

interface OpportunityDiscoverProps {
  selectedOpp: Opp;
  activeDiscoverSection: DiscoverSection;
  setActiveDiscoverSection: React.Dispatch<React.SetStateAction<DiscoverSection>>;
  phaseSkips: Record<string, PhaseSkipOut | null>;
  setSkipModal: React.Dispatch<React.SetStateAction<{ phase: string; mode: "skip" | "revert" } | null>>;
  setSkipReason: React.Dispatch<React.SetStateAction<string>>;
  problemStatement: DiscoveryProblemStatement | null;
  problemForm: ProblemFormState;
  setProblemForm: React.Dispatch<React.SetStateAction<ProblemFormState>>;
  canSaveProblemStatement: boolean;
  saveProblemStatement: () => Promise<void>;
  hasPersistedProblemStatement: boolean;
  affectedAreaForm: AffectedAreaFormState;
  setAffectedAreaForm: React.Dispatch<React.SetStateAction<AffectedAreaFormState>>;
  editingAffectedAreaId: string | null;
  bizAreas: BizArea[];
  startEditAffectedArea: (area: ProblemAffectedArea) => void;
  deleteAffectedArea: (area: ProblemAffectedArea) => Promise<void>;
  saveAffectedArea: () => Promise<void>;
  EMPTY_AFFECTED_AREA_FORM: AffectedAreaFormState;
  jtbdItems: DiscoveryItem[];
  jtbdItemsForDisplay: JTBDDisplayItem[];
  jtbdForm: JTBDFormState;
  setJtbdForm: React.Dispatch<React.SetStateAction<JTBDFormState>>;
  editingJTBDId: string | null;
  setEditingJTBDId: React.Dispatch<React.SetStateAction<string | null>>;
  createJTBD: () => Promise<void>;
  saveJTBD: () => Promise<void>;
  deleteJTBD: (item: DiscoveryItem) => Promise<void>;
  EMPTY_JTBD_FORM: JTBDFormState;
  jtbdNavIndex: number;
  setJtbdNavIndex: React.Dispatch<React.SetStateAction<number>>;
  showJTBDNavigation: boolean;
  safeJTBDPageIndex: number;
  jtbdTotalPages: number;
  hasJTBDPrev: boolean;
  hasJTBDNext: boolean;
  visibleJTBDItems: JTBDDisplayItem[];
  jtbdPaginationLabel?: string;
  activeJTBDItem: DiscoveryItem | null;
  jtbdDirty: boolean;
  navigate: (path: string) => void;
  showResearchForm: boolean;
  setShowResearchForm: React.Dispatch<React.SetStateAction<boolean>>;
  showResearchInfo: boolean;
  setShowResearchInfo: React.Dispatch<React.SetStateAction<boolean>>;
  researchItems: DiscoveryItem[];
  researchItemsForDisplay: ResearchDisplayItem[];
  researchNavIndex: number;
  setResearchNavIndex: React.Dispatch<React.SetStateAction<number>>;
  showResearchNavigation: boolean;
  safeResearchPageIndex: number;
  researchTotalPages: number;
  hasResearchPrev: boolean;
  hasResearchNext: boolean;
  viewingResearchId: string | null;
  setViewingResearchId: React.Dispatch<React.SetStateAction<string | null>>;
  editingResearchId: string | null;
  setEditingResearchId: React.Dispatch<React.SetStateAction<string | null>>;
  activeResearchId: string | null;
  setActiveResearchId: React.Dispatch<React.SetStateAction<string | null>>;
  researchForm: ResearchFormState;
  setResearchForm: React.Dispatch<React.SetStateAction<ResearchFormState>>;
  EMPTY_RESEARCH_FORM: ResearchFormState;
  visibleResearchItems: ResearchDisplayItem[];
  deleteResearch: (item: DiscoveryItem) => Promise<void>;
  researchPaginationLabel?: string;
  activeResearchItem: DiscoveryItem | null;
  researchDirty: boolean;
  saveResearch: () => Promise<void>;
  createResearch: () => Promise<void>;
  researchInfoText: string;
  focusedResearchId: string | null;
  showSessionQuestionForm: boolean;
  setShowSessionQuestionForm: React.Dispatch<React.SetStateAction<boolean>>;
  sessionQuestionForm: SessionQuestionFormState;
  setSessionQuestionForm: React.Dispatch<React.SetStateAction<SessionQuestionFormState>>;
  EMPTY_SESSION_QUESTION_FORM: SessionQuestionFormState;
  createSessionQuestion: () => Promise<void>;
  researchAnswers: ResearchAnswerOut[];
  researchAnswersLoading: boolean;
  updateResearchAnswer: (answerId: string, payload: { answer?: string; status?: string }) => Promise<void>;
  deleteResearchAnswer: (answerId: string) => Promise<void>;
  beforeAnswers: ResearchAnswerOut[];
  duringAnswers: ResearchAnswerOut[];
  afterAnswers: ResearchAnswerOut[];
  showInsightForm: boolean;
  setShowInsightForm: React.Dispatch<React.SetStateAction<boolean>>;
  showInsightInfo: boolean;
  setShowInsightInfo: React.Dispatch<React.SetStateAction<boolean>>;
  insightItems: DiscoveryItem[];
  insightNavIndex: number;
  setInsightNavIndex: React.Dispatch<React.SetStateAction<number>>;
  showInsightNavigation: boolean;
  safeInsightPageIndex: number;
  insightTotalPages: number;
  hasInsightPrev: boolean;
  hasInsightNext: boolean;
  viewingInsightId: string | null;
  setViewingInsightId: React.Dispatch<React.SetStateAction<string | null>>;
  editingInsightId: string | null;
  setEditingInsightId: React.Dispatch<React.SetStateAction<string | null>>;
  insightForm: InsightFormState;
  setInsightForm: React.Dispatch<React.SetStateAction<InsightFormState>>;
  EMPTY_INSIGHT_FORM: InsightFormState;
  visibleInsightItems: DiscoveryItem[];
  deleteInsight: (item: DiscoveryItem) => Promise<void>;
  insightPaginationLabel?: string;
  activeInsightItem: DiscoveryItem | null;
  insightDirty: boolean;
  saveInsight: () => Promise<void>;
  createInsight: () => Promise<void>;
  insightInfoText: string;
  researchPreviewActiveId: string | null;
  insightItemsForActiveResearch: DiscoveryItem[];
  showSolutionForm: boolean;
  setShowSolutionForm: React.Dispatch<React.SetStateAction<boolean>>;
  showSolutionInfo: boolean;
  setShowSolutionInfo: React.Dispatch<React.SetStateAction<boolean>>;
  solutionItems: DiscoveryItem[];
  viewingSolutionId: string | null;
  setViewingSolutionId: React.Dispatch<React.SetStateAction<string | null>>;
  editingSolutionId: string | null;
  setEditingSolutionId: React.Dispatch<React.SetStateAction<string | null>>;
  solutionForm: SolutionFormState;
  setSolutionForm: React.Dispatch<React.SetStateAction<SolutionFormState>>;
  EMPTY_SOLUTION_FORM: SolutionFormState;
  deleteSolution: (item: DiscoveryItem) => Promise<void>;
  solutionPaginationLabel?: string;
  solutionActiveId: string | null;
  activeSolutionItem: DiscoveryItem | null;
  solutionDirty: boolean;
  saveSolution: () => Promise<void>;
  createSolution: () => Promise<void>;
  solutionInfoText: string;
  solutionItemsLength: number;
  hasSolutionPrev: boolean;
  hasSolutionNext: boolean;
  solutionNavIndex: number;
  setSolutionNavIndex: React.Dispatch<React.SetStateAction<number>>;
  activeSolutionIndex: number;
  activeSolutionLinkedRisks: LinkedRiskItem[];
  solutionRiskOptionsLoading: boolean;
  solutionRiskOptions: LinkedRiskItem[];
  selectedRiskToLink: string;
  setSelectedRiskToLink: React.Dispatch<React.SetStateAction<string>>;
  solutionRiskLinking: boolean;
  linkRiskToSolution: (riskId: string) => Promise<void>;
  unlinkRiskFromSolution: (riskId: string) => Promise<void>;
  vpcCanvases: VpcCanvasSummary[];
  showVpcInfo: boolean;
  setShowVpcInfo: React.Dispatch<React.SetStateAction<boolean>>;
  vpcInfoText: string;
  showAssumptionInfo: boolean;
  setShowAssumptionInfo: React.Dispatch<React.SetStateAction<boolean>>;
  assumptionItems: DiscoveryItem[];
  assumptionNavIndex: number;
  setAssumptionNavIndex: React.Dispatch<React.SetStateAction<number>>;
  showAssumptionNavigation: boolean;
  safeAssumptionPageIndex: number;
  assumptionTotalPages: number;
  hasAssumptionPrev: boolean;
  hasAssumptionNext: boolean;
  viewingAssumptionId: string | null;
  setViewingAssumptionId: React.Dispatch<React.SetStateAction<string | null>>;
  editingAssumptionId: string | null;
  setEditingAssumptionId: React.Dispatch<React.SetStateAction<string | null>>;
  assumptionForm: AssumptionFormState;
  setAssumptionForm: React.Dispatch<React.SetStateAction<AssumptionFormState>>;
  EMPTY_ASSUMPTION_FORM: AssumptionFormState;
  visibleAssumptionItems: DiscoveryItem[];
  deleteAssumption: (item: DiscoveryItem) => Promise<void>;
  assumptionPaginationLabel?: string;
  assumptionActiveId: string | null;
  assumptionDirty: boolean;
  saveAssumption: () => Promise<void>;
  createAssumption: () => Promise<void>;
  showAssumptionForm: boolean;
  setShowAssumptionForm: React.Dispatch<React.SetStateAction<boolean>>;
  assumptionInfoText: string;
  showExperimentInfo: boolean;
  setShowExperimentInfo: React.Dispatch<React.SetStateAction<boolean>>;
  experimentItems: DiscoveryItem[];
  filteredExperimentItems: DiscoveryItem[];
  experimentNavIndex: number;
  setExperimentNavIndex: React.Dispatch<React.SetStateAction<number>>;
  showExperimentNavigation: boolean;
  safeExperimentPageIndex: number;
  experimentTotalPages: number;
  hasExperimentPrev: boolean;
  hasExperimentNext: boolean;
  viewingExperimentId: string | null;
  setViewingExperimentId: React.Dispatch<React.SetStateAction<string | null>>;
  editingExperimentId: string | null;
  setEditingExperimentId: React.Dispatch<React.SetStateAction<string | null>>;
  experimentForm: ExperimentFormState;
  setExperimentForm: React.Dispatch<React.SetStateAction<ExperimentFormState>>;
  EMPTY_EXPERIMENT_FORM: ExperimentFormState;
  visibleExperimentItems: DiscoveryItem[];
  deleteExperiment: (item: DiscoveryItem) => Promise<void>;
  experimentPaginationLabel?: string;
  experimentActiveId: string | null;
  experimentDirty: boolean;
  saveExperiment: () => Promise<void>;
  createExperiment: () => Promise<void>;
  showExperimentForm: boolean;
  setShowExperimentForm: React.Dispatch<React.SetStateAction<boolean>>;
  experimentInfoText: string;
  showMetricInfo: boolean;
  setShowMetricInfo: React.Dispatch<React.SetStateAction<boolean>>;
  metricItems: DiscoveryItem[];
  showMetricForm: boolean;
  setShowMetricForm: React.Dispatch<React.SetStateAction<boolean>>;
  viewingMetricId: string | null;
  setViewingMetricId: React.Dispatch<React.SetStateAction<string | null>>;
  editingMetricId: string | null;
  setEditingMetricId: React.Dispatch<React.SetStateAction<string | null>>;
  metricForm: MetricFormState;
  setMetricForm: React.Dispatch<React.SetStateAction<MetricFormState>>;
  EMPTY_METRIC_FORM: MetricFormState;
  visibleMetricItems: DiscoveryItem[];
  deleteMetric: (item: DiscoveryItem) => Promise<void>;
  metricPaginationLabel?: string;
  metricActiveId: string | null;
  metricDirty: boolean;
  saveMetric: () => Promise<void>;
  createMetric: () => Promise<void>;
  metricInfoText: string;
  showMetricNavigation: boolean;
  safeMetricPageIndex: number;
  metricTotalPages: number;
  hasMetricPrev: boolean;
  hasMetricNext: boolean;
  metricNavIndex: number;
  setMetricNavIndex: React.Dispatch<React.SetStateAction<number>>;
  metricItemsLength: number;
  loadMetricFormFromItem: (item: DiscoveryItem) => void;
  understandProblemObservedInfoText: string;
  understandProblemWhoInfoText: string;
  understandProblemImpactInfoText: string;
  understandProblemEvidenceInfoText: string;
  understandProblemConsequenceInfoText: string;
}

function parseParticipantNames(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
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
}: {
  problem: DiscoveryProblemStatement | null;
  form: AffectedAreaFormState;
  hasPersistedProblemStatement: boolean;
  bizAreas: BizArea[];
  isEditing: boolean;
  onStartAdd: () => void;
  onSelectArea: (area: ProblemAffectedArea) => void;
  onDeleteArea?: (area: ProblemAffectedArea) => void;
  onChangeForm: (next: { area_id?: string; impact_type?: string; description?: string }) => void;
  onSave: () => void;
}) {
  const { t } = useTranslation();
  const [activeAreaIndex, setActiveAreaIndex] = React.useState(0);
  const [isCreating, setIsCreating] = React.useState(false);
  const affectedAreas = problem?.affected_areas ?? [];

  React.useEffect(() => {
    if (affectedAreas.length === 0) {
      setActiveAreaIndex(0);
      return;
    }
    setActiveAreaIndex((current) => Math.min(current, affectedAreas.length - 1));
  }, [affectedAreas.length]);

  React.useEffect(() => {
    if (isEditing) {
      setIsCreating(false);
    }
  }, [isEditing]);

  const safeIndex = affectedAreas.length ? Math.min(activeAreaIndex, affectedAreas.length - 1) : 0;
  const activeArea = affectedAreas[safeIndex];
  const areaItemsForDisplay = affectedAreas.map((area, index) => ({
    id: area.id,
    title: area.area_name || `AREA ${index + 1}`,
    description: [
      area.impact_type ? String(area.impact_type).replace(/_/g, " ").toUpperCase() : "",
      area.description || "",
    ]
      .filter(Boolean)
      .join(" - "),
  }));
  const usedAreaIds = new Set(
    affectedAreas
      .filter((area) => !isEditing || String(area.area_id) !== form.area_id)
      .map((area) => String(area.area_id)),
  );
  const selectableAreas = bizAreas.filter((area) => !usedAreaIds.has(String(area.id)));
  const formTitle = isEditing
    ? `${t("discovery.understand_affected_area_editing_prefix")} ${(activeArea?.area_name || t("discovery.understand_affected_area_label")).toUpperCase()}`
    : t("discovery.understand_affected_area_new");
  const primaryActionLabel = isEditing
    ? t("discovery.understand_save_changes")
    : t("discovery.understand_add_affected_area");
  const shouldShowForm = isEditing || isCreating || affectedAreas.length === 0;
  const effectiveIsEditing = isEditing || isCreating;

  return (
    <div
      style={{
        border: "1px solid rgba(0,212,255,0.10)",
        background: "rgba(0,212,255,0.015)",
        padding: 14,
        borderRadius: 3,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 10,
          flexWrap: "wrap",
        }}
      >
        <div style={{ fontSize: 10, color: "#00d4ff", letterSpacing: 1 }}>
          {t("discovery.understand_affected_areas_title")}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {affectedAreas.length > 1 && (
            <ItemNavigator
              currentIndex={safeIndex}
              total={affectedAreas.length}
              canPrev={safeIndex > 0}
              canNext={safeIndex < affectedAreas.length - 1}
              prevLabel={t("backlog.btn_prev")}
              nextLabel={t("backlog.btn_next")}
              onPrev={() => {
                const nextIndex = Math.max(0, safeIndex - 1);
                setActiveAreaIndex(nextIndex);
              }}
              onNext={() => {
                const nextIndex = Math.min(affectedAreas.length - 1, safeIndex + 1);
                setActiveAreaIndex(nextIndex);
              }}
            />
          )}
          {(isEditing || isCreating) && (
            <button
              className="btn-icon"
              style={{ fontSize: 8, padding: "3px 8px" }}
              onClick={() => {
                setIsCreating(false);
                onStartAdd();
              }}
            >
              {t("discovery.btn_close")}
            </button>
          )}
          {!isEditing && !isCreating && (
            <button
              className="btn-icon"
              style={{ fontSize: 8, padding: "3px 8px" }}
              onClick={() => {
                setIsCreating(true);
                onStartAdd();
              }}
            >
              {t("discovery.understand_btn_new_areas")}
            </button>
          )}
        </div>
      </div>

      {!isCreating && (
        <DataList
          items={areaItemsForDisplay}
          emptyMessage={
            hasPersistedProblemStatement
              ? t("discovery.understand_affected_areas_empty")
              : t("discovery.understand_affected_areas_save_problem_first")
          }
          onView={(item) => {
            const area = affectedAreas.find((current) => current.id === item.id);
            if (area) onSelectArea(area);
          }}
          onDelete={(item) => {
            const area = affectedAreas.find((current) => current.id === item.id);
            if (area && onDeleteArea) void onDeleteArea(area);
          }}
          activeItemId={activeArea?.id}
          activeLabel={t("discovery.affected_area_active_item_label", { defaultValue: "ACTIVE AFFECTED AREA" })}
          paginationLabel={affectedAreas.length ? `${safeIndex + 1}/${affectedAreas.length}` : undefined}
          showOnlyActiveItem={false}
        />
      )}

      {shouldShowForm && (
        <div style={{ borderTop: "1px solid rgba(0,212,255,0.08)", paddingTop: 12, marginTop: 12 }}>
          <div
            style={{
              fontSize: 9,
              color: effectiveIsEditing ? "#9fdfff" : "#7899b0",
              letterSpacing: 1,
              marginBottom: 10,
            }}
          >
            {formTitle}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.2fr 0.8fr",
              gap: 12,
              alignItems: "end",
            }}
          >
            <Fld
              lbl={t("discovery.understand_affected_area_label")}
              info={t("discovery.understand_affected_area_info_body")}
            >
              <select
                className="mod-select"
                value={form.area_id}
                onChange={(e) => onChangeForm({ area_id: e.target.value })}
              >
                <option value="">—</option>
                {(isEditing && form.area_id
                  ? bizAreas.filter((area) => String(area.id) === form.area_id)
                  : []
                )
                  .concat(selectableAreas)
                  .map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.area_name}
                    </option>
                  ))}
              </select>
            </Fld>
            <Fld
              lbl={t("discovery.understand_impact_type_label")}
              info={t("discovery.understand_impact_type_info_body")}
            >
              <select
                className="mod-select"
                value={form.impact_type}
                onChange={(e) => onChangeForm({ impact_type: e.target.value })}
              >
                <option value="direct">{t("discovery.understand_impact_type_direct")}</option>
                <option value="indirect">{t("discovery.understand_impact_type_indirect")}</option>
              </select>
            </Fld>
          </div>
          <div style={{ marginTop: 12 }}>
            <TextAreaField
              label={t("discovery.understand_impact_description_label")}
              info={t("discovery.understand_impact_description_info_body")}
              value={form.description}
              onChange={(value) => onChangeForm({ description: value })}
              minHeight={44}
            />
            <div style={{ fontSize: 10, color: "#7899b0", marginTop: 6 }}>
              {t("discovery.understand_impact_description_help")}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              marginTop: 12,
              flexWrap: "wrap",
            }}
          >
            <div style={{ fontSize: 10, color: "#556677" }}>
              {effectiveIsEditing ? t("discovery.understand_affected_area_editing_hint") : ""}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {!isCreating && activeArea && onDeleteArea && (
                <button
                  className="btn-save"
                  style={{
                    background: "rgba(255,70,100,0.12)",
                    border: "1px solid rgba(255,70,100,0.4)",
                    color: "#ff7788",
                  }}
                  onClick={() => onDeleteArea(activeArea)}
                >
                  {t("discovery.btn_del")}
                </button>
              )}
              {effectiveIsEditing && (
                <button
                  className="btn-save"
                  onClick={async () => {
                    await onSave();
                    if (!isEditing) {
                      setIsCreating(false);
                      onStartAdd();
                    }
                  }}
                  disabled={!hasPersistedProblemStatement || !form.area_id}
                >
                  {primaryActionLabel}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function JTBDCard({
  items,
  form,
  editingId,
  setNavIndex,
  showNavigation,
  safePageIndex,
  totalPages,
  hasPrev,
  hasNext,
  visibleItems,
  activeItem,
  dirty,
  onChangeForm,
  onSave,
  onDelete,
  onSelectItem,
  onStartAdd,
  onClose,
}: {
  items: DiscoveryItem[];
  itemsForDisplay: JTBDDisplayItem[];
  form: JTBDFormState;
  editingId: string | null;
  navIndex: number;
  setNavIndex: React.Dispatch<React.SetStateAction<number>>;
  showNavigation: boolean;
  safePageIndex: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
  visibleItems: JTBDDisplayItem[];
  activeItem: DiscoveryItem | null;
  dirty: boolean;
  onChangeForm: (next: Partial<JTBDFormState>) => void;
  onSave: () => void;
  onDelete: (item: DiscoveryItem) => void;
  onSelectItem: (item: DiscoveryItem) => void;
  onStartAdd: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [showInfo, setShowInfo] = React.useState(false);
  const [isCreating, setIsCreating] = React.useState(false);

  React.useEffect(() => {
    if (editingId) {
      setIsCreating(false);
    }
  }, [editingId]);

  const jtbdJobTypes = [
    {
      value: "functional",
      label: t("discovery.understand_jtbd_type_functional"),
      hint: t("discovery.understand_jtbd_hint_functional"),
    },
    {
      value: "emotional",
      label: t("discovery.understand_jtbd_type_emotional"),
      hint: t("discovery.understand_jtbd_hint_emotional"),
    },
    {
      value: "social",
      label: t("discovery.understand_jtbd_type_social"),
      hint: t("discovery.understand_jtbd_hint_social"),
    },
  ];

  const jtbdInfoText = t("discovery.understand_jtbd_info_body");

  const getJobTypeLabel = (jobType?: string) => {
    if (jobType === "emotional") return t("discovery.understand_jtbd_type_emotional");
    if (jobType === "social") return t("discovery.understand_jtbd_type_social");
    return t("discovery.understand_jtbd_type_functional");
  };

  const getFrequencyLabel = (frequency?: string) => {
    if (frequency === "continuous") return t("discovery.understand_frequency_continuous");
    if (frequency === "daily") return t("discovery.understand_frequency_daily");
    if (frequency === "weekly") return t("discovery.understand_frequency_weekly");
    if (frequency === "monthly") return t("discovery.understand_frequency_monthly");
    if (frequency === "occasionally") return t("discovery.understand_frequency_occasionally");
    if (frequency === "rarely") return t("discovery.understand_frequency_rarely");
    if (frequency === "on_demand") return t("discovery.understand_frequency_on_demand");
    return "—";
  };

  const jtbdItemsForList = visibleItems.map((item) => {
    const jobType = getJobTypeLabel(item.job_type);
    const frequency = getFrequencyLabel(item.frequency);
    const priority = item.priority ?? 3;

    return {
      ...item,
      summary: [
        `${jobType}`,
        `${frequency}`,
        `P${priority}`,
      ].join(" · "),
      description: item.description,
      status: undefined,
    };
  });

  const effectiveIsEditing = !!editingId || !!activeItem || isCreating;

  return (
    <div
      style={{
        border: "1px solid rgba(0,212,255,0.10)",
        background: "rgba(0,212,255,0.015)",
        padding: 14,
        borderRadius: 3,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 10,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 10, color: "#00d4ff", letterSpacing: 1 }}>
            {t("discovery.tab_jtbd")}
          </div>
          <button
            type="button"
            onClick={() => setShowInfo((value) => !value)}
            title={t("discovery.understand_jtbd_info_title")}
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
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {!editingId && !isCreating && showNavigation && (
              <ItemNavigator
                currentIndex={safePageIndex}
                total={totalPages}
                canPrev={hasPrev}
                canNext={hasNext}
                prevLabel={t("backlog.btn_prev")}
                nextLabel={t("backlog.btn_next")}
                onPrev={() => {
                  if (!hasPrev) return;
                  setNavIndex((index) => Math.max(0, index - 1));
                }}
                onNext={() => {
                  if (!hasNext) return;
                  setNavIndex((index) => Math.min(totalPages - 1, index + 1));
                }}
              />
            )}
            {(editingId || activeItem || isCreating) && (
              <button
                className="btn-icon"
                style={{ fontSize: 8, padding: "3px 8px" }}
                onClick={() => {
                  setIsCreating(false);
                  onClose();
                }}
              >
                {t("discovery.btn_close")}
              </button>
            )}
            {!editingId && !activeItem && !isCreating && (
              <button
                className="btn-icon"
                style={{ fontSize: 8, padding: "3px 8px" }}
                onClick={() => {
                  setIsCreating(true);
                  onStartAdd();
                }}
              >
                {t("discovery.understand_btn_add")}
              </button>
            )}
          </div>
        </div>
      </div>

      {showInfo && (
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
            {jtbdInfoText}
          </pre>
          <div style={{ marginTop: 8, textAlign: "right" }}>
            <button
              className="btn-icon"
              style={{ fontSize: 8, padding: "3px 8px" }}
              onClick={() => setShowInfo(false)}
            >
              {t("discovery.btn_close")}
            </button>
          </div>
        </div>
      )}

      {!isCreating && (
        <DataList
          items={jtbdItemsForList}
          emptyMessage={t("discovery.understand_jtbd_empty")}
          onView={(item) => {
            if (editingId === item.id) return;
            onSelectItem(item);
          }}
          onDelete={(item) => void onDelete(item)}
          activeItemId={editingId}
          activeLabel={t("discovery.jtbd_viewing_item_label", { defaultValue: "VIEWING JTBD" })}
          paginationLabel={undefined}
          showOnlyActiveItem={false}
        />
      )}

      {(editingId || isCreating || items.length === 0) && (
        <div style={{ borderTop: "1px solid rgba(0,212,255,0.08)", paddingTop: 12, marginTop: 12 }}>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 24,
            marginBottom: 12,
            alignItems: "start",
          }}
        >
          <div>
            <label
              className="mod-field__label"
              style={{ display: "flex", alignItems: "center", marginBottom: 6 }}
            >
              {t("discovery.understand_jtbd_job_type")}
              <InfoHint text={t("discovery.understand_jtbd_job_type_info_body")} />
            </label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {jtbdJobTypes.map((jobType) => (
                <button
                  key={jobType.value}
                  type="button"
                  title={jobType.hint}
                  onClick={() => onChangeForm({ job_type: jobType.value })}
                  style={{
                    padding: "4px 12px",
                    cursor: "pointer",
                    fontFamily: "var(--font-mono,monospace)",
                    fontSize: 9,
                    letterSpacing: 1,
                    background: form.job_type === jobType.value ? "#1a4a6b" : "transparent",
                    border: `1px solid ${form.job_type === jobType.value ? "#2d7aad" : "rgba(0,212,255,0.2)"}`,
                    color: form.job_type === jobType.value ? "#e0f0ff" : "#7899b0",
                    borderRadius: 2,
                    transition: "all 0.15s",
                  }}
                >
                  {jobType.label}
                </button>
              ))}
            </div>
            {form.job_type && (
              <div style={{ fontSize: 9, color: "#556677", marginTop: 4, maxWidth: 200 }}>
                {jtbdJobTypes.find((jobType) => jobType.value === form.job_type)?.hint}
              </div>
            )}
          </div>

          <Fld
            lbl={t("discovery.understand_priority_label")}
            info={t("discovery.understand_priority_info_body")}
          >
            <div style={{ display: "flex", gap: 4 }}>
              {[1, 2, 3, 4, 5].map((priority) => (
                <button
                  key={priority}
                  type="button"
                  onClick={() => onChangeForm({ priority })}
                  style={{
                    padding: "2px 8px",
                    cursor: "pointer",
                    fontFamily: "var(--font-mono,monospace)",
                    fontSize: 9,
                    letterSpacing: 1,
                    background: form.priority === priority ? "#1a4a6b" : "transparent",
                    border: `1px solid ${form.priority === priority ? "#2d7aad" : "rgba(0,212,255,0.2)"}`,
                    color: form.priority === priority ? "#e0f0ff" : "#7899b0",
                    borderRadius: 2,
                  }}
                >
                  {priority}
                </button>
              ))}
            </div>
          </Fld>

          <Fld
            lbl={t("discovery.understand_frequency_label")}
            info={t("discovery.understand_frequency_info_body")}
          >
            <select
              className="mod-select"
              value={form.frequency}
              onChange={(e) => onChangeForm({ frequency: e.target.value })}
            >
              <option value="">—</option>
              <option value="continuous">{t("discovery.understand_frequency_continuous")}</option>
              <option value="daily">{t("discovery.understand_frequency_daily")}</option>
              <option value="weekly">{t("discovery.understand_frequency_weekly")}</option>
              <option value="monthly">{t("discovery.understand_frequency_monthly")}</option>
              <option value="occasionally">{t("discovery.understand_frequency_occasionally")}</option>
              <option value="rarely">{t("discovery.understand_frequency_rarely")}</option>
              <option value="on_demand">{t("discovery.understand_frequency_on_demand")}</option>
            </select>
          </Fld>
        </div>

        <div style={{ marginBottom: 12 }}>
          <Fld
            lbl={t("discovery.field_title", { defaultValue: "NAME" })}
            info={t("discovery.understand_jtbd_name_info_body", { defaultValue: "Informe um nome curto para identificar rapidamente este JTBD." })}
          >
            <input
              className="mod-input"
              value={form.name}
              onChange={(e) => onChangeForm({ name: e.target.value })}
            />
          </Fld>
        </div>

        <div style={{ marginBottom: 12 }}>
          <TextAreaField
            label={t("discovery.jtbd_field_description")}
            info={t("discovery.understand_jtbd_description_info_body")}
            value={form.description}
            onChange={(value) => onChangeForm({ description: value })}
          />
        </div>

        <div style={{ marginBottom: 12 }}>
          <TextAreaField
            label={t("discovery.jtbd_field_context")}
            info={t("discovery.understand_jtbd_context_info_body")}
            value={form.context}
            onChange={(value) => onChangeForm({ context: value })}
          />
        </div>

        <div style={{ marginBottom: 12 }}>
          <TextAreaField
            label={t("discovery.jtbd_field_result")}
            info={t("discovery.understand_jtbd_expected_result_info_body")}
            value={form.expected_result}
            onChange={(value) => onChangeForm({ expected_result: value })}
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginTop: 4,
            flexWrap: "wrap",
          }}
        >
          <div style={{ fontSize: 10, color: "#556677" }}>
            {effectiveIsEditing ? t("discovery.understand_jtbd_editing_hint") : ""}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              className="btn-save"
              onClick={() => {
                onSave();
                if (!editingId) {
                  setIsCreating(false);
                }
              }}
              disabled={editingId ? !dirty : !form.name.trim() || !form.description.trim()}
            >
              {editingId ? t("discovery.understand_save_changes") : t("discovery.understand_add_jtbd")}
            </button>
          </div>
        </div>
        </div>
      )}
    </div>
  );
}

function StakeholdersMultiSelect({
  label,
  stakeholders,
  value,
  onChange,
  info,
}: {
  label: string;
  stakeholders: OppStakeholder[];
  value: string;
  onChange: (value: string) => void;
  info?: string;
}) {
  const { t } = useTranslation();
  const selectedNames = parseParticipantNames(value);
  const selectedSet = new Set(selectedNames.map((name) => name.toLowerCase()));
  const availableStakeholders = stakeholders.filter(
    (stakeholder) => !selectedSet.has(stakeholder.full_name.trim().toLowerCase()),
  );

  const addStakeholder = (stakeholderName: string) => {
    const trimmedName = stakeholderName.trim();
    if (!trimmedName || selectedSet.has(trimmedName.toLowerCase())) return;
    onChange([...selectedNames, trimmedName].join(", "));
  };

  const removeStakeholder = (stakeholderName: string) => {
    onChange(selectedNames.filter((name) => name !== stakeholderName).join(", "));
  };

  return (
    <div className="mod-field">
      <label className="mod-field__label" style={{ display: "flex", alignItems: "center" }}>
        {label}
        {info && <InfoHint text={info} />}
      </label>
      <div
        style={{
          minHeight: 44,
          border: "1px solid rgba(0,212,255,0.2)",
          background: "rgba(7,19,31,0.9)",
          borderRadius: 3,
          padding: 8,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            marginBottom: selectedNames.length > 0 ? 8 : 0,
          }}
        >
          {selectedNames.length > 0 ? (
            selectedNames.map((name) => (
              <span
                key={name}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 8px",
                  border: "1px solid rgba(0,212,255,0.25)",
                  background: "rgba(0,212,255,0.08)",
                  color: "#c8dce8",
                  fontSize: 10,
                  letterSpacing: 0.5,
                  borderRadius: 2,
                }}
              >
                <span>{name}</span>
                <button
                  type="button"
                  onClick={() => removeStakeholder(name)}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "#ff7788",
                    cursor: "pointer",
                    fontSize: 11,
                    lineHeight: 1,
                    padding: 0,
                  }}
                >
                  ✕
                </button>
              </span>
            ))
          ) : (
            <span style={{ fontSize: 10, color: "#556677" }}>
              {t("discovery.learn_no_participants_selected")}
            </span>
          )}
        </div>

        <select
          className="mod-select"
          value=""
          onChange={(e) => {
            if (e.target.value) addStakeholder(e.target.value);
          }}
        >
          <option value="">{t("discovery.learn_add_stakeholder_option")}</option>
          {availableStakeholders.map((stakeholder) => (
            <option key={stakeholder.stakeholder_id} value={stakeholder.full_name}>
              {stakeholder.full_name}
              {stakeholder.position_title ? ` — ${stakeholder.position_title}` : ""}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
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

function getExperimentationStatus(assumptions: DiscoveryItem[], experiments: DiscoveryItem[]): TabStatus {
  if (!assumptions.length || !experiments.length) return "empty";

  const allAssumptionsResolved = assumptions.every(
    (item) => item.status === "validated" || item.status === "invalidated",
  );
  const allExperimentsResolved = experiments.every(
    (item) => item.status === "completed" || item.status === "cancelled",
  );

  if (allAssumptionsResolved || allExperimentsResolved) return "complete";
  return "partial";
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

function getLearnStatus(researchItems: DiscoveryItem[], insightItems: DiscoveryItem[]): TabStatus {
  if (!researchItems.length && !insightItems.length) return "empty";
  if (
    researchItems.length > 0 &&
    researchItems.every(
      (item) =>
        ((item as unknown as { session_status?: string }).session_status || item.status) === "completed",
    )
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

    const allSolutionsConcluded = context.solutionItems.every(
      (item) => item.status === "discarded" || item.status === "selected",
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

export function OpportunityDiscover(props: OpportunityDiscoverProps) {
  const { t } = useTranslation();
  const [activeUnderstandTab, setActiveUnderstandTab] = React.useState<"problem_statement" | "affected_areas" | "jtbd">("problem_statement");
  const {
    activeDiscoverSection,
    setActiveDiscoverSection,
    phaseSkips,
    setSkipModal,
    setSkipReason,
    problemStatement,
    problemForm,
    setProblemForm,
    canSaveProblemStatement,
    saveProblemStatement,
    hasPersistedProblemStatement,
    affectedAreaForm,
    setAffectedAreaForm,
    editingAffectedAreaId,
    bizAreas,
    startEditAffectedArea,
    deleteAffectedArea,
    saveAffectedArea,
    EMPTY_AFFECTED_AREA_FORM,
    jtbdItems,
    jtbdItemsForDisplay,
    jtbdForm,
    setJtbdForm,
    editingJTBDId,
    setEditingJTBDId,
    createJTBD,
    jtbdNavIndex,
    setJtbdNavIndex,
    showJTBDNavigation,
    safeJTBDPageIndex,
    jtbdTotalPages,
    hasJTBDPrev,
    hasJTBDNext,
    visibleJTBDItems,
    activeJTBDItem,
    jtbdDirty,
    saveJTBD,
    deleteJTBD,
    EMPTY_JTBD_FORM,
    navigate,
    showResearchForm,
    setShowResearchForm,
    showResearchInfo,
    setShowResearchInfo,
    researchItems,
    researchItemsForDisplay,
    setResearchNavIndex,
    showResearchNavigation,
    safeResearchPageIndex,
    researchTotalPages,
    hasResearchPrev,
    hasResearchNext,
    viewingResearchId,
    setViewingResearchId,
    editingResearchId,
    setEditingResearchId,
    setActiveResearchId,
    researchForm,
    setResearchForm,
    EMPTY_RESEARCH_FORM,
    visibleResearchItems,
    deleteResearch,
    researchPaginationLabel,
    activeResearchItem,
    researchDirty,
    saveResearch,
    createResearch,
    researchInfoText,
    focusedResearchId,
    showSessionQuestionForm,
    setShowSessionQuestionForm,
    sessionQuestionForm,
    setSessionQuestionForm,
    createSessionQuestion,
    researchAnswersLoading,
    updateResearchAnswer,
    deleteResearchAnswer,
    beforeAnswers,
    duringAnswers,
    afterAnswers,
    showInsightForm,
    setShowInsightForm,
    showInsightInfo,
    setShowInsightInfo,
    insightItems,
    setInsightNavIndex,
    showInsightNavigation,
    safeInsightPageIndex,
    insightTotalPages,
    hasInsightPrev,
    hasInsightNext,
    viewingInsightId,
    setViewingInsightId,
    editingInsightId,
    setEditingInsightId,
    insightForm,
    setInsightForm,
    EMPTY_INSIGHT_FORM,
    visibleInsightItems,
    deleteInsight,
    insightPaginationLabel,
    activeInsightItem,
    insightDirty,
    saveInsight,
    createInsight,
    insightInfoText,
    researchPreviewActiveId,
    showSolutionForm,
    setShowSolutionForm,
    showSolutionInfo,
    setShowSolutionInfo,
    solutionItems,
    viewingSolutionId,
    setViewingSolutionId,
    editingSolutionId,
    setEditingSolutionId,
    solutionForm,
    setSolutionForm,
    EMPTY_SOLUTION_FORM,
    deleteSolution,
    solutionPaginationLabel,
    solutionActiveId,
    activeSolutionItem,
    solutionDirty,
    saveSolution,
    createSolution,
    solutionInfoText,
    solutionItemsLength,
    hasSolutionPrev,
    hasSolutionNext,
    solutionNavIndex,
    setSolutionNavIndex,
    activeSolutionIndex,
    activeSolutionLinkedRisks,
    solutionRiskOptionsLoading,
    solutionRiskOptions,
    selectedRiskToLink,
    setSelectedRiskToLink,
    solutionRiskLinking,
    linkRiskToSolution,
    unlinkRiskFromSolution,
    vpcCanvases,
    showVpcInfo,
    setShowVpcInfo,
    vpcInfoText,
    showAssumptionInfo,
    setShowAssumptionInfo,
    assumptionItems,
    setAssumptionNavIndex,
    showAssumptionNavigation,
    safeAssumptionPageIndex,
    assumptionTotalPages,
    hasAssumptionPrev,
    hasAssumptionNext,
    viewingAssumptionId,
    setViewingAssumptionId,
    editingAssumptionId,
    setEditingAssumptionId,
    assumptionForm,
    setAssumptionForm,
    EMPTY_ASSUMPTION_FORM,
    visibleAssumptionItems,
    deleteAssumption,
    assumptionPaginationLabel,
    assumptionActiveId,
    assumptionDirty,
    saveAssumption,
    createAssumption,
    showAssumptionForm,
    setShowAssumptionForm,
    assumptionInfoText,
    showExperimentInfo,
    setShowExperimentInfo,
    experimentItems,
    filteredExperimentItems,
    setExperimentNavIndex,
    showExperimentNavigation,
    safeExperimentPageIndex,
    experimentTotalPages,
    hasExperimentPrev,
    hasExperimentNext,
    viewingExperimentId,
    setViewingExperimentId,
    editingExperimentId,
    setEditingExperimentId,
    experimentForm,
    setExperimentForm,
    EMPTY_EXPERIMENT_FORM,
    visibleExperimentItems,
    deleteExperiment,
    experimentPaginationLabel,
    experimentActiveId,
    experimentDirty,
    saveExperiment,
    createExperiment,
    showExperimentForm,
    setShowExperimentForm,
    experimentInfoText,
    showMetricInfo,
    setShowMetricInfo,
    metricItems,
    showMetricForm,
    setShowMetricForm,
    viewingMetricId,
    setViewingMetricId,
    editingMetricId,
    setEditingMetricId,
    metricForm,
    setMetricForm,
    EMPTY_METRIC_FORM,
    visibleMetricItems,
    deleteMetric,
    metricPaginationLabel,
    metricActiveId,
    metricDirty,
    saveMetric,
    createMetric,
    metricInfoText,
    showMetricNavigation,
    safeMetricPageIndex,
    metricTotalPages,
    hasMetricPrev,
    hasMetricNext,
    setMetricNavIndex,
    loadMetricFormFromItem,
    understandProblemObservedInfoText,
    understandProblemWhoInfoText,
    understandProblemImpactInfoText,
    understandProblemEvidenceInfoText,
    understandProblemConsequenceInfoText,
  } = props;

  const experimentationStatus = getExperimentationStatus(assumptionItems, experimentItems);
  const understandStatus = getDiscoverSectionStatus("understand", {
    problemStatement,
    jtbdItems,
    researchItems,
    insightItems,
    solutionItems,
    vpcCanvases,
    metricItems,
    experimentationStatus,
    phaseSkips,
  });
  const learnStatus = getDiscoverSectionStatus("learn", {
    problemStatement,
    jtbdItems,
    researchItems,
    insightItems,
    solutionItems,
    vpcCanvases,
    metricItems,
    experimentationStatus,
    phaseSkips,
  });
  const exploreStatus = getDiscoverSectionStatus("explore", {
    problemStatement,
    jtbdItems,
    researchItems,
    insightItems,
    solutionItems,
    vpcCanvases,
    metricItems,
    experimentationStatus,
    phaseSkips,
  });
  const experimentationCardStatus = getDiscoverSectionStatus("experiment", {
    problemStatement,
    jtbdItems,
    researchItems,
    insightItems,
    solutionItems,
    vpcCanvases,
    metricItems,
    experimentationStatus,
    phaseSkips,
  });
  const validateStatus = getDiscoverSectionStatus("validate", {
    problemStatement,
    jtbdItems,
    researchItems,
    insightItems,
    solutionItems,
    vpcCanvases,
    metricItems,
    experimentationStatus,
    phaseSkips,
  });

  const completedDiscoverBlocks = [
    understandStatus === "complete",
    learnStatus === "complete",
    exploreStatus === "complete",
    experimentationCardStatus === "complete",
  ].filter(Boolean).length;

  const insightActiveId = viewingInsightId || editingInsightId;
  const discoverSkip = phaseSkips.discover ?? null;
  const activeDiscoverSectionSkip = getDiscoverSectionSkip(phaseSkips, activeDiscoverSection);
  const understandTabButtonStyle = (active: boolean): React.CSSProperties => ({
    fontSize: 9,
    padding: "7px 12px",
    cursor: "pointer",
    letterSpacing: 1,
    fontFamily: "var(--font-mono,monospace)",
    borderRadius: 2,
    border: `1px solid ${active ? "#2d7aad" : "rgba(0,212,255,0.18)"}`,
    background: active ? "#1a4a6b" : "transparent",
    color: active ? "#e0f0ff" : "#7899b0",
    fontWeight: active ? 700 : 400,
    transition: "all 0.15s",
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {discoverSkip && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "10px 14px",
            borderRadius: 3,
            background: "rgba(255,153,0,0.06)",
            border: "1px solid rgba(255,153,0,0.3)",
            borderLeft: "3px solid rgba(255,153,0,0.7)",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <span style={{ fontSize: 14, color: "rgba(255,153,0,0.8)", flexShrink: 0 }}>⊘</span>
            <div>
              <div style={{ fontSize: 10, color: "#ff9900", letterSpacing: 1, marginBottom: 2 }}>
                {t("discovery.phase_skipped_banner_title")}
              </div>
              <div style={{ fontSize: 10, color: "#7899b0", lineHeight: 1.5 }}>
                {t("discovery.phase_skipped_discover_message", {
                  defaultValue:
                    "DISCOVER marked as not required. All internal sections inherit this status.",
                })}
              </div>
              {discoverSkip.reason && (
                <div style={{ fontSize: 10, color: "#7899b0", lineHeight: 1.5, marginTop: 4 }}>
                  {discoverSkip.reason}
                </div>
              )}
            </div>
          </div>
          <button
            className="btn-icon"
            style={{
              fontSize: 8,
              padding: "3px 8px",
              whiteSpace: "nowrap",
              color: "#ff9900",
              borderColor: "rgba(255,153,0,0.4)",
            }}
            onClick={() => {
              setSkipModal({ phase: "discover", mode: "revert" });
              setSkipReason("");
            }}
          >
            {t("discovery.phase_skip_btn_revert")}
          </button>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0,1fr))", gap: 10 }}>
        <MiniSummaryCard
          title={t("discovery.group_understand")}
          value={
            understandStatus === "complete"
              ? t("discovery.understand_status_complete", { defaultValue: "COMPLETE" })
              : understandStatus === "partial"
                ? t("discovery.understand_status_in_progress")
                : t("discovery.understand_status_empty")
          }
          subtitle={`${(problemStatement?.affected_areas ?? []).length} affected areas · ${jtbdItems.length} JTBD`}
          active={activeDiscoverSection === "understand"}
          clickable
          onClick={() => setActiveDiscoverSection("understand")}
        />
        <MiniSummaryCard
          title={t("discovery.group_learn")}
          value={
            learnStatus === "complete"
              ? t("discovery.understand_status_complete", { defaultValue: "COMPLETE" })
              : learnStatus === "partial"
                ? t("discovery.understand_status_in_progress")
                : t("discovery.understand_status_empty")
          }
          subtitle={`${researchItems.length} research · ${insightItems.length} insights`}
          active={activeDiscoverSection === "learn"}
          clickable
          onClick={() => setActiveDiscoverSection("learn")}
        />
        <MiniSummaryCard
          title={t("discovery.group_explore")}
          value={
            exploreStatus === "complete"
              ? t("discovery.understand_status_complete", { defaultValue: "COMPLETE" })
              : exploreStatus === "partial"
                ? t("discovery.understand_status_in_progress")
                : t("discovery.understand_status_empty")
          }
          subtitle={`${solutionItems.length} solution ideas · ${vpcCanvases.length} VPC`}
          active={activeDiscoverSection === "explore"}
          clickable
          onClick={() => setActiveDiscoverSection("explore")}
        />
        <MiniSummaryCard
          title={t("discovery.group_experiment")}
          value={
            experimentationCardStatus === "complete"
              ? t("discovery.understand_status_complete", { defaultValue: "COMPLETE" })
              : experimentationCardStatus === "partial"
                ? t("discovery.understand_status_in_progress")
                : t("discovery.understand_status_empty")
          }
          subtitle={`${assumptionItems.length} assumptions · ${experimentItems.length} experiments`}
          active={activeDiscoverSection === "experiment"}
          clickable
          onClick={() => setActiveDiscoverSection("experiment")}
        />
        <MiniSummaryCard
          title={t("discovery.group_validate")}
          value={
            validateStatus === "complete"
              ? t("discovery.understand_status_complete", { defaultValue: "COMPLETE" })
              : validateStatus === "partial"
                ? t("discovery.understand_status_in_progress")
                : t("discovery.understand_status_empty")
          }
          subtitle={`${metricItems.length} metrics`}
          active={activeDiscoverSection === "validate"}
          clickable
          onClick={() => setActiveDiscoverSection("validate")}
        />
      </div>

      {!discoverSkip && activeDiscoverSectionSkip && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "10px 14px",
            borderRadius: 3,
            background: "rgba(255,153,0,0.06)",
            border: "1px solid rgba(255,153,0,0.3)",
            borderLeft: "3px solid rgba(255,153,0,0.7)",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <span style={{ fontSize: 14, color: "rgba(255,153,0,0.8)", flexShrink: 0 }}>⊘</span>
            <div>
              <div style={{ fontSize: 10, color: "#ff9900", letterSpacing: 1, marginBottom: 2 }}>
                {t("discovery.phase_skipped_banner_title")}
              </div>
              {activeDiscoverSectionSkip.reason && (
                <div style={{ fontSize: 10, color: "#7899b0", lineHeight: 1.5 }}>
                  {activeDiscoverSectionSkip.reason}
                </div>
              )}
            </div>
          </div>
          <button
            className="btn-icon"
            style={{
              fontSize: 8,
              padding: "3px 8px",
              whiteSpace: "nowrap",
              color: "#ff9900",
              borderColor: "rgba(255,153,0,0.4)",
            }}
            onClick={() => {
              setSkipModal({ phase: activeDiscoverSection, mode: "revert" });
              setSkipReason("");
            }}
          >
            {t("discovery.phase_skip_btn_revert")}
          </button>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
        {!discoverSkip && !activeDiscoverSectionSkip && (
          <button
            onClick={() => {
              setSkipModal({ phase: activeDiscoverSection, mode: "skip" });
              setSkipReason("");
            }}
            title="Mark this discover section as not required for this opportunity"
            style={{
              background: "transparent",
              border: "1px solid rgba(120,153,176,0.4)",
              color: "#7899b0",
              fontFamily: "var(--font-mono,monospace)",
              fontSize: 9,
              letterSpacing: 1,
              padding: "4px 12px",
              cursor: "pointer",
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            {t("discovery.phase_skip_btn_not_required")} ·{" "}
            {t(`discovery.group_${activeDiscoverSection}`, {
              defaultValue: activeDiscoverSection.toUpperCase(),
            })}
          </button>
        )}
      </div>

      <div
        style={{
          paddingRight: 8,
          opacity: discoverSkip ? 0.65 : 1,
          pointerEvents: discoverSkip ? "none" : "auto",
        }}
      >
        {activeDiscoverSection === "understand" && (
          <StageSection
            title={t("discovery.group_understand")}
            subtitle={t("discovery.group_understand_subtitle")}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                  paddingBottom: 4,
                }}
              >
                <button
                  type="button"
                  style={understandTabButtonStyle(activeUnderstandTab === "problem_statement")}
                  onClick={() => setActiveUnderstandTab("problem_statement")}
                >
                  {t("discovery.problem_title")}
                </button>
                <button
                  type="button"
                  style={understandTabButtonStyle(activeUnderstandTab === "affected_areas")}
                  onClick={() => setActiveUnderstandTab("affected_areas")}
                >
                  {t("discovery.understand_affected_areas_title")}
                </button>
                <button
                  type="button"
                  style={understandTabButtonStyle(activeUnderstandTab === "jtbd")}
                  onClick={() => setActiveUnderstandTab("jtbd")}
                >
                  {t("discovery.tab_jtbd")}
                </button>
              </div>

              <div
                style={{
                  maxHeight: "calc(100vh - 420px)",
                  overflowY: "auto",
                  paddingRight: 6,
                }}
              >
                {activeUnderstandTab === "problem_statement" && (
                  <div
                    style={{
                      border: "1px solid rgba(0,212,255,0.10)",
                      background: "rgba(0,212,255,0.015)",
                      padding: 14,
                      borderRadius: 3,
                    }}
                  >
                  <div style={{ fontSize: 10, color: "#00d4ff", letterSpacing: 1, marginBottom: 10 }}>
                    {t("discovery.problem_title")}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 12 }}>
                    <TextAreaField
                      label={t("discovery.problem_observed")}
                      info={understandProblemObservedInfoText}
                      value={problemForm.observed_problem}
                      onChange={(value) =>
                        setProblemForm((current) => ({ ...current, observed_problem: value }))
                      }
                    />
                    <TextAreaField
                      label={t("discovery.problem_who")}
                      info={understandProblemWhoInfoText}
                      value={problemForm.who_is_affected}
                      onChange={(value) =>
                        setProblemForm((current) => ({ ...current, who_is_affected: value }))
                      }
                    />
                    <TextAreaField
                      label={t("discovery.problem_impact")}
                      info={understandProblemImpactInfoText}
                      value={problemForm.current_impact}
                      onChange={(value) =>
                        setProblemForm((current) => ({ ...current, current_impact: value }))
                      }
                    />
                    <TextAreaField
                      label={t("discovery.problem_evidence")}
                      info={understandProblemEvidenceInfoText}
                      value={problemForm.available_evidence}
                      onChange={(value) =>
                        setProblemForm((current) => ({ ...current, available_evidence: value }))
                      }
                    />
                    <TextAreaField
                      label={t("discovery.problem_consequence")}
                      info={understandProblemConsequenceInfoText}
                      value={problemForm.consequence_of_inaction}
                      onChange={(value) =>
                        setProblemForm((current) => ({
                          ...current,
                          consequence_of_inaction: value,
                        }))
                      }
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      alignItems: "center",
                      gap: 12,
                      marginTop: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      className="btn-save"
                      onClick={() => void saveProblemStatement()}
                      disabled={!canSaveProblemStatement}
                    >
                      {t("discovery.problem_btn_save")}
                    </button>
                  </div>
                </div>
              )}

              {activeUnderstandTab === "affected_areas" && (
                <AffectedAreasCard
                  problem={problemStatement}
                  form={affectedAreaForm}
                  hasPersistedProblemStatement={hasPersistedProblemStatement}
                  bizAreas={bizAreas}
                  isEditing={!!editingAffectedAreaId}
                  onStartAdd={() => {
                    setAffectedAreaForm(EMPTY_AFFECTED_AREA_FORM);
                  }}
                  onSelectArea={startEditAffectedArea}
                  onDeleteArea={(area) => void deleteAffectedArea(area)}
                  onChangeForm={(next) => setAffectedAreaForm((current) => ({ ...current, ...next }))}
                  onSave={() => void saveAffectedArea()}
                />
              )}

                {activeUnderstandTab === "jtbd" && (
                  <JTBDCard
                    items={jtbdItems}
                    itemsForDisplay={jtbdItemsForDisplay}
                    form={jtbdForm}
                    editingId={editingJTBDId}
                    navIndex={jtbdNavIndex}
                    setNavIndex={setJtbdNavIndex}
                    showNavigation={showJTBDNavigation}
                    safePageIndex={safeJTBDPageIndex}
                    totalPages={jtbdTotalPages}
                    hasPrev={hasJTBDPrev}
                    hasNext={hasJTBDNext}
                    visibleItems={visibleJTBDItems}
                    activeItem={activeJTBDItem}
                    dirty={jtbdDirty}
                    onChangeForm={(next) => setJtbdForm((current) => ({ ...current, ...next }))}
                    onSave={() => void (editingJTBDId ? saveJTBD() : createJTBD())}
                    onDelete={(item) => void deleteJTBD(item)}
                    onSelectItem={(item) => {
                      setEditingJTBDId(item.id);
                      setJtbdForm({
                        name: item.name || item.title || "",
                        description: item.description || "",
                        job_type: item.job_type || "functional",
                        priority: item.priority || 3,
                        frequency: item.frequency || "",
                        context: item.context || "",
                        expected_result: item.expected_result || "",
                        impacted_area_id: String(item.impacted_area_id || ""),
                      });
                    }}
                    onStartAdd={() => {
                      setEditingJTBDId(null);
                      setJtbdForm(EMPTY_JTBD_FORM);
                    }}
                    onClose={() => {
                      setEditingJTBDId(null);
                      setJtbdForm(EMPTY_JTBD_FORM);
                    }}
                  />
                )}
              </div>

              <LinkedModuleCard
                title={t("modules_section.modules.process_mapping.title")}
                description={t("discovery.discover_process_mapping_hint")}
                countLabel={t("discovery.understand_linked_module_usage")}
                countValue={t("discovery.understand_linked_module_optional_support")}
                actionLabel={t("discovery.understand_open_process_mapping")}
                onClick={() => navigate("/modules/process-mapping")}
              />
            </div>
          </StageSection>
        )}

        {activeDiscoverSection === "learn" && (
          <StageSection title={t("discovery.group_learn")} subtitle={t("discovery.group_learn_subtitle")}>
            <div style={{ maxHeight: "calc(100vh - 360px)", overflowY: "auto", paddingRight: 6 }}>
              <div style={{ marginBottom: 0 }}>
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
                      {t("discovery.tab_research")}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowResearchInfo((value) => !value)}
                      title={t("discovery.learn_research_info_title")}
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
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {!researchPreviewActiveId && showResearchNavigation && (
                      <ItemNavigator
                        currentIndex={safeResearchPageIndex}
                        total={researchTotalPages}
                        canPrev={hasResearchPrev}
                        canNext={hasResearchNext}
                        prevLabel={t("backlog.btn_prev")}
                        nextLabel={t("backlog.btn_next")}
                        onPrev={() => {
                          if (!hasResearchPrev) return;
                          setResearchNavIndex((index) => Math.max(0, index - 1));
                        }}
                        onNext={() => {
                          if (!hasResearchNext) return;
                          setResearchNavIndex((index) => Math.min(researchTotalPages - 1, index + 1));
                        }}
                      />
                    )}
                    {(editingResearchId || viewingResearchId || showResearchForm) && (
                      <button
                        className="btn-icon"
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => {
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
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => {
                          setEditingResearchId(null);
                          setViewingResearchId(null);
                          setShowSessionQuestionForm(false);
                          setResearchForm(EMPTY_RESEARCH_FORM);
                          setShowResearchForm((value) => !value);
                        }}
                      >
                        {t("discovery.btn_new_research")}
                      </button>
                    )}
                  </div>
                </div>

                {showResearchInfo && (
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
                      {researchInfoText}
                    </pre>
                    <div style={{ marginTop: 8, textAlign: "right" }}>
                      <button
                        className="btn-icon"
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => setShowResearchInfo(false)}
                      >
                        {t("discovery.btn_close")}
                      </button>
                    </div>
                  </div>
                )}

                <DataList
                  items={visibleResearchItems.map((item, index) => ({
                    ...item,
                    title:
                      (item as unknown as { research_title?: string }).research_title ||
                      item.title ||
                      item.name ||
                      item.summary ||
                      `${t("discovery.tab_research")} ${index + 1}`,
                  }))}
                  emptyMessage={
                    activeInsightItem
                      ? "No research mapped to the active insight."
                      : t("discovery.learn_research_empty")
                  }
                  onView={(item) => {
                    if (editingResearchId === item.id) return;
                    const nextViewingId = viewingResearchId === item.id ? null : item.id;
                    setViewingResearchId(nextViewingId);
                    setEditingResearchId(null);
                    setShowResearchForm(false);
                    setShowSessionQuestionForm(false);
                    setActiveResearchId(nextViewingId ? item.id : null);
                    if (nextViewingId) {
                      setResearchForm({
                        research_title:
                          (item as unknown as { research_title?: string }).research_title ||
                          item.title ||
                          item.name ||
                          "",
                        research_type:
                          (item as unknown as { research_type?: string }).research_type || "interview",
                        template_id:
                          (item as unknown as { template_id?: string }).template_id || "",
                        participants:
                          (item as unknown as { participants?: string }).participants || "",
                        objective: (item as unknown as { objective?: string }).objective || "",
                        findings:
                          (item as unknown as { findings?: string }).findings || item.description || "",
                        evidence: (item as unknown as { evidence?: string }).evidence || "",
                        summary: item.summary || "",
                        reliability:
                          (item as unknown as { reliability?: string }).reliability || "medium",
                        session_status:
                          (item as unknown as { session_status?: string }).session_status ||
                          item.status ||
                          "planned",
                      });
                    } else {
                      setResearchForm(EMPTY_RESEARCH_FORM);
                    }
                  }}
                  onDelete={(item) => void deleteResearch(item)}
                  activeItemId={researchPreviewActiveId}
                  activeLabel={
                    editingResearchId
                      ? t("discovery.research_active_item_label", {
                          defaultValue: "ACTIVE RESEARCH",
                        })
                      : t("discovery.research_viewing_item_label", {
                          defaultValue: "VIEWING RESEARCH",
                        })
                  }
                  paginationLabel={researchPaginationLabel}
                  showOnlyActiveItem={false}
                />

                {(showResearchForm ||
                  editingResearchId ||
                  (researchItems.length === 0 && !viewingResearchId) ||
                  (viewingResearchId && activeResearchItem)) && (
                  <>
                    <div style={{ marginTop: 12 }}>
                      <div style={{ marginBottom: 10 }}>
                        <Fld
                          lbl={t("discovery.research_field_title")}
                          info={t("discovery.research_help_title")}
                        >
                          <input
                            className="mod-input"
                            disabled={!editingResearchId && !!viewingResearchId}
                            value={researchForm.research_title}
                            onChange={(e) =>
                              setResearchForm((current) => ({
                                ...current,
                                research_title: e.target.value,
                              }))
                            }
                          />
                        </Fld>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 0 }}>
                        <Fld
                          lbl={t("discovery.learn_research_type_label")}
                          info={t("discovery.research_help_type")}
                        >
                          <select
                            className="mod-select"
                            disabled={!editingResearchId && !!viewingResearchId}
                            value={researchForm.research_type}
                            onChange={(e) =>
                              setResearchForm((current) => ({
                                ...current,
                                research_type: e.target.value,
                                template_id: "",
                              }))
                            }
                          >
                            <option value="interview">{t("discovery.learn_research_type_interview")}</option>
                            <option value="survey">{t("discovery.learn_research_type_survey")}</option>
                            <option value="observation">{t("discovery.learn_research_type_observation")}</option>
                            <option value="data_analysis">{t("discovery.learn_research_type_data_analysis")}</option>
                            <option value="desk_research">{t("discovery.learn_research_type_desk_research")}</option>
                            <option value="workshop">{t("discovery.learn_research_type_workshop")}</option>
                          </select>
                        </Fld>
                        <Fld lbl={t("discovery.research_template_label", "RESEARCH TEMPLATE")}>
                          <select
                            className="mod-select"
                            disabled={!editingResearchId && !!viewingResearchId}
                            value={researchForm.template_id}
                            onChange={(e) =>
                              setResearchForm((current) => ({ ...current, template_id: e.target.value }))
                            }
                          >
                            <option value="">{t("discovery.research_template_none", "NO TEMPLATE")}</option>
                          </select>
                        </Fld>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <Fld
                          lbl={t("discovery.learn_reliability_label")}
                          info={t("discovery.research_help_reliability")}
                        >
                          <select
                            className="mod-select"
                            disabled={!editingResearchId && !!viewingResearchId}
                            value={researchForm.reliability}
                            onChange={(e) =>
                              setResearchForm((current) => ({ ...current, reliability: e.target.value }))
                            }
                          >
                            <option value="low">{t("discovery.learn_reliability_low")}</option>
                            <option value="medium">{t("discovery.learn_reliability_medium")}</option>
                            <option value="high">{t("discovery.learn_reliability_high")}</option>
                          </select>
                        </Fld>
                        <Fld
                          lbl={t("discovery.learn_session_status_label")}
                          info={t("discovery.research_help_session_status")}
                        >
                          <select
                            className="mod-select"
                            value={researchForm.session_status}
                            onChange={(e) =>
                              setResearchForm((current) => ({
                                ...current,
                                session_status: e.target.value,
                              }))
                            }
                          >
                            <option value="planned">{t("discovery.learn_session_status_planned")}</option>
                            <option value="in_progress">{t("discovery.learn_session_status_in_progress")}</option>
                            <option value="completed">{t("discovery.learn_session_status_completed")}</option>
                            <option value="cancelled">{t("discovery.learn_session_status_cancelled")}</option>
                          </select>
                        </Fld>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
                        <StakeholdersMultiSelect
                          label={t("discovery.learn_participants_label")}
                          info={t("discovery.research_help_participants")}
                          stakeholders={[]}
                          value={researchForm.participants}
                          onChange={(value) =>
                            setResearchForm((current) => ({ ...current, participants: value }))
                          }
                        />
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <TextAreaField
                          label={t("discovery.learn_objective_label")}
                          info={t("discovery.research_help_objective")}
                          value={researchForm.objective}
                          onChange={(value) =>
                            setResearchForm((current) => ({ ...current, objective: value }))
                          }
                          minHeight={56}
                        />
                        <TextAreaField
                          label={t("discovery.learn_findings_label")}
                          info={t("discovery.research_help_findings")}
                          value={researchForm.findings}
                          onChange={(value) =>
                            setResearchForm((current) => ({ ...current, findings: value }))
                          }
                          minHeight={56}
                        />
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <TextAreaField
                          label={t("discovery.learn_evidence_label")}
                          info={t("discovery.research_help_evidence")}
                          value={researchForm.evidence}
                          onChange={(value) =>
                            setResearchForm((current) => ({ ...current, evidence: value }))
                          }
                          minHeight={56}
                        />
                        <TextAreaField
                          label={t("discovery.learn_summary_label")}
                          info={t("discovery.research_help_summary")}
                          value={researchForm.summary}
                          onChange={(value) =>
                            setResearchForm((current) => ({ ...current, summary: value }))
                          }
                          minHeight={56}
                        />
                      </div>
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8, marginBottom: 0 }}>
                      <button
                        className="btn-save"
                        onClick={() =>
                          void (viewingResearchId && !editingResearchId
                            ? saveResearch()
                            : editingResearchId
                              ? saveResearch()
                              : createResearch())
                        }
                        disabled={viewingResearchId && !editingResearchId ? !researchDirty : false}
                      >
                        {viewingResearchId && !editingResearchId
                          ? t("discovery.btn_save")
                          : editingResearchId
                            ? t("discovery.learn_update_research")
                            : t("discovery.learn_add_research")}
                      </button>
                    </div>
                  </>
                )}

                {focusedResearchId && activeResearchItem && (
                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 16,
                      borderTop: "1px solid rgba(0,212,255,0.12)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        padding: "10px 12px",
                        border: "1px solid rgba(0,212,255,0.18)",
                        background: "rgba(0,212,255,0.04)",
                        borderLeft: "3px solid rgba(0,212,255,0.55)",
                        borderRadius: 3,
                      }}
                    >
                      <div style={{ fontSize: 9, color: "#00d4ff", letterSpacing: 1.4, marginBottom: 4 }}>
                        {editingResearchId
                          ? t("discovery.research_active_context_label", {
                              defaultValue: "YOU ARE EDITING THIS RESEARCH",
                            })
                          : t("discovery.research_viewing_context_label", {
                              defaultValue: "YOU ARE VIEWING THIS RESEARCH",
                            })}
                      </div>
                      <div style={{ fontSize: 11, color: "#c8dce8" }}>
                        {activeResearchItem.title ||
                          activeResearchItem.name ||
                          t("discovery.research_session_fallback_title")}
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 9, color: "#00d4ff", letterSpacing: 2 }}>
                          {editingResearchId
                            ? t("discovery.research_conduct_btn", { defaultValue: "CONDUCT RESEARCH" })
                            : t("discovery.research_view_btn", { defaultValue: "VIEW RESEARCH" })}
                        </div>
                        <div style={{ fontSize: 11, color: "#7899b0", marginTop: 4 }}>
                          {(activeResearchItem.title ||
                            activeResearchItem.name ||
                            t("discovery.research_session_fallback_title"))}{" "}
                          ·{" "}
                          {String(
                            (activeResearchItem as unknown as { session_status?: string }).session_status ||
                              activeResearchItem.status ||
                              "planned",
                          ).toUpperCase()}
                        </div>
                      </div>
                      <div style={{ fontSize: 10, color: "#7899b0" }}>
                        {t("discovery.research_guided_questions_count", {
                          count: beforeAnswers.length + duringAnswers.length + afterAnswers.length,
                        })}
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ fontSize: 10, color: "#7899b0" }}>
                        {t("discovery.research_session_question_hint")}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ fontSize: 8, padding: "3px 8px" }}
                          onClick={() => setShowSessionQuestionForm((value) => !value)}
                        >
                          {showSessionQuestionForm
                            ? t("discovery.btn_close")
                            : t("discovery.research_add_session_question")}
                        </button>
                      </div>
                    </div>

                    {editingResearchId && showSessionQuestionForm && (
                      <div
                        style={{
                          border: "1px solid rgba(0,212,255,0.12)",
                          background: "rgba(0,212,255,0.015)",
                          borderRadius: 3,
                          padding: 12,
                        }}
                      >
                        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 0.7fr 0.5fr", gap: 10 }}>
                          <TextAreaField
                            label={t("discovery.research_question_label")}
                            value={sessionQuestionForm.question}
                            onChange={(value) =>
                              setSessionQuestionForm((current) => ({ ...current, question: value }))
                            }
                            minHeight={56}
                          />
                          <Fld lbl={t("discovery.research_section_label")}>
                            <select
                              className="mod-select"
                              value={sessionQuestionForm.section}
                              onChange={(e) =>
                                setSessionQuestionForm((current) => ({
                                  ...current,
                                  section: e.target.value,
                                }))
                              }
                            >
                              <option value="before">{t("discovery.research_section_before")}</option>
                              <option value="during">{t("discovery.research_section_during")}</option>
                              <option value="after">{t("discovery.research_section_after")}</option>
                            </select>
                          </Fld>
                          <Fld lbl={t("discovery.research_order_label")}>
                            <input
                              className="mod-input"
                              value={sessionQuestionForm.sort_order}
                              onChange={(e) =>
                                setSessionQuestionForm((current) => ({
                                  ...current,
                                  sort_order: e.target.value,
                                }))
                              }
                            />
                          </Fld>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                          <TextAreaField
                            label={t("discovery.research_hint_label")}
                            value={sessionQuestionForm.hint}
                            onChange={(value) =>
                              setSessionQuestionForm((current) => ({ ...current, hint: value }))
                            }
                            minHeight={44}
                          />
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 10,
                              justifyContent: "center",
                            }}
                          >
                            <label
                              style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 10, color: "#c8dce8" }}
                            >
                              <input
                                type="checkbox"
                                checked={sessionQuestionForm.save_to_template}
                                onChange={(e) =>
                                  setSessionQuestionForm((current) => ({
                                    ...current,
                                    save_to_template: e.target.checked,
                                  }))
                                }
                              />
                              {t("discovery.research_save_to_template")}
                            </label>
                            <label
                              style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 10, color: "#c8dce8" }}
                            >
                              <input
                                type="checkbox"
                                checked={sessionQuestionForm.is_required}
                                onChange={(e) =>
                                  setSessionQuestionForm((current) => ({
                                    ...current,
                                    is_required: e.target.checked,
                                  }))
                                }
                              />
                              {t("discovery.research_mark_as_required")}
                            </label>
                          </div>
                        </div>
                        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                          <button className="btn-save" onClick={() => void createSessionQuestion()}>
                            {t("discovery.research_add_question")}
                          </button>
                        </div>
                      </div>
                    )}

                    <ResearchAnswersPanel
                      title={t("discovery.research_section_before_session", {
                        defaultValue: "BEFORE SESSION",
                      })}
                      answers={beforeAnswers}
                      loading={researchAnswersLoading}
                      onChangeAnswer={(answerId, value) =>
                        void updateResearchAnswer(answerId, {
                          answer: value,
                          status: value.trim() ? "answered" : "pending",
                        })
                      }
                      onChangeStatus={(answerId, value) =>
                        void updateResearchAnswer(answerId, { status: value })
                      }
                      onDelete={(answerId) => void deleteResearchAnswer(answerId)}
                    />
                    <ResearchAnswersPanel
                      title={t("discovery.research_section_during_session", {
                        defaultValue: "DURING SESSION",
                      })}
                      answers={duringAnswers}
                      loading={researchAnswersLoading}
                      onChangeAnswer={(answerId, value) =>
                        void updateResearchAnswer(answerId, {
                          answer: value,
                          status: value.trim() ? "answered" : "pending",
                        })
                      }
                      onChangeStatus={(answerId, value) =>
                        void updateResearchAnswer(answerId, { status: value })
                      }
                      onDelete={(answerId) => void deleteResearchAnswer(answerId)}
                    />
                    <ResearchAnswersPanel
                      title={t("discovery.research_section_after_session", {
                        defaultValue: "AFTER SESSION",
                      })}
                      answers={afterAnswers}
                      loading={researchAnswersLoading}
                      onChangeAnswer={(answerId, value) =>
                        void updateResearchAnswer(answerId, {
                          answer: value,
                          status: value.trim() ? "answered" : "pending",
                        })
                      }
                      onChangeStatus={(answerId, value) =>
                        void updateResearchAnswer(answerId, { status: value })
                      }
                      onDelete={(answerId) => void deleteResearchAnswer(answerId)}
                    />
                  </div>
                )}
              </div>

              <div style={{ borderTop: "1px solid rgba(0,212,255,0.12)", margin: "20px 0" }} />

              <div>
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
                      {t("discovery.tab_insights")}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowInsightInfo((value) => !value)}
                      title={t("discovery.learn_insight_info_title")}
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
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {!insightActiveId && showInsightNavigation && (
                      <ItemNavigator
                        currentIndex={safeInsightPageIndex}
                        total={insightTotalPages}
                        canPrev={hasInsightPrev}
                        canNext={hasInsightNext}
                        prevLabel={t("backlog.btn_prev")}
                        nextLabel={t("backlog.btn_next")}
                        onPrev={() => {
                          if (!hasInsightPrev) return;
                          setInsightNavIndex((index) => Math.max(0, index - 1));
                        }}
                        onNext={() => {
                          if (!hasInsightNext) return;
                          setInsightNavIndex((index) => Math.min(insightTotalPages - 1, index + 1));
                        }}
                      />
                    )}
                    {(editingInsightId || viewingInsightId || showInsightForm) && (
                      <button
                        className="btn-icon"
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => {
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
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => {
                          setEditingInsightId(null);
                          setInsightForm(EMPTY_INSIGHT_FORM);
                          setShowInsightForm((value) => !value);
                        }}
                      >
                        {t("discovery.btn_new_insight")}
                      </button>
                    )}
                  </div>
                </div>

                {showInsightInfo && (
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
                      {insightInfoText}
                    </pre>
                    <div style={{ marginTop: 8, textAlign: "right" }}>
                      <button
                        className="btn-icon"
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => setShowInsightInfo(false)}
                      >
                        {t("discovery.btn_close")}
                      </button>
                    </div>
                  </div>
                )}

                <DataList
                  items={visibleInsightItems}
                  emptyMessage={
                    researchPreviewActiveId
                      ? "No insights mapped to the active research."
                      : t("discovery.learn_insights_empty")
                  }
                  onView={(item) => {
                    if (editingInsightId === item.id) return;
                    const nextViewingId = viewingInsightId === item.id ? null : item.id;
                    setViewingInsightId(nextViewingId);
                    setEditingInsightId(null);
                    setShowInsightForm(false);
                    if (nextViewingId) {
                      setInsightForm({
                        insight: item.insight || item.title || "",
                        research_id: (item as unknown as { research_id?: string | null }).research_id || "",
                        affected_audience:
                          (item as unknown as { affected_audience?: string }).affected_audience || "",
                        impact: (item as unknown as { impact?: string }).impact || "medium",
                        observed_frequency:
                          (item as unknown as { observed_frequency?: string }).observed_frequency || "",
                        confidence: (item as unknown as { confidence?: string }).confidence || "medium",
                        product_implication:
                          (item as unknown as { product_implication?: string }).product_implication ||
                          item.description ||
                          "",
                      });
                    } else {
                      setInsightForm(EMPTY_INSIGHT_FORM);
                    }
                  }}
                  onDelete={(item) => void deleteInsight(item)}
                  activeItemId={viewingInsightId || editingInsightId}
                  activeLabel={
                    editingInsightId
                      ? t("discovery.insight_active_item_label", { defaultValue: "ACTIVE INSIGHT" })
                      : t("discovery.insight_viewing_item_label", { defaultValue: "VIEWING INSIGHT" })
                  }
                  paginationLabel={insightPaginationLabel}
                  showOnlyActiveItem={false}
                />

                {(showInsightForm ||
                  editingInsightId ||
                  (insightItems.length === 0 && !viewingInsightId) ||
                  (viewingInsightId && activeInsightItem)) && (
                  <>
                    <div style={{ marginTop: 12 }}>
                      <TextAreaField
                        label={t("discovery.learn_insight_label")}
                        info={t("discovery.insight_help_insight")}
                        value={insightForm.insight}
                        onChange={(value) =>
                          setInsightForm((current) => ({ ...current, insight: value }))
                        }
                        minHeight={80}
                      />
                      <Fld
                        lbl={t("discovery.learn_linked_research_label")}
                        info={t("discovery.insight_help_research")}
                      >
                        <select
                          className="mod-select"
                          value={insightForm.research_id}
                          onChange={(e) =>
                            setInsightForm((current) => ({
                              ...current,
                              research_id: e.target.value,
                            }))
                          }
                        >
                          <option value="">{t("discovery.learn_linked_research_none")}</option>
                          {researchItemsForDisplay.map((researchItem, index) => (
                            <option key={researchItem.id} value={researchItem.id}>
                              {(
                                researchItem.title ||
                                researchItem.name ||
                                researchItem.summary ||
                                `${t("discovery.tab_research")} ${index + 1}`
                              )
                                .toString()
                                .slice(0, 80)}
                            </option>
                          ))}
                        </select>
                      </Fld>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                        <Fld
                          lbl={t("discovery.learn_impact_label")}
                          info={t("discovery.insight_help_impact")}
                        >
                          <select
                            className="mod-select"
                            value={insightForm.impact}
                            onChange={(e) =>
                              setInsightForm((current) => ({ ...current, impact: e.target.value }))
                            }
                          >
                            <option value="low">{t("discovery.learn_impact_low")}</option>
                            <option value="medium">{t("discovery.learn_impact_medium")}</option>
                            <option value="high">{t("discovery.learn_impact_high")}</option>
                          </select>
                        </Fld>
                        <Fld
                          lbl={t("discovery.learn_confidence_label")}
                          info={t("discovery.insight_help_confidence")}
                        >
                          <select
                            className="mod-select"
                            value={insightForm.confidence}
                            onChange={(e) =>
                              setInsightForm((current) => ({
                                ...current,
                                confidence: e.target.value,
                              }))
                            }
                          >
                            <option value="low">{t("discovery.learn_confidence_low")}</option>
                            <option value="medium">{t("discovery.learn_confidence_medium")}</option>
                            <option value="high">{t("discovery.learn_confidence_high")}</option>
                          </select>
                        </Fld>
                        <Fld
                          lbl={t("discovery.learn_observed_frequency_label")}
                          info={t("discovery.insight_help_frequency")}
                        >
                          <select
                            className="mod-select"
                            value={insightForm.observed_frequency}
                            onChange={(e) =>
                              setInsightForm((current) => ({
                                ...current,
                                observed_frequency: e.target.value,
                              }))
                            }
                          >
                            <option value="">—</option>
                            <option value="daily">{t("discovery.understand_frequency_daily")}</option>
                            <option value="weekly">{t("discovery.understand_frequency_weekly")}</option>
                            <option value="monthly">{t("discovery.understand_frequency_monthly")}</option>
                            <option value="occasionally">{t("discovery.understand_frequency_occasionally")}</option>
                            <option value="rarely">{t("discovery.understand_frequency_rarely")}</option>
                          </select>
                        </Fld>
                      </div>
                      <TextAreaField
                        label={t("discovery.learn_affected_audience_label")}
                        info={t("discovery.insight_help_audience")}
                        value={insightForm.affected_audience}
                        onChange={(value) =>
                          setInsightForm((current) => ({
                            ...current,
                            affected_audience: value,
                          }))
                        }
                        minHeight={44}
                      />
                      <TextAreaField
                        label={t("discovery.learn_product_implication_label")}
                        info={t("discovery.insight_help_implication")}
                        value={insightForm.product_implication}
                        onChange={(value) =>
                          setInsightForm((current) => ({
                            ...current,
                            product_implication: value,
                          }))
                        }
                        minHeight={56}
                      />
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                      <button
                        className="btn-save"
                        onClick={() =>
                          void (viewingInsightId && !editingInsightId
                            ? saveInsight()
                            : editingInsightId
                              ? saveInsight()
                              : createInsight())
                        }
                        disabled={viewingInsightId && !editingInsightId ? !insightDirty : false}
                      >
                        {viewingInsightId && !editingInsightId
                          ? t("discovery.btn_save")
                          : editingInsightId
                            ? t("discovery.learn_update_insight")
                            : t("discovery.learn_add_insight")}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </StageSection>
        )}

        {activeDiscoverSection === "explore" && (
          <StageSection title={t("discovery.group_explore")} subtitle={t("discovery.group_explore_subtitle")}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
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
                      {t("discovery.solutions_eyebrow")}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSolutionInfo((value) => !value)}
                      title={t("discovery.explore_solution_info_title", {
                        defaultValue: "Solution ideas info",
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
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {solutionItemsLength > 1 && (
                      <ItemNavigator
                        currentIndex={
                          solutionActiveId && activeSolutionIndex >= 0 ? activeSolutionIndex : solutionNavIndex
                        }
                        total={solutionItemsLength}
                        canPrev={hasSolutionPrev}
                        canNext={hasSolutionNext}
                        prevLabel={t("backlog.btn_prev")}
                        nextLabel={t("backlog.btn_next")}
                        onPrev={() => {
                          if (solutionActiveId && activeSolutionIndex > 0) {
                            const target = solutionItems[activeSolutionIndex - 1];
                            if (!target) return;
                            setViewingSolutionId(target.id);
                            setEditingSolutionId(null);
                            setSolutionNavIndex(activeSolutionIndex - 1);
                            setSolutionForm({
                              idea: target.idea || target.title || "",
                              description: target.description || "",
                              related_problem:
                                (target as unknown as { related_problem?: string }).related_problem || "",
                              expected_benefit:
                                (target as unknown as { expected_benefit?: string }).expected_benefit || "",
                              estimated_complexity:
                                (target as unknown as { estimated_complexity?: string }).estimated_complexity ||
                                "medium",
                              dependencies:
                                (target as unknown as { dependencies?: string }).dependencies || "",
                              status: target.status || "idea",
                            });
                            return;
                          }
                          if (!hasSolutionPrev) return;
                          setSolutionNavIndex((index) => Math.max(0, index - 1));
                        }}
                        onNext={() => {
                          if (
                            solutionActiveId &&
                            activeSolutionIndex >= 0 &&
                            activeSolutionIndex < solutionItems.length - 1
                          ) {
                            const target = solutionItems[activeSolutionIndex + 1];
                            if (!target) return;
                            setViewingSolutionId(target.id);
                            setEditingSolutionId(null);
                            setSolutionNavIndex(activeSolutionIndex + 1);
                            setSolutionForm({
                              idea: target.idea || target.title || "",
                              description: target.description || "",
                              related_problem:
                                (target as unknown as { related_problem?: string }).related_problem || "",
                              expected_benefit:
                                (target as unknown as { expected_benefit?: string }).expected_benefit || "",
                              estimated_complexity:
                                (target as unknown as { estimated_complexity?: string }).estimated_complexity ||
                                "medium",
                              dependencies:
                                (target as unknown as { dependencies?: string }).dependencies || "",
                              status: target.status || "idea",
                            });
                            return;
                          }
                          if (!hasSolutionNext) return;
                          setSolutionNavIndex((index) => Math.min(solutionItems.length - 1, index + 1));
                        }}
                      />
                    )}
                    {(editingSolutionId || viewingSolutionId || showSolutionForm) && (
                      <button
                        className="btn-icon"
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => {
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
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => {
                          setEditingSolutionId(null);
                          setViewingSolutionId(null);
                          setSolutionForm(EMPTY_SOLUTION_FORM);
                          setShowSolutionForm(true);
                        }}
                      >
                        {t("discovery.btn_new_idea")}
                      </button>
                    )}
                  </div>
                </div>

                {showSolutionInfo && (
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
                      {solutionInfoText}
                    </pre>
                    <div style={{ marginTop: 8, textAlign: "right" }}>
                      <button
                        className="btn-icon"
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => setShowSolutionInfo(false)}
                      >
                        {t("discovery.btn_close")}
                      </button>
                    </div>
                  </div>
                )}

                <DataList
                  items={solutionItems.map((item) => ({ ...item, status: undefined }))}
                  emptyMessage={t("discovery.solutions_empty")}
                  onView={(item) => {
                    if (editingSolutionId === item.id) return;
                    const nextViewingId = viewingSolutionId === item.id ? null : item.id;
                    setViewingSolutionId(nextViewingId);
                    setEditingSolutionId(null);
                    setShowSolutionForm(false);
                    if (nextViewingId) {
                      setSolutionForm({
                        idea: item.idea || item.title || "",
                        description: item.description || "",
                        related_problem:
                          (item as unknown as { related_problem?: string }).related_problem || "",
                        expected_benefit:
                          (item as unknown as { expected_benefit?: string }).expected_benefit || "",
                        estimated_complexity:
                          (item as unknown as { estimated_complexity?: string }).estimated_complexity || "medium",
                        dependencies: (item as unknown as { dependencies?: string }).dependencies || "",
                        status: item.status || "idea",
                      });
                    } else {
                      setSolutionForm(EMPTY_SOLUTION_FORM);
                    }
                  }}
                  onDelete={(item) => void deleteSolution(item)}
                  paginationLabel={solutionPaginationLabel}
                  showOnlyActiveItem={!!solutionActiveId}
                  maxVisibleItems={3}
                />
              </div>

              {(showSolutionForm ||
                editingSolutionId ||
                (solutionItems.length === 0 && !viewingSolutionId) ||
                (viewingSolutionId && activeSolutionItem)) && (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr) 220px 220px",
                        gap: 12,
                        alignItems: "start",
                      }}
                    >
                      <Fld lbl={t("discovery.solution_field_idea")} info={t("discovery.solution_help_idea")}>
                        <input
                          className="mod-input"
                          value={solutionForm.idea}
                          onChange={(e) =>
                            setSolutionForm((current) => ({ ...current, idea: e.target.value }))
                          }
                        />
                      </Fld>
                      <Fld
                        lbl={t("discovery.solution_field_complexity")}
                        info={t("discovery.solution_help_complexity")}
                      >
                        <select
                          className="mod-select"
                          value={solutionForm.estimated_complexity}
                          onChange={(e) =>
                            setSolutionForm((current) => ({
                              ...current,
                              estimated_complexity: e.target.value,
                            }))
                          }
                        >
                          <option value="low">{t("discovery.complexity_low")}</option>
                          <option value="medium">{t("discovery.complexity_medium")}</option>
                          <option value="high">{t("discovery.complexity_high")}</option>
                        </select>
                      </Fld>
                      <Fld lbl={t("discovery.solution_field_status")} info={t("discovery.solution_help_status")}>
                        <select
                          className="mod-select"
                          value={solutionForm.status}
                          onChange={(e) =>
                            setSolutionForm((current) => ({ ...current, status: e.target.value }))
                          }
                        >
                          <option value="idea">{t("discovery.solution_status_idea")}</option>
                          <option value="under_evaluation">{t("discovery.solution_status_under_evaluation")}</option>
                          <option value="selected">{t("discovery.solution_status_selected")}</option>
                          <option value="discarded">{t("discovery.solution_status_discarded")}</option>
                        </select>
                      </Fld>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 12, alignItems: "start" }}>
                      <TextAreaField
                        label={t("discovery.solution_field_description")}
                        info={t("discovery.solution_help_description")}
                        value={solutionForm.description}
                        onChange={(value) =>
                          setSolutionForm((current) => ({ ...current, description: value }))
                        }
                        minHeight={88}
                      />
                      <TextAreaField
                        label={t("discovery.solution_field_dependencies")}
                        info={t("discovery.solution_help_dependencies")}
                        value={solutionForm.dependencies}
                        onChange={(value) =>
                          setSolutionForm((current) => ({ ...current, dependencies: value }))
                        }
                        minHeight={88}
                      />
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1.08fr) minmax(0, 0.92fr)",
                        gap: 12,
                      }}
                    >
                      <TextAreaField
                        label={t("discovery.solution_field_problem")}
                        info={t("discovery.solution_help_problem")}
                        value={solutionForm.related_problem}
                        onChange={(value) =>
                          setSolutionForm((current) => ({ ...current, related_problem: value }))
                        }
                        minHeight={72}
                      />
                      <TextAreaField
                        label={t("discovery.solution_field_benefit")}
                        info={t("discovery.solution_help_benefit")}
                        value={solutionForm.expected_benefit}
                        onChange={(value) =>
                          setSolutionForm((current) => ({ ...current, expected_benefit: value }))
                        }
                        minHeight={72}
                      />
                    </div>

                    {solutionActiveId && (
                      <div
                        style={{
                          border: "1px solid rgba(0,212,255,0.12)",
                          background: "rgba(0,212,255,0.03)",
                          padding: 12,
                          borderRadius: 3,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 12,
                            marginBottom: 10,
                            flexWrap: "wrap",
                          }}
                        >
                          <div style={{ fontSize: 10, color: "#00d4ff", letterSpacing: 1 }}>
                            {t("discovery.solution_linked_risks_title", {
                              defaultValue: "LINKED RISK MATRIX ITEMS",
                            })}
                          </div>
                          <div style={{ fontSize: 10, color: "#7899b0" }}>
                            {t("discovery.solution_linked_risks_count", {
                              count: activeSolutionLinkedRisks.length,
                              defaultValue: `${activeSolutionLinkedRisks.length} linked risks`,
                            })}
                          </div>
                        </div>

                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1fr auto auto",
                            gap: 8,
                            alignItems: "center",
                            marginBottom: 10,
                          }}
                        >
                          <select
                            className="mod-select"
                            value={selectedRiskToLink}
                            onChange={(e) => setSelectedRiskToLink(e.target.value)}
                            disabled={
                              solutionRiskOptionsLoading ||
                              solutionRiskLinking ||
                              solutionRiskOptions.length === 0
                            }
                          >
                            <option value="">
                              {solutionRiskOptionsLoading
                                ? t("discovery.solution_risk_loading")
                                : t("discovery.solution_risk_select_placeholder")}
                            </option>
                            {solutionRiskOptions.map((risk) => (
                              <option key={risk.id} value={risk.id}>
                                {risk.title} · {t("discovery.solution_risk_score_label")}: {risk.risk_score}
                              </option>
                            ))}
                          </select>
                          <button
                            className="btn-icon"
                            type="button"
                            disabled={!selectedRiskToLink || solutionRiskLinking}
                            onClick={() => void linkRiskToSolution(selectedRiskToLink)}
                            style={{ fontSize: 9, padding: "6px 10px", whiteSpace: "nowrap" }}
                          >
                            {t("discovery.solution_risk_link_action")}
                          </button>
                          <button
                            className="btn-icon"
                            type="button"
                            onClick={() => navigate("/modules/risks")}
                            style={{ fontSize: 9, padding: "6px 10px", whiteSpace: "nowrap" }}
                          >
                            {t("discovery.solution_open_risk_matrix")}
                          </button>
                        </div>

                        {!solutionRiskOptionsLoading && solutionRiskOptions.length === 0 && (
                          <div style={{ fontSize: 10, color: "#556677", marginBottom: 10 }}>
                            {t("discovery.solution_risk_no_options")}
                          </div>
                        )}

                        {activeSolutionLinkedRisks.length === 0 ? (
                          <div style={{ fontSize: 10, color: "#556677" }}>
                            {t("discovery.solution_linked_risks_empty")}
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {activeSolutionLinkedRisks.map((risk) => (
                              <div
                                key={risk.id}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "flex-start",
                                  gap: 10,
                                  border: "1px solid rgba(0,212,255,0.08)",
                                  padding: "8px 10px",
                                  borderRadius: 3,
                                }}
                              >
                                <div>
                                  <div style={{ fontSize: 11, color: "#c8dce8", fontWeight: 700 }}>
                                    {risk.title}
                                  </div>
                                  <div style={{ fontSize: 10, color: "#7899b0", marginTop: 2 }}>
                                    {t("discovery.solution_risk_score_label")}: {risk.risk_score} ·{" "}
                                    {String(risk.status || "").toUpperCase()}
                                  </div>
                                  {risk.mitigation_plan && (
                                    <div style={{ fontSize: 10, color: "#7899b0", marginTop: 4 }}>
                                      {risk.mitigation_plan}
                                    </div>
                                  )}
                                </div>
                                <button
                                  className="btn-icon"
                                  type="button"
                                  onClick={() => void unlinkRiskFromSolution(risk.id)}
                                  style={{ color: "#ff7788", borderColor: "rgba(255,119,136,0.35)" }}
                                >
                                  {t("discovery.solution_risk_unlink_action")}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ fontSize: 10, color: "#556677" }}>
                      {t("discovery.explore_form_hint")}
                    </div>
                    <button
                      className="btn-save"
                      onClick={() =>
                        void (solutionActiveId && !editingSolutionId
                          ? saveSolution()
                          : editingSolutionId
                            ? saveSolution()
                            : createSolution())
                      }
                      disabled={solutionActiveId && !editingSolutionId ? !solutionDirty : false}
                    >
                      {solutionActiveId && !editingSolutionId
                        ? t("discovery.btn_save")
                        : editingSolutionId
                          ? t("discovery.solution_btn_update", {
                              defaultValue: "ATUALIZAR IDEIA DE SOLUÇÃO",
                            })
                          : t("discovery.solution_btn_add", {
                              defaultValue: "ADICIONAR IDEIA DE SOLUÇÃO",
                            })}
                    </button>
                  </div>
                </>
              )}

              <div
                style={{
                  border: "1px solid rgba(0,212,255,0.12)",
                  background: "rgba(0,212,255,0.02)",
                  padding: "12px 14px",
                  borderRadius: 3,
                }}
              >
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
                      {t("discovery.vpc_eyebrow")}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowVpcInfo((value) => !value)}
                      title={t("discovery.explore_vpc_info_title", { defaultValue: "VPC info" })}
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
                </div>

                {showVpcInfo && (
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
                      {vpcInfoText}
                    </pre>
                    <div style={{ marginTop: 8, textAlign: "right" }}>
                      <button
                        className="btn-icon"
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => setShowVpcInfo(false)}
                      >
                        {t("discovery.btn_close")}
                      </button>
                    </div>
                  </div>
                )}

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 16,
                    alignItems: "flex-start",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, color: "#7899b0", lineHeight: 1.5, marginBottom: 8 }}>
                      {t("discovery.discover_vpc_hint")}
                    </div>
                    <div style={{ fontSize: 10, color: "#c8dce8" }}>
                      {t("discovery.vpc_linked")}: <strong>{String(vpcCanvases.length)}</strong>
                    </div>
                  </div>
                  <button
                    className="btn-icon"
                    style={{ fontSize: 9, padding: "6px 10px", whiteSpace: "nowrap" }}
                    onClick={() => navigate("/modules/vpc")}
                  >
                    {t("discovery.vpc_btn_open")}
                  </button>
                </div>
              </div>
            </div>
          </StageSection>
        )}

        {activeDiscoverSection === "experiment" && (
          <StageSection
            title={t("discovery.group_experiment")}
            subtitle={t("discovery.group_experiment_subtitle")}
          >
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
              <div>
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
                      {t("discovery.tab_assumptions")}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAssumptionInfo((value) => !value)}
                      title={t("discovery.experiment_assumption_info_title", {
                        defaultValue: "Assumptions info",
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
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {!assumptionActiveId && showAssumptionNavigation && (
                      <ItemNavigator
                        currentIndex={safeAssumptionPageIndex}
                        total={assumptionTotalPages}
                        canPrev={hasAssumptionPrev}
                        canNext={hasAssumptionNext}
                        prevLabel={t("backlog.btn_prev")}
                        nextLabel={t("backlog.btn_next")}
                        onPrev={() => {
                          if (!hasAssumptionPrev) return;
                          setAssumptionNavIndex((index) => Math.max(0, index - 1));
                        }}
                        onNext={() => {
                          if (!hasAssumptionNext) return;
                          setAssumptionNavIndex((index) => Math.min(assumptionTotalPages - 1, index + 1));
                        }}
                      />
                    )}
                    {(editingAssumptionId || viewingAssumptionId || showAssumptionForm) && (
                      <button
                        className="btn-icon"
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => {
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
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => {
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
                      {assumptionInfoText}
                    </pre>
                    <div style={{ marginTop: 8, textAlign: "right" }}>
                      <button
                        className="btn-icon"
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => setShowAssumptionInfo(false)}
                      >
                        {t("discovery.btn_close")}
                      </button>
                    </div>
                  </div>
                )}

                <DataList
                  items={visibleAssumptionItems.map((item) => ({
                    ...item,
                    title: item.hypothesis || item.title || "",
                    summary: item.status ? String(item.status).replace(/_/g, " ").toUpperCase() : "—",
                    description: undefined,
                  }))}
                  emptyMessage={t("discovery.assumptions_empty")}
                  onDelete={(item) => void deleteAssumption(item)}
                  onView={(item) => {
                    if (editingAssumptionId === item.id) return;
                    const nextViewingId = viewingAssumptionId === item.id ? null : item.id;
                    setViewingAssumptionId(nextViewingId);
                    setEditingAssumptionId(null);
                    if (nextViewingId) {
                      setAssumptionForm({
                        hypothesis: item.hypothesis || item.title || "",
                        assumption_type:
                          (item as unknown as { assumption_type?: string }).assumption_type || "business",
                        impact: (item as unknown as { impact?: string }).impact || "medium",
                        uncertainty_level:
                          (item as unknown as { uncertainty_level?: string }).uncertainty_level || "high",
                        existing_evidence:
                          (item as unknown as { existing_evidence?: string }).existing_evidence || "",
                        validation_method:
                          (item as unknown as { validation_method?: string }).validation_method || "",
                        status: item.status || "unvalidated",
                      });
                    } else {
                      setAssumptionForm(EMPTY_ASSUMPTION_FORM);
                    }
                  }}
                  activeItemId={assumptionActiveId}
                  activeLabel={
                    editingAssumptionId
                      ? t("discovery.assumption_active_item_label", {
                          defaultValue: "ACTIVE ASSUMPTION",
                        })
                      : t("discovery.assumption_viewing_item_label", {
                          defaultValue: "VIEWING ASSUMPTION",
                        })
                  }
                  paginationLabel={assumptionPaginationLabel}
                  showOnlyActiveItem={false}
                  hideStatusBadge
                />
              </div>

              <div>
                {(showAssumptionForm || assumptionActiveId || assumptionItems.length === 0) && (
                  <>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
                      <TextAreaField
                        label={t("discovery.assumption_field_hypothesis")}
                        value={assumptionForm.hypothesis}
                        onChange={(value) =>
                          setAssumptionForm((current) => ({ ...current, hypothesis: value }))
                        }
                      />
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                        <Fld lbl={t("discovery.assumption_field_type")}>
                          <select
                            className="mod-select"
                            value={assumptionForm.assumption_type}
                            onChange={(e) =>
                              setAssumptionForm((current) => ({
                                ...current,
                                assumption_type: e.target.value,
                              }))
                            }
                          >
                            <option value="business">
                              {t("discovery.assumption_type_desirability", { defaultValue: "NEGÓCIO" })}
                            </option>
                            <option value="user">
                              {t("discovery.assumption_type_value", { defaultValue: "USUÁRIO" })}
                            </option>
                            <option value="technical">
                              {t("discovery.assumption_type_technology", { defaultValue: "TÉCNICO" })}
                            </option>
                            <option value="market">
                              {t("discovery.assumption_type_process", { defaultValue: "MERCADO" })}
                            </option>
                          </select>
                        </Fld>
                        <Fld lbl={t("discovery.assumption_field_status")}>
                          <select
                            className="mod-select"
                            value={assumptionForm.status}
                            onChange={(e) =>
                              setAssumptionForm((current) => ({ ...current, status: e.target.value }))
                            }
                          >
                            <option value="unvalidated">{t("discovery.assumption_status_unvalidated")}</option>
                            <option value="in_progress">{t("discovery.assumption_status_in_progress")}</option>
                            <option value="validated">{t("discovery.assumption_status_validated")}</option>
                            <option value="invalidated">{t("discovery.assumption_status_invalidated")}</option>
                          </select>
                        </Fld>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                        <Fld lbl={t("discovery.assumption_field_impact")}>
                          <select
                            className="mod-select"
                            value={assumptionForm.impact}
                            onChange={(e) =>
                              setAssumptionForm((current) => ({ ...current, impact: e.target.value }))
                            }
                          >
                            <option value="low">{t("discovery.impact_low")}</option>
                            <option value="medium">{t("discovery.impact_medium")}</option>
                            <option value="high">{t("discovery.impact_high")}</option>
                          </select>
                        </Fld>
                        <Fld lbl={t("discovery.assumption_field_uncertainty")}>
                          <select
                            className="mod-select"
                            value={assumptionForm.uncertainty_level}
                            onChange={(e) =>
                              setAssumptionForm((current) => ({
                                ...current,
                                uncertainty_level: e.target.value,
                              }))
                            }
                          >
                            <option value="low">{t("discovery.uncertainty_low")}</option>
                            <option value="medium">{t("discovery.uncertainty_medium")}</option>
                            <option value="high">{t("discovery.uncertainty_high")}</option>
                          </select>
                        </Fld>
                      </div>
                      <TextAreaField
                        label={t("discovery.assumption_field_evidence")}
                        value={assumptionForm.existing_evidence}
                        onChange={(value) =>
                          setAssumptionForm((current) => ({
                            ...current,
                            existing_evidence: value,
                          }))
                        }
                      />
                      <TextAreaField
                        label={t("discovery.assumption_field_validation")}
                        value={assumptionForm.validation_method}
                        onChange={(value) =>
                          setAssumptionForm((current) => ({
                            ...current,
                            validation_method: value,
                          }))
                        }
                      />
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
                      <button
                        className="btn-save"
                        onClick={() =>
                          void (viewingAssumptionId && !editingAssumptionId
                            ? saveAssumption()
                            : editingAssumptionId
                              ? saveAssumption()
                              : createAssumption())
                        }
                        disabled={viewingAssumptionId && !editingAssumptionId ? !assumptionDirty : false}
                      >
                        {viewingAssumptionId && !editingAssumptionId
                          ? t("discovery.btn_save")
                          : editingAssumptionId
                            ? t("discovery.assumption_btn_update", {
                                defaultValue: "ATUALIZAR HIPÓTESE",
                              })
                            : t("discovery.assumption_btn_add", {
                                defaultValue: "ADICIONAR HIPÓTESE",
                              })}
                      </button>
                    </div>
                  </>
                )}
              </div>

              <div>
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
                      {t("discovery.tab_experiments")}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowExperimentInfo((value) => !value)}
                      title={t("discovery.experiment_experiment_info_title", {
                        defaultValue: "Experiments info",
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
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {!experimentActiveId && showExperimentNavigation && (
                      <ItemNavigator
                        currentIndex={safeExperimentPageIndex}
                        total={experimentTotalPages}
                        canPrev={hasExperimentPrev}
                        canNext={hasExperimentNext}
                        prevLabel={t("backlog.btn_prev")}
                        nextLabel={t("backlog.btn_next")}
                        onPrev={() => {
                          if (!hasExperimentPrev) return;
                          setExperimentNavIndex((index) => Math.max(0, index - 1));
                        }}
                        onNext={() => {
                          if (!hasExperimentNext) return;
                          setExperimentNavIndex((index) => Math.min(experimentTotalPages - 1, index + 1));
                        }}
                      />
                    )}
                    {(editingExperimentId || viewingExperimentId || showExperimentForm) && (
                      <button
                        className="btn-icon"
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => {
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
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => {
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
                      {experimentInfoText}
                    </pre>
                    <div style={{ marginTop: 8, textAlign: "right" }}>
                      <button
                        className="btn-icon"
                        style={{ fontSize: 8, padding: "3px 8px" }}
                        onClick={() => setShowExperimentInfo(false)}
                      >
                        {t("discovery.btn_close")}
                      </button>
                    </div>
                  </div>
                )}

                <DataList
                  items={visibleExperimentItems.map((item) => ({
                    ...item,
                    title: (item as unknown as { method?: string }).method || item.title || "",
                    summary: item.status ? String(item.status).replace(/_/g, " ").toUpperCase() : "—",
                    description: undefined,
                  }))}
                  emptyMessage={
                    assumptionActiveId
                      ? "No experiments mapped to the active assumption."
                      : t("discovery.experiments_empty")
                  }
                  onDelete={(item) => void deleteExperiment(item)}
                  onView={(item) => {
                    if (editingExperimentId === item.id) return;
                    const nextViewingId = viewingExperimentId === item.id ? null : item.id;
                    setViewingExperimentId(nextViewingId);
                    setEditingExperimentId(null);
                    if (nextViewingId) {
                      setExperimentForm({
                        method: (item as unknown as { method?: string }).method || "interview",
                        assumption_id:
                          (item as unknown as { assumption_id?: string }).assumption_id || "",
                        participants:
                          (item as unknown as { participants?: string }).participants || "",
                        success_criteria:
                          (item as unknown as { success_criteria?: string }).success_criteria || "",
                        result: (item as unknown as { result?: string }).result || "",
                        evidence: (item as unknown as { evidence?: string }).evidence || "",
                        conclusion: (item as unknown as { conclusion?: string }).conclusion || "",
                        next_action:
                          (item as unknown as { next_action?: string }).next_action || "",
                        status: item.status || "planned",
                      });
                    } else {
                      setExperimentForm(EMPTY_EXPERIMENT_FORM);
                    }
                  }}
                  activeItemId={experimentActiveId}
                  activeLabel={
                    editingExperimentId
                      ? t("discovery.experiment_active_item_label", {
                          defaultValue: "ACTIVE EXPERIMENT",
                        })
                      : t("discovery.experiment_viewing_item_label", {
                          defaultValue: "VIEWING EXPERIMENT",
                        })
                  }
                  paginationLabel={experimentPaginationLabel}
                  showOnlyActiveItem={false}
                  hideStatusBadge
                />

                {(showExperimentForm || experimentActiveId || filteredExperimentItems.length === 0) && (
                  <>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 12 }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                        <Fld lbl={t("discovery.experiment_field_method")}>
                          <select
                            className="mod-select"
                            value={experimentForm.method}
                            onChange={(e) =>
                              setExperimentForm((current) => ({ ...current, method: e.target.value }))
                            }
                          >
                            <option value="interview">{t("discovery.experiment_method_interview")}</option>
                            <option value="prototype">{t("discovery.experiment_method_prototype")}</option>
                            <option value="pilot">{t("discovery.experiment_method_pilot")}</option>
                            <option value="ab_test">{t("discovery.experiment_method_ab_test")}</option>
                            <option value="data_analysis">{t("discovery.experiment_method_data_analysis")}</option>
                          </select>
                        </Fld>
                        <Fld lbl={t("discovery.experiment_field_status")}>
                          <select
                            className="mod-select"
                            value={experimentForm.status}
                            onChange={(e) =>
                              setExperimentForm((current) => ({ ...current, status: e.target.value }))
                            }
                          >
                            <option value="planned">{t("discovery.experiment_status_planned")}</option>
                            <option value="in_progress">{t("discovery.experiment_status_in_progress")}</option>
                            <option value="completed">{t("discovery.experiment_status_completed")}</option>
                            <option value="cancelled">{t("discovery.experiment_status_cancelled")}</option>
                          </select>
                        </Fld>
                      </div>
                      <TextAreaField
                        label={t("discovery.experiment_field_participants")}
                        value={experimentForm.participants}
                        onChange={(value) =>
                          setExperimentForm((current) => ({ ...current, participants: value }))
                        }
                        minHeight={44}
                      />
                      <TextAreaField
                        label={t("discovery.experiment_field_criteria")}
                        value={experimentForm.success_criteria}
                        onChange={(value) =>
                          setExperimentForm((current) => ({
                            ...current,
                            success_criteria: value,
                          }))
                        }
                      />
                      <TextAreaField
                        label={t("discovery.experiment_field_result")}
                        value={experimentForm.result}
                        onChange={(value) =>
                          setExperimentForm((current) => ({ ...current, result: value }))
                        }
                      />
                      <TextAreaField
                        label={t("discovery.experiment_field_evidence")}
                        value={experimentForm.evidence}
                        onChange={(value) =>
                          setExperimentForm((current) => ({ ...current, evidence: value }))
                        }
                      />
                      <TextAreaField
                        label={t("discovery.experiment_field_conclusion")}
                        value={experimentForm.conclusion}
                        onChange={(value) =>
                          setExperimentForm((current) => ({ ...current, conclusion: value }))
                        }
                      />
                      <TextAreaField
                        label={t("discovery.experiment_field_next")}
                        value={experimentForm.next_action}
                        onChange={(value) =>
                          setExperimentForm((current) => ({ ...current, next_action: value }))
                        }
                      />
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
                      <button
                        className="btn-save"
                        onClick={() =>
                          void (viewingExperimentId && !editingExperimentId
                            ? saveExperiment()
                            : editingExperimentId
                              ? saveExperiment()
                              : createExperiment())
                        }
                        disabled={viewingExperimentId && !editingExperimentId ? !experimentDirty : false}
                      >
                        {viewingExperimentId && !editingExperimentId
                          ? t("discovery.btn_save")
                          : editingExperimentId
                            ? t("discovery.experiment_btn_update", {
                                defaultValue: "ATUALIZAR EXPERIMENTO",
                              })
                            : t("discovery.experiment_btn_add", {
                                defaultValue: "ADICIONAR EXPERIMENTO",
                              })}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </StageSection>
        )}

        {activeDiscoverSection === "validate" && (
          <StageSection title={t("discovery.group_validate")} subtitle={t("discovery.group_validate_subtitle")}>
            <div>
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
                    {t("discovery.metrics_eyebrow")}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMetricInfo((value) => !value)}
                    title={t("discovery.validate_metrics_info_title")}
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
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  {!showMetricForm && !editingMetricId && !viewingMetricId && (
                    <button
                      className="btn-icon"
                      style={{ fontSize: 8, padding: "3px 8px" }}
                      onClick={() => {
                        setShowMetricForm(true);
                        setEditingMetricId(null);
                        setViewingMetricId(null);
                        setMetricForm(EMPTY_METRIC_FORM);
                      }}
                    >
                      {t("discovery.btn_new_metric")}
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
                      onPrev={() => {
                        if (!hasMetricPrev) return;
                        setMetricNavIndex((index) => Math.max(0, index - 1));
                      }}
                      onNext={() => {
                        if (!hasMetricNext) return;
                        setMetricNavIndex((index) => Math.min(metricTotalPages - 1, index + 1));
                      }}
                    />
                  )}
                  {(showMetricForm || editingMetricId || viewingMetricId) && (
                    <button
                      className="btn-icon"
                      style={{ fontSize: 8, padding: "3px 8px" }}
                      onClick={() => {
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
                    {metricInfoText}
                  </pre>
                  <div style={{ marginTop: 8, textAlign: "right" }}>
                    <button
                      className="btn-icon"
                      style={{ fontSize: 8, padding: "3px 8px" }}
                      onClick={() => setShowMetricInfo(false)}
                    >
                      {t("discovery.btn_close")}
                    </button>
                  </div>
                </div>
              )}

              <DataList
                items={visibleMetricItems.map((item) => ({
                  ...item,
                  title: item.metric || item.metric_name || item.title || "",
                  description: item.status ? String(item.status).replace(/_/g, " ").toUpperCase() : "—",
                  summary: undefined,
                  content: undefined,
                }))}
                emptyMessage={t("discovery.metrics_empty")}
                onEdit={(item) => {
                  setEditingMetricId(item.id);
                  setViewingMetricId(item.id);
                  loadMetricFormFromItem(item);
                }}
                onDelete={(item) => void deleteMetric(item)}
                onView={(item) => {
                  if (editingMetricId === item.id) return;
                  const nextViewingId = viewingMetricId === item.id ? null : item.id;
                  const nextIndex = metricItems.findIndex((metric) => metric.id === item.id);
                  if (nextIndex >= 0) setMetricNavIndex(nextIndex);
                  setViewingMetricId(nextViewingId);
                  setEditingMetricId(null);
                  setShowMetricForm(!!nextViewingId);
                  if (nextViewingId) {
                    loadMetricFormFromItem(item);
                  } else {
                    setMetricForm(EMPTY_METRIC_FORM);
                  }
                }}
                activeItemId={metricActiveId}
                activeLabel={
                  editingMetricId
                    ? t("discovery.metric_active_item_label", { defaultValue: "ACTIVE METRIC" })
                    : t("discovery.metric_viewing_item_label", { defaultValue: "VIEWING METRIC" })
                }
                paginationLabel={metricPaginationLabel}
                showOnlyActiveItem={false}
                hideStatusBadge
              />

              {(showMetricForm || editingMetricId || viewingMetricId) && (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 12 }}>
                    <TextAreaField
                      label={t("discovery.metric_field_metric")}
                      info={t("discovery.metric_help_metric", {
                        defaultValue:
                          "What exactly will be measured to verify whether the opportunity generated value.",
                      })}
                      value={metricForm.metric}
                      onChange={(value) =>
                        setMetricForm((current) => ({ ...current, metric: value }))
                      }
                      minHeight={44}
                    />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      <Fld
                        lbl={t("discovery.metric_field_type")}
                        info={t("discovery.metric_help_type", {
                          defaultValue: "Classify the metric according to the kind of outcome being tracked.",
                        })}
                      >
                        <select
                          className="mod-select"
                          value={metricForm.metric_type}
                          onChange={(e) =>
                            setMetricForm((current) => ({
                              ...current,
                              metric_type: e.target.value,
                            }))
                          }
                        >
                          <option value="adoption">{t("discovery.metric_type_adoption", { defaultValue: "ADOÇÃO" })}</option>
                          <option value="efficiency">{t("discovery.metric_type_efficiency", { defaultValue: "EFICIÊNCIA" })}</option>
                          <option value="quality">{t("discovery.metric_type_quality", { defaultValue: "QUALIDADE" })}</option>
                          <option value="satisfaction">{t("discovery.metric_type_satisfaction", { defaultValue: "SATISFAÇÃO" })}</option>
                          <option value="business_result">{t("discovery.metric_type_business_result", { defaultValue: "RESULTADO DE NEGÓCIO" })}</option>
                          <option value="data_reliability">{t("discovery.metric_type_data_reliability", { defaultValue: "CONFIABILIDADE DOS DADOS" })}</option>
                        </select>
                      </Fld>
                      <Fld
                        lbl={t("discovery.metric_field_status")}
                        info={t("discovery.metric_help_status", {
                          defaultValue: "Indicates the current lifecycle state of the metric.",
                        })}
                      >
                        <select
                          className="mod-select"
                          value={metricForm.status}
                          onChange={(e) =>
                            setMetricForm((current) => ({ ...current, status: e.target.value }))
                          }
                        >
                          <option value="draft">{t("discovery.metric_status_draft", { defaultValue: "RASCUNHO" })}</option>
                          <option value="active">{t("discovery.metric_status_active", { defaultValue: "ATIVA" })}</option>
                          <option value="achieved">{t("discovery.metric_status_achieved", { defaultValue: "ATINGIDA" })}</option>
                          <option value="deprecated">{t("discovery.metric_status_deprecated", { defaultValue: "DESCONTINUADA" })}</option>
                        </select>
                      </Fld>
                    </div>
                    <TextAreaField
                      label={t("discovery.metric_field_baseline")}
                      info={t("discovery.metric_help_baseline", {
                        defaultValue:
                          "Current starting value of the metric before the initiative delivers results.",
                      })}
                      value={metricForm.baseline}
                      onChange={(value) =>
                        setMetricForm((current) => ({ ...current, baseline: value }))
                      }
                      minHeight={44}
                    />
                    <TextAreaField
                      label={t("discovery.metric_field_target")}
                      info={t("discovery.metric_help_target", {
                        defaultValue: "Expected value to be achieved after implementation or validation.",
                      })}
                      value={metricForm.target}
                      onChange={(value) =>
                        setMetricForm((current) => ({ ...current, target: value }))
                      }
                      minHeight={44}
                    />
                    <TextAreaField
                      label={t("discovery.metric_field_source")}
                      info={t("discovery.metric_help_source", {
                        defaultValue: "System, report or dataset from which the metric will be obtained.",
                      })}
                      value={metricForm.data_source}
                      onChange={(value) =>
                        setMetricForm((current) => ({ ...current, data_source: value }))
                      }
                      minHeight={44}
                    />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      <Fld
                        lbl={t("discovery.metric_field_frequency")}
                        info={t("discovery.metric_help_frequency", {
                          defaultValue: "How often the metric should be collected or reviewed.",
                        })}
                      >
                        <select
                          className="mod-select"
                          value={metricForm.measurement_frequency}
                          onChange={(e) =>
                            setMetricForm((current) => ({
                              ...current,
                              measurement_frequency: e.target.value,
                            }))
                          }
                        >
                          <option value="">{t("discovery.metric_frequency_none", { defaultValue: "—" })}</option>
                          <option value="daily">{t("discovery.metric_frequency_daily", { defaultValue: "DIÁRIA" })}</option>
                          <option value="weekly">{t("discovery.metric_frequency_weekly", { defaultValue: "SEMANAL" })}</option>
                          <option value="biweekly">{t("discovery.metric_frequency_biweekly", { defaultValue: "QUINZENAL" })}</option>
                          <option value="monthly">{t("discovery.metric_frequency_monthly", { defaultValue: "MENSAL" })}</option>
                          <option value="quarterly">{t("discovery.metric_frequency_quarterly", { defaultValue: "TRIMESTRAL" })}</option>
                          <option value="semiannual">{t("discovery.metric_frequency_semiannual", { defaultValue: "SEMESTRAL" })}</option>
                          <option value="annual">{t("discovery.metric_frequency_annual", { defaultValue: "ANUAL" })}</option>
                          <option value="on_demand">{t("discovery.metric_frequency_on_demand", { defaultValue: "SOB DEMANDA" })}</option>
                        </select>
                      </Fld>
                      <Fld
                        lbl={t("discovery.metric_field_responsible")}
                        info={t("discovery.metric_help_responsible", {
                          defaultValue: "Stakeholder accountable for monitoring and updating this metric.",
                        })}
                      >
                        <select
                          className="mod-select"
                          value={metricForm.responsible}
                          onChange={(e) =>
                            setMetricForm((current) => ({
                              ...current,
                              responsible: e.target.value,
                            }))
                          }
                        >
                          <option value="">{t("discovery.metric_responsible_none", { defaultValue: "—" })}</option>
                        </select>
                      </Fld>
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
                    <button
                      className="btn-save"
                      onClick={() =>
                        void (viewingMetricId && !editingMetricId
                          ? saveMetric()
                          : editingMetricId
                            ? saveMetric()
                            : createMetric())
                      }
                      disabled={viewingMetricId && !editingMetricId ? !metricDirty : false}
                    >
                      {viewingMetricId && !editingMetricId
                        ? t("discovery.btn_save")
                        : editingMetricId
                          ? t("discovery.metric_btn_update", { defaultValue: "ATUALIZAR MÉTRICA" })
                          : t("discovery.metric_btn_add", { defaultValue: "ADICIONAR MÉTRICA" })}
                    </button>
                  </div>
                </>
              )}
            </div>
            <div
              style={{
                fontSize: 11,
                color: "#7899b0",
                borderTop: "1px solid rgba(0,212,255,0.08)",
                paddingTop: 10,
              }}
            >
              {t("discovery.discovery_readiness_progress", {
                defaultValue: "Prontidão de discovery: {{count}}/4 blocos iniciados.",
                count: completedDiscoverBlocks,
              })}
            </div>
          </StageSection>
        )}
      </div>
    </div>
  );
}
