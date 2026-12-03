-- ============================================================
-- 028: Opportunity Journey Phase Skips
-- Permite que o usuário indique que uma fase do journey
-- não é necessária para uma determinada oportunidade.
-- Fases suportadas: discover | evaluate | decide | promotion_gate
-- ============================================================

CREATE TABLE IF NOT EXISTS opportunity_phase_skips (
    id              VARCHAR(36)  PRIMARY KEY DEFAULT gen_random_uuid()::varchar,
    opportunity_id  VARCHAR(36)  NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    phase           VARCHAR(30)  NOT NULL
                    CHECK (phase IN ('discover', 'evaluate', 'decide', 'promotion_gate')),
    skipped_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
    skipped_by      VARCHAR(200),
    reason          TEXT,
    reverted_at     TIMESTAMP,
    reverted_by     VARCHAR(200),
    UNIQUE (opportunity_id, phase)
);

CREATE INDEX IF NOT EXISTS idx_phase_skips_opp ON opportunity_phase_skips(opportunity_id);

COMMENT ON TABLE opportunity_phase_skips IS
  'Registra fases do Opportunity Journey dispensadas intencionalmente pelo PM.';

COMMENT ON COLUMN opportunity_phase_skips.phase IS
  'Fase dispensada: discover | evaluate | decide | promotion_gate';

COMMENT ON COLUMN opportunity_phase_skips.reverted_at IS
  'Preenchido quando o pulo é desfeito (fase volta a ser necessária).';
