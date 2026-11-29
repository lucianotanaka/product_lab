ALTER TABLE public.intakes
    ADD COLUMN IF NOT EXISTS ado_created_date timestamp NULL;

CREATE INDEX IF NOT EXISTS idx_intakes_ado_created_date
    ON public.intakes USING btree (ado_created_date);
