ALTER TABLE public.intakes
    ADD COLUMN IF NOT EXISTS responsible_member_id integer NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE table_schema = 'public'
          AND table_name = 'intakes'
          AND constraint_name = 'fk_intakes_responsible_member'
    ) THEN
        ALTER TABLE public.intakes
            ADD CONSTRAINT fk_intakes_responsible_member
            FOREIGN KEY (responsible_member_id) REFERENCES public.team_members(member_id) ON DELETE SET NULL;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_intakes_responsible_member
    ON public.intakes USING btree (responsible_member_id);
