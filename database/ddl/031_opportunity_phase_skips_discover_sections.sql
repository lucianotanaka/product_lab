-- Migration 031: allow Opportunity Journey phase skips for Discover subsections
-- Purpose:
--   Explicitly support "not required" for internal Discover blocks:
--   understand | learn | explore | experiment | validate
--
-- Notes:
--   The current table already stores phase as VARCHAR(30), so in most
--   environments no structural change is required.
--   This script is intentionally idempotent and safe to run.
--
-- If in the future a CHECK constraint or enum is added for phase values,
-- update that constraint/enum to include:
--   discover, understand, learn, explore, experiment, validate,
--   evaluate, decide, promotion_gate

BEGIN;

-- Ensure table exists before proceeding
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = 'opportunity_phase_skips'
    ) THEN
        RAISE EXCEPTION 'Table public.opportunity_phase_skips does not exist.';
    END IF;
END $$;

-- Optional index to improve lookups by opportunity + phase
CREATE INDEX IF NOT EXISTS idx_opportunity_phase_skips_opp_phase_active
    ON public.opportunity_phase_skips (opportunity_id, phase)
    WHERE reverted_at IS NULL;

COMMENT ON TABLE public.opportunity_phase_skips IS
'Registra fases e blocos internos do Opportunity Journey dispensados intencionalmente. Fases suportadas: discover, understand, learn, explore, experiment, validate, evaluate, decide, promotion_gate.';

COMMIT;
