-- 034_promotion_gate_initiative_conversion.sql
-- Promotion Gate governance fields + lean charter extensions for opportunity -> initiative conversion.

ALTER TABLE opportunities
    ADD COLUMN IF NOT EXISTS promotion_gate_status VARCHAR(30) NOT NULL DEFAULT 'not_started',
    ADD COLUMN IF NOT EXISTS promotion_decision_status VARCHAR(30) NOT NULL DEFAULT 'pending',
    ADD COLUMN IF NOT EXISTS promotion_ready_at TIMESTAMP NULL,
    ADD COLUMN IF NOT EXISTS promotion_decided_at TIMESTAMP NULL,
    ADD COLUMN IF NOT EXISTS promotion_decided_by VARCHAR(200) NULL,
    ADD COLUMN IF NOT EXISTS promotion_notes TEXT NULL,
    ADD COLUMN IF NOT EXISTS promotion_blockers TEXT NULL,
    ADD COLUMN IF NOT EXISTS approved_decision_id VARCHAR(36) NULL,
    ADD COLUMN IF NOT EXISTS initiative_roadmap_item_id VARCHAR(36) NULL;

CREATE INDEX IF NOT EXISTS idx_opportunities_promotion_gate_status
    ON opportunities(promotion_gate_status);

CREATE INDEX IF NOT EXISTS idx_opportunities_promotion_decision_status
    ON opportunities(promotion_decision_status);

CREATE INDEX IF NOT EXISTS idx_opportunities_approved_decision_id
    ON opportunities(approved_decision_id);

CREATE INDEX IF NOT EXISTS idx_opportunities_initiative_roadmap_item_id
    ON opportunities(initiative_roadmap_item_id);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE constraint_name = 'fk_opportunities_approved_decision'
          AND table_name = 'opportunities'
    ) THEN
        ALTER TABLE opportunities
            ADD CONSTRAINT fk_opportunities_approved_decision
            FOREIGN KEY (approved_decision_id) REFERENCES decisions(id) ON DELETE SET NULL;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE constraint_name = 'fk_opportunities_initiative_roadmap_item'
          AND table_name = 'opportunities'
    ) THEN
        ALTER TABLE opportunities
            ADD CONSTRAINT fk_opportunities_initiative_roadmap_item
            FOREIGN KEY (initiative_roadmap_item_id) REFERENCES roadmap_items(id) ON DELETE SET NULL;
    END IF;
END $$;

ALTER TABLE project_charters
    ADD COLUMN IF NOT EXISTS problem_statement TEXT NULL,
    ADD COLUMN IF NOT EXISTS expected_outcomes TEXT NULL,
    ADD COLUMN IF NOT EXISTS impacted_stakeholders TEXT NULL,
    ADD COLUMN IF NOT EXISTS key_dependencies TEXT NULL,
    ADD COLUMN IF NOT EXISTS key_restrictions TEXT NULL,
    ADD COLUMN IF NOT EXISTS out_of_scope TEXT NULL,
    ADD COLUMN IF NOT EXISTS success_measures TEXT NULL,
    ADD COLUMN IF NOT EXISTS execution_approach TEXT NULL,
    ADD COLUMN IF NOT EXISTS charter_completion_status VARCHAR(30) NOT NULL DEFAULT 'draft';

CREATE INDEX IF NOT EXISTS idx_project_charters_completion_status
    ON project_charters(charter_completion_status);

UPDATE project_charters
SET charter_completion_status = CASE
    WHEN COALESCE(TRIM(project_name), '') <> ''
     AND COALESCE(TRIM(business_objective), '') <> ''
     AND COALESCE(TRIM(scope_in), '') <> ''
     AND COALESCE(TRIM(success_criteria), '') <> ''
    THEN 'completed'
    ELSE 'draft'
END
WHERE COALESCE(charter_completion_status, '') = '';

UPDATE project_charters
SET problem_statement = COALESCE(problem_statement, ''),
    expected_outcomes = COALESCE(expected_outcomes, ''),
    impacted_stakeholders = COALESCE(impacted_stakeholders, ''),
    key_dependencies = COALESCE(key_dependencies, ''),
    key_restrictions = COALESCE(key_restrictions, ''),
    out_of_scope = COALESCE(out_of_scope, ''),
    success_measures = COALESCE(success_measures, ''),
    execution_approach = COALESCE(execution_approach, '')
WHERE problem_statement IS NULL
   OR expected_outcomes IS NULL
   OR impacted_stakeholders IS NULL
   OR key_dependencies IS NULL
   OR key_restrictions IS NULL
   OR out_of_scope IS NULL
   OR success_measures IS NULL
   OR execution_approach IS NULL;

ALTER TABLE decisions
    ADD COLUMN IF NOT EXISTS decision_outcome VARCHAR(50) NOT NULL DEFAULT 'general';

CREATE INDEX IF NOT EXISTS idx_decisions_decision_outcome
    ON decisions(decision_outcome);
