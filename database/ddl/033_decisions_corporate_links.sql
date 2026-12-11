-- Product Lab
-- 033_decisions_corporate_links.sql
-- Evolução do módulo Decisions para modelo corporativo com vínculos genéricos.
-- Observação: a tabela decisions está vazia, então não há necessidade de migração de dados.

BEGIN;

-- ---------------------------------------------------------------------------
-- 1) Renomear colunas legadas para deixar explícito que são temporárias
-- ---------------------------------------------------------------------------
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'decisions' AND column_name = 'opportunity_id'
    ) THEN
        EXECUTE 'ALTER TABLE decisions RENAME COLUMN opportunity_id TO legacy_opportunity_id';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'decisions' AND column_name = 'business_case_id'
    ) THEN
        EXECUTE 'ALTER TABLE decisions RENAME COLUMN business_case_id TO legacy_business_case_id';
    END IF;
END $$;

-- ---------------------------------------------------------------------------
-- 2) Expandir status e adicionar atributos corporativos
-- ---------------------------------------------------------------------------
ALTER TABLE decisions
    ADD COLUMN decision_type VARCHAR(50) NOT NULL DEFAULT 'product',
    ADD COLUMN priority VARCHAR(30) NOT NULL DEFAULT 'medium',
    ADD COLUMN impact_level VARCHAR(30) NOT NULL DEFAULT 'medium',
    ADD COLUMN urgency VARCHAR(30) NOT NULL DEFAULT 'medium',
    ADD COLUMN alternatives_considered TEXT,
    ADD COLUMN rationale TEXT,
    ADD COLUMN assumptions TEXT,
    ADD COLUMN constraints TEXT,
    ADD COLUMN evidence_summary TEXT,
    ADD COLUMN owner VARCHAR(200),
    ADD COLUMN approver VARCHAR(200),
    ADD COLUMN decision_forum VARCHAR(200),
    ADD COLUMN effective_date TIMESTAMP,
    ADD COLUMN review_date TIMESTAMP,
    ADD COLUMN expiration_date TIMESTAMP;

ALTER TABLE decisions
    ALTER COLUMN status DROP DEFAULT;

ALTER TABLE decisions
    ALTER COLUMN status TYPE VARCHAR(40)
    USING CASE
        WHEN status::text = 'accepted' THEN 'approved'
        ELSE COALESCE(status::text, 'draft')
    END;

ALTER TABLE decisions
    ALTER COLUMN status SET DEFAULT 'draft';

-- ---------------------------------------------------------------------------
-- 3) Índices adicionais na tabela decisions
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_decisions_status ON decisions(status);
CREATE INDEX IF NOT EXISTS idx_decisions_decision_type ON decisions(decision_type);
CREATE INDEX IF NOT EXISTS idx_decisions_owner ON decisions(owner);
CREATE INDEX IF NOT EXISTS idx_decisions_review_date ON decisions(review_date);
CREATE INDEX IF NOT EXISTS idx_decisions_legacy_opportunity_id ON decisions(legacy_opportunity_id);
CREATE INDEX IF NOT EXISTS idx_decisions_legacy_business_case_id ON decisions(legacy_business_case_id);

-- ---------------------------------------------------------------------------
-- 4) Tabela de vínculos genéricos
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS decision_links (
    id VARCHAR(36) PRIMARY KEY,
    decision_id VARCHAR(36) NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
    entity_type VARCHAR(60) NOT NULL,
    entity_id VARCHAR(120) NOT NULL,
    relationship_type VARCHAR(80) NOT NULL DEFAULT 'related_to',
    label VARCHAR(200),
    metadata JSONB,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_decision_links_decision_id ON decision_links(decision_id);
CREATE INDEX IF NOT EXISTS idx_decision_links_entity_type_id ON decision_links(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_decision_links_relationship_type ON decision_links(relationship_type);

-- ---------------------------------------------------------------------------
-- 5) Tabela de reviews / governança
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS decision_reviews (
    id VARCHAR(36) PRIMARY KEY,
    decision_id VARCHAR(36) NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
    review_type VARCHAR(80) NOT NULL DEFAULT 'governance_review',
    reviewer VARCHAR(200),
    status VARCHAR(80) NOT NULL DEFAULT 'pending',
    notes TEXT,
    due_date TIMESTAMP,
    reviewed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_decision_reviews_decision_id ON decision_reviews(decision_id);
CREATE INDEX IF NOT EXISTS idx_decision_reviews_status ON decision_reviews(status);
CREATE INDEX IF NOT EXISTS idx_decision_reviews_due_date ON decision_reviews(due_date);

-- ---------------------------------------------------------------------------
-- 6) Tabela de versionamento
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS decision_versions (
    id VARCHAR(36) PRIMARY KEY,
    decision_id VARCHAR(36) NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
    version_number VARCHAR(40) NOT NULL,
    snapshot JSONB NOT NULL,
    change_summary TEXT,
    created_by VARCHAR(200),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_decision_versions_decision_id ON decision_versions(decision_id);
CREATE INDEX IF NOT EXISTS idx_decision_versions_created_at ON decision_versions(created_at);

COMMIT;
