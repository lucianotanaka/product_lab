-- 027_opportunities_consolidation.sql
-- Consolidates discovery_opportunities + opportunity_sources into a single table: opportunities
-- Scope of this script:
--   1. Create opportunities
--   2. Migrate merged data from discovery_opportunities + primary opportunity_sources
--   3. Create indexes and constraints for the new table
--
-- Notes:
--   - This script does NOT drop legacy tables.
--   - This script does NOT yet recreate downstream foreign keys in dependent tables.
--   - Source merge rule:
--       * prefer opportunity_sources.is_primary = true
--       * fallback to the oldest source row by created_at
--   - origin is intentionally NOT carried forward; source_type becomes the canonical origin field.

BEGIN;

CREATE TABLE IF NOT EXISTS opportunities (
    id                          VARCHAR(36) PRIMARY KEY,
    product_id                  INTEGER NOT NULL,
    title                       VARCHAR(300) NOT NULL,
    description                 TEXT NULL,
    impacted_area_id            INTEGER NULL,
    responsible_stakeholder_id  INTEGER NULL,
    identified_at               DATE NULL,
    status                      VARCHAR(50) NOT NULL DEFAULT 'identified',
    journey_stage               VARCHAR(30) NOT NULL DEFAULT 'intake',
    lifecycle_status            VARCHAR(30) NOT NULL DEFAULT 'active',
    priority                    INTEGER NOT NULL DEFAULT 3,

    source_type                 VARCHAR(60) NOT NULL DEFAULT 'other',
    source_system               VARCHAR(200) NULL,
    external_reference          VARCHAR(200) NULL,
    external_url                VARCHAR(500) NULL,
    requester_reference         VARCHAR(200) NULL,
    requester_name              VARCHAR(200) NULL,
    sponsor_reference           VARCHAR(200) NULL,
    sponsor_name                VARCHAR(200) NULL,
    received_at                 TIMESTAMP NULL,
    original_context            TEXT NULL,

    created_at                  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_opportunities_priority
        CHECK (priority BETWEEN 1 AND 5),

    CONSTRAINT chk_opportunities_status
        CHECK (status IN (
            'identified',
            'under_investigation',
            'validated',
            'paused',
            'discarded',
            'forwarded_to_roadmap'
        )),

    CONSTRAINT chk_opportunities_journey_stage
        CHECK (journey_stage IN (
            'intake',
            'triage',
            'discover',
            'evaluate',
            'decide'
        )),

    CONSTRAINT chk_opportunities_lifecycle_status
        CHECK (lifecycle_status IN (
            'active',
            'on_hold',
            'closed'
        )),

    CONSTRAINT chk_opportunities_source_type
        CHECK (source_type IN (
            'stakeholder_request',
            'customer_feedback',
            'data_analysis',
            'market_research',
            'consultant_discovery',
            'external_demand_system',
            'workshop',
            'regulatory_requirement',
            'internal_analysis',
            'other'
        ))
);

WITH ranked_sources AS (
    SELECT
        s.*,
        ROW_NUMBER() OVER (
            PARTITION BY s.opportunity_id
            ORDER BY
                CASE WHEN COALESCE(s.is_primary, FALSE) THEN 0 ELSE 1 END,
                s.created_at ASC NULLS LAST,
                s.id ASC
        ) AS rn
    FROM opportunity_sources s
),
selected_sources AS (
    SELECT
        rs.opportunity_id,
        rs.source_type::text AS source_type,
        rs.source_system,
        rs.external_reference,
        rs.external_url,
        rs.requester_reference,
        rs.requester_name,
        rs.sponsor_reference,
        rs.sponsor_name,
        rs.received_at,
        rs.original_context
    FROM ranked_sources rs
    WHERE rs.rn = 1
)
INSERT INTO opportunities (
    id,
    product_id,
    title,
    description,
    impacted_area_id,
    responsible_stakeholder_id,
    identified_at,
    status,
    journey_stage,
    lifecycle_status,
    priority,
    source_type,
    source_system,
    external_reference,
    external_url,
    requester_reference,
    requester_name,
    sponsor_reference,
    sponsor_name,
    received_at,
    original_context,
    created_at,
    updated_at
)
SELECT
    o.id,
    o.product_id,
    o.title,
    o.description,
    o.impacted_area_id,
    o.responsible_stakeholder_id,
    o.identified_at,
    o.status,
    o.journey_stage,
    o.lifecycle_status,
    COALESCE(o.priority, 3),
    COALESCE(
        ss.source_type,
        CASE o.origin
            WHEN 'stakeholder_request' THEN 'stakeholder_request'
            WHEN 'customer_feedback' THEN 'customer_feedback'
            WHEN 'data_analysis' THEN 'data_analysis'
            WHEN 'market_research' THEN 'market_research'
            WHEN 'consultant_discovery' THEN 'consultant_discovery'
            WHEN 'external_demand_system' THEN 'external_demand_system'
            WHEN 'workshop' THEN 'workshop'
            WHEN 'regulatory_requirement' THEN 'regulatory_requirement'
            WHEN 'regulatory_compliance' THEN 'regulatory_requirement'
            WHEN 'internal_analysis' THEN 'internal_analysis'
            ELSE 'other'
        END
    )::text AS source_type,
    ss.source_system,
    ss.external_reference,
    ss.external_url,
    ss.requester_reference,
    ss.requester_name,
    ss.sponsor_reference,
    ss.sponsor_name,
    ss.received_at,
    COALESCE(ss.original_context, o.description) AS original_context,
    o.created_at,
    o.updated_at
FROM discovery_opportunities o
LEFT JOIN selected_sources ss
    ON ss.opportunity_id = o.id
ON CONFLICT (id) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_opportunities_product_id
    ON opportunities(product_id);

CREATE INDEX IF NOT EXISTS idx_opportunities_status
    ON opportunities(status);

CREATE INDEX IF NOT EXISTS idx_opportunities_journey_stage
    ON opportunities(journey_stage);

CREATE INDEX IF NOT EXISTS idx_opportunities_lifecycle_status
    ON opportunities(lifecycle_status);

CREATE INDEX IF NOT EXISTS idx_opportunities_source_type
    ON opportunities(source_type);

CREATE INDEX IF NOT EXISTS idx_opportunities_external_reference
    ON opportunities(external_reference);

CREATE INDEX IF NOT EXISTS idx_opportunities_identified_at
    ON opportunities(identified_at);

CREATE INDEX IF NOT EXISTS idx_opportunities_requester_name
    ON opportunities(requester_name);

COMMIT;
