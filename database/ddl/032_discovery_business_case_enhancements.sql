-- 032_discovery_business_case_enhancements.sql
-- Adds structured enhancement fields to discovery_business_cases
-- to support stronger executive evaluation and decision-making.

ALTER TABLE discovery_business_cases
    ADD COLUMN IF NOT EXISTS success_metrics TEXT NULL,
    ADD COLUMN IF NOT EXISTS baseline TEXT NULL,
    ADD COLUMN IF NOT EXISTS target_outcome TEXT NULL,
    ADD COLUMN IF NOT EXISTS alternatives_considered TEXT NULL,
    ADD COLUMN IF NOT EXISTS recommended_option TEXT NULL,
    ADD COLUMN IF NOT EXISTS why_this_option TEXT NULL,
    ADD COLUMN IF NOT EXISTS consequence_of_inaction TEXT NULL,
    ADD COLUMN IF NOT EXISTS cost_of_delay TEXT NULL,
    ADD COLUMN IF NOT EXISTS key_stakeholders TEXT NULL,
    ADD COLUMN IF NOT EXISTS critical_dependencies TEXT NULL,
    ADD COLUMN IF NOT EXISTS dependency_readiness TEXT NULL,
    ADD COLUMN IF NOT EXISTS risk_mitigation_plan TEXT NULL,
    ADD COLUMN IF NOT EXISTS contingency_plan TEXT NULL,
    ADD COLUMN IF NOT EXISTS implementation_horizon VARCHAR(120) NULL,
    ADD COLUMN IF NOT EXISTS time_to_value VARCHAR(120) NULL,
    ADD COLUMN IF NOT EXISTS decision_rationale TEXT NULL,
    ADD COLUMN IF NOT EXISTS evidence_strength VARCHAR(60) NULL,
    ADD COLUMN IF NOT EXISTS confidence_level VARCHAR(60) NULL,
    ADD COLUMN IF NOT EXISTS owner_name VARCHAR(200) NULL,
    ADD COLUMN IF NOT EXISTS sponsor_name VARCHAR(200) NULL;

COMMENT ON COLUMN discovery_business_cases.success_metrics IS
    'Success metrics / KPIs used to evaluate the expected outcome of the opportunity.';

COMMENT ON COLUMN discovery_business_cases.baseline IS
    'Current baseline used as reference before implementation.';

COMMENT ON COLUMN discovery_business_cases.target_outcome IS
    'Target outcome expected after implementation.';

COMMENT ON COLUMN discovery_business_cases.alternatives_considered IS
    'Alternative options considered during evaluation.';

COMMENT ON COLUMN discovery_business_cases.recommended_option IS
    'Recommended option among the evaluated alternatives.';

COMMENT ON COLUMN discovery_business_cases.why_this_option IS
    'Explanation of why the recommended option was selected.';

COMMENT ON COLUMN discovery_business_cases.consequence_of_inaction IS
    'Expected consequence of not acting on the opportunity.';

COMMENT ON COLUMN discovery_business_cases.cost_of_delay IS
    'Estimated cost of delay if implementation is postponed.';

COMMENT ON COLUMN discovery_business_cases.key_stakeholders IS
    'Key stakeholders impacted by or involved in the opportunity.';

COMMENT ON COLUMN discovery_business_cases.critical_dependencies IS
    'Critical dependencies that may affect feasibility or delivery.';

COMMENT ON COLUMN discovery_business_cases.dependency_readiness IS
    'Readiness level of critical dependencies.';

COMMENT ON COLUMN discovery_business_cases.risk_mitigation_plan IS
    'Mitigation plan for identified risks.';

COMMENT ON COLUMN discovery_business_cases.contingency_plan IS
    'Contingency actions if major risks materialize.';

COMMENT ON COLUMN discovery_business_cases.implementation_horizon IS
    'Expected implementation horizon for the opportunity.';

COMMENT ON COLUMN discovery_business_cases.time_to_value IS
    'Estimated time until value realization.';

COMMENT ON COLUMN discovery_business_cases.decision_rationale IS
    'Executive rationale supporting the final recommendation or decision.';

COMMENT ON COLUMN discovery_business_cases.evidence_strength IS
    'Strength of supporting evidence behind the business case.';

COMMENT ON COLUMN discovery_business_cases.confidence_level IS
    'Confidence level in the business case assumptions and expected outcomes.';

COMMENT ON COLUMN discovery_business_cases.owner_name IS
    'Person accountable for the business case.';

COMMENT ON COLUMN discovery_business_cases.sponsor_name IS
    'Executive sponsor associated with the business case.';
