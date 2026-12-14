-- 037_stakeholders_global_heatmap.sql
-- Objetivo:
-- 1) mover atributos globais de heatmap de stakeholder_products para stakeholders
-- 2) eliminar dependência funcional de stakeholders por product_id
-- 3) preservar a tabela stakeholder_products apenas como legado temporário
--
-- Estratégia:
-- - adiciona colunas globais em stakeholders se necessário
-- - consolida dados da stakeholder_products em stakeholders
-- - escolhe por stakeholder o vínculo mais recente/ativo como fonte principal
-- - remove coluna legada product_id de stakeholders, se existir
--
-- Observação:
-- Esta migração NÃO faz DROP TABLE stakeholder_products para permitir rollback operacional
-- e validação pós-migração. A aplicação passará a ignorar essa tabela.

BEGIN;

ALTER TABLE stakeholders ADD COLUMN IF NOT EXISTS role VARCHAR(255);
ALTER TABLE stakeholders ADD COLUMN IF NOT EXISTS influence SMALLINT NOT NULL DEFAULT 3;
ALTER TABLE stakeholders ADD COLUMN IF NOT EXISTS interest SMALLINT NOT NULL DEFAULT 3;
ALTER TABLE stakeholders ADD COLUMN IF NOT EXISTS power_level SMALLINT;
ALTER TABLE stakeholders ADD COLUMN IF NOT EXISTS alignment_level SMALLINT;
ALTER TABLE stakeholders ADD COLUMN IF NOT EXISTS risk_level SMALLINT;
ALTER TABLE stakeholders ADD COLUMN IF NOT EXISTS sentiment VARCHAR(50);
ALTER TABLE stakeholders ADD COLUMN IF NOT EXISTS expectation TEXT;
ALTER TABLE stakeholders ADD COLUMN IF NOT EXISTS concern TEXT;
ALTER TABLE stakeholders ADD COLUMN IF NOT EXISTS strategy TEXT;

WITH ranked_product_links AS (
    SELECT
        sp.*,
        ROW_NUMBER() OVER (
            PARTITION BY sp.stakeholder_id
            ORDER BY
                COALESCE(sp.is_active, TRUE) DESC,
                sp.updated_at DESC NULLS LAST,
                sp.created_at DESC NULLS LAST,
                sp.id DESC
        ) AS rn
    FROM stakeholder_products sp
),
chosen_product_link AS (
    SELECT *
    FROM ranked_product_links
    WHERE rn = 1
)
UPDATE stakeholders s
SET
    role = COALESCE(NULLIF(TRIM(cpl.role), ''), s.role),
    influence = COALESCE(cpl.influence, s.influence, 3),
    interest = COALESCE(cpl.interest, s.interest, 3),
    power_level = COALESCE(cpl.power_level, s.power_level),
    alignment_level = COALESCE(cpl.alignment_level, s.alignment_level),
    risk_level = COALESCE(cpl.risk_level, s.risk_level),
    sentiment = COALESCE(NULLIF(TRIM(cpl.sentiment), ''), s.sentiment),
    expectation = COALESCE(NULLIF(TRIM(cpl.expectation), ''), s.expectation),
    concern = COALESCE(NULLIF(TRIM(cpl.concern), ''), s.concern),
    strategy = COALESCE(NULLIF(TRIM(cpl.strategy), ''), s.strategy),
    updated_at = NOW()
FROM chosen_product_link cpl
WHERE cpl.stakeholder_id = s.stakeholder_id;

ALTER TABLE stakeholders DROP COLUMN IF EXISTS product_id;

COMMIT;

-- Consultas sugeridas de validação pós-migração:
-- SELECT stakeholder_id, full_name, role, influence, interest, power_level, alignment_level, risk_level, sentiment
-- FROM stakeholders
-- ORDER BY stakeholder_id;
--
-- SELECT stakeholder_id, COUNT(*) AS legacy_links
-- FROM stakeholder_products
-- GROUP BY stakeholder_id
-- ORDER BY legacy_links DESC, stakeholder_id;
