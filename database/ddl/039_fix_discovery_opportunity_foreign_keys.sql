-- Align discovery foreign keys to the unified opportunities table.
-- This fixes inserts/updates that currently fail because some legacy constraints
-- still point to discovery_opportunities instead of opportunities.

ALTER TABLE discovery_problem_statements
    DROP CONSTRAINT IF EXISTS fk_disco_ps_opportunity;

ALTER TABLE discovery_problem_statements
    ADD CONSTRAINT fk_disco_ps_opportunity
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE;

ALTER TABLE discovery_business_cases
    DROP CONSTRAINT IF EXISTS fk_discovery_business_cases_opportunity;

ALTER TABLE discovery_business_cases
    DROP CONSTRAINT IF EXISTS discovery_business_cases_opportunity_id_fkey;

ALTER TABLE discovery_business_cases
    ADD CONSTRAINT fk_discovery_business_cases_opportunity
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE;

ALTER TABLE project_charters
    DROP CONSTRAINT IF EXISTS fk_project_charters_opportunity;

ALTER TABLE project_charters
    DROP CONSTRAINT IF EXISTS project_charters_opportunity_id_fkey;

ALTER TABLE project_charters
    ADD CONSTRAINT fk_project_charters_opportunity
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE SET NULL;

ALTER TABLE discovery_jtbd
    DROP CONSTRAINT IF EXISTS fk_disco_jtbd_opportunity;

ALTER TABLE discovery_jtbd
    DROP CONSTRAINT IF EXISTS discovery_jtbd_opportunity_id_fkey;

ALTER TABLE discovery_jtbd
    ADD CONSTRAINT discovery_jtbd_opportunity_id_fkey
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE;

ALTER TABLE discovery_research
    DROP CONSTRAINT IF EXISTS discovery_research_opportunity_id_fkey;

ALTER TABLE discovery_research
    ADD CONSTRAINT discovery_research_opportunity_id_fkey
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE;

ALTER TABLE discovery_insights
    DROP CONSTRAINT IF EXISTS discovery_insights_opportunity_id_fkey;

ALTER TABLE discovery_insights
    ADD CONSTRAINT discovery_insights_opportunity_id_fkey
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE;

ALTER TABLE discovery_assumptions
    DROP CONSTRAINT IF EXISTS discovery_assumptions_opportunity_id_fkey;

ALTER TABLE discovery_assumptions
    ADD CONSTRAINT discovery_assumptions_opportunity_id_fkey
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE;

ALTER TABLE discovery_solution_ideas
    DROP CONSTRAINT IF EXISTS discovery_solution_ideas_opportunity_id_fkey;

ALTER TABLE discovery_solution_ideas
    ADD CONSTRAINT discovery_solution_ideas_opportunity_id_fkey
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE;

ALTER TABLE discovery_experiments
    DROP CONSTRAINT IF EXISTS discovery_experiments_opportunity_id_fkey;

ALTER TABLE discovery_experiments
    ADD CONSTRAINT discovery_experiments_opportunity_id_fkey
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE;

ALTER TABLE discovery_success_metrics
    DROP CONSTRAINT IF EXISTS discovery_success_metrics_opportunity_id_fkey;

ALTER TABLE discovery_success_metrics
    ADD CONSTRAINT discovery_success_metrics_opportunity_id_fkey
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE;
