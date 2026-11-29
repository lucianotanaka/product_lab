ALTER TABLE public.intakes
    ADD COLUMN IF NOT EXISTS transition_sync_status varchar(30) NOT NULL DEFAULT 'not_required',
    ADD COLUMN IF NOT EXISTS last_transition_from_state varchar(120) NULL,
    ADD COLUMN IF NOT EXISTS last_transition_to_state varchar(120) NULL,
    ADD COLUMN IF NOT EXISTS last_transition_actor varchar(200) NULL,
    ADD COLUMN IF NOT EXISTS last_transition_error text NULL;

CREATE INDEX IF NOT EXISTS idx_intakes_transition_sync_status
    ON public.intakes USING btree (transition_sync_status);

CREATE TABLE IF NOT EXISTS public.intake_state_transitions (
    id varchar(36) PRIMARY KEY,
    intake_id varchar(36) NOT NULL,
    integration_connection_id varchar(36) NULL,
    product_id integer NOT NULL,
    actor_user_id integer NULL,
    actor_name varchar(200) NULL,
    source varchar(40) NOT NULL DEFAULT 'product_lab',
    from_ado_state varchar(120) NULL,
    to_ado_state varchar(120) NOT NULL,
    from_processing_stage varchar(30) NULL,
    to_processing_stage varchar(30) NULL,
    from_decision_status varchar(40) NULL,
    to_decision_status varchar(40) NULL,
    sync_status varchar(30) NOT NULL DEFAULT 'pending',
    sync_error text NULL,
    created_at timestamp NOT NULL DEFAULT now(),
    synced_at timestamp NULL
);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE table_schema = 'public'
          AND table_name = 'intake_state_transitions'
          AND constraint_name = 'fk_intake_state_transitions_intake'
    ) THEN
        ALTER TABLE public.intake_state_transitions
            ADD CONSTRAINT fk_intake_state_transitions_intake
            FOREIGN KEY (intake_id) REFERENCES public.intakes(id) ON DELETE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE table_schema = 'public'
          AND table_name = 'intake_state_transitions'
          AND constraint_name = 'fk_intake_state_transitions_connection'
    ) THEN
        ALTER TABLE public.intake_state_transitions
            ADD CONSTRAINT fk_intake_state_transitions_connection
            FOREIGN KEY (integration_connection_id) REFERENCES public.integration_connections(id) ON DELETE SET NULL;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE table_schema = 'public'
          AND table_name = 'intake_state_transitions'
          AND constraint_name = 'fk_intake_state_transitions_actor'
    ) THEN
        ALTER TABLE public.intake_state_transitions
            ADD CONSTRAINT fk_intake_state_transitions_actor
            FOREIGN KEY (actor_user_id) REFERENCES public.users(user_id) ON DELETE SET NULL;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_intake_state_transitions_intake_id
    ON public.intake_state_transitions USING btree (intake_id);

CREATE INDEX IF NOT EXISTS idx_intake_state_transitions_sync_status
    ON public.intake_state_transitions USING btree (sync_status);

CREATE INDEX IF NOT EXISTS idx_intake_state_transitions_created_at
    ON public.intake_state_transitions USING btree (created_at);
