-- Opportunity Journey adjustments
-- 1) Rename public.opportunities.responsible_stakeholder_id -> responsible_po_id
-- 2) Expand allowed values for public.opportunities.source_type to include
--    the same options available in "opportunity origin" from Opportunity Details

BEGIN;

ALTER TABLE public.opportunities
    RENAME COLUMN responsible_stakeholder_id TO responsible_po_id;

ALTER INDEX IF EXISTS public.idx_opportunities_responsible
    RENAME TO idx_opportunities_responsible_po;

ALTER TABLE public.opportunities
    DROP CONSTRAINT IF EXISTS chk_opportunities_source_type;

ALTER TABLE public.opportunities
    ADD CONSTRAINT chk_opportunities_source_type
    CHECK (
        source_type IN (
            'intake',
            'stakeholder_request',
            'customer_feedback',
            'data_analysis',
            'market_research',
            'consultant_discovery',
            'external_demand_system',
            'workshop',
            'regulatory_requirement',
            'internal_analysis',
            'support_tickets',
            'competitive_analysis',
            'team_suggestion',
            'regulatory_compliance',
            'user_interview',
            'nps_survey',
            'other'
        )
    );

COMMIT;

-- Optional backfill examples, only if you want to normalize old data:
-- UPDATE public.opportunities
-- SET source_type = origin
-- WHERE origin IN (
--     'intake',
--     'customer_feedback',
--     'internal_analysis',
--     'market_research',
--     'stakeholder_request',
--     'support_tickets',
--     'competitive_analysis',
--     'data_analysis',
--     'team_suggestion',
--     'regulatory_compliance',
--     'user_interview',
--     'nps_survey',
--     'other'
-- )
--   AND (source_type IS NULL OR source_type = 'other');
