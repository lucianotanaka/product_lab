ALTER TABLE public.intakes
    ADD COLUMN IF NOT EXISTS roadmap_item_id varchar(36) NULL,
    ADD COLUMN IF NOT EXISTS processing_stage varchar(30) NOT NULL DEFAULT 'triage',
    ADD COLUMN IF NOT EXISTS decision_status varchar(40) NOT NULL DEFAULT 'pending_triage',
    ADD COLUMN IF NOT EXISTS triage_notes text NULL,
    ADD COLUMN IF NOT EXISTS dismissed_reason varchar(100) NULL,
    ADD COLUMN IF NOT EXISTS last_state_synced_at timestamp NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE table_schema = 'public'
          AND table_name = 'intakes'
          AND constraint_name = 'fk_intakes_roadmap_item'
    ) THEN
        ALTER TABLE public.intakes
            ADD CONSTRAINT fk_intakes_roadmap_item
            FOREIGN KEY (roadmap_item_id) REFERENCES public.roadmap_items(id) ON DELETE SET NULL;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_intakes_roadmap_item_id
    ON public.intakes USING btree (roadmap_item_id);

CREATE INDEX IF NOT EXISTS idx_intakes_processing_stage
    ON public.intakes USING btree (processing_stage);

CREATE INDEX IF NOT EXISTS idx_intakes_decision_status
    ON public.intakes USING btree (decision_status);
