CREATE TABLE IF NOT EXISTS public.intake_discussion_entries (
    id varchar(36) PRIMARY KEY,
    intake_id varchar(36) NOT NULL,
    integration_connection_id varchar(36) NULL,
    product_id integer NOT NULL,
    source varchar(40) NOT NULL DEFAULT 'azure_devops',
    entry_type varchar(40) NOT NULL DEFAULT 'comment',
    external_comment_id varchar(100) NULL,
    author_name varchar(200) NULL,
    author_email varchar(200) NULL,
    content text NOT NULL,
    published_at timestamp NULL,
    synced_at timestamp NULL,
    raw_payload jsonb NULL,
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now()
);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE table_schema = 'public'
          AND table_name = 'intake_discussion_entries'
          AND constraint_name = 'fk_intake_discussion_entries_intake'
    ) THEN
        ALTER TABLE public.intake_discussion_entries
            ADD CONSTRAINT fk_intake_discussion_entries_intake
            FOREIGN KEY (intake_id) REFERENCES public.intakes(id) ON DELETE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE table_schema = 'public'
          AND table_name = 'intake_discussion_entries'
          AND constraint_name = 'fk_intake_discussion_entries_connection'
    ) THEN
        ALTER TABLE public.intake_discussion_entries
            ADD CONSTRAINT fk_intake_discussion_entries_connection
            FOREIGN KEY (integration_connection_id) REFERENCES public.integration_connections(id) ON DELETE SET NULL;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_intake_discussion_entries_intake_id
    ON public.intake_discussion_entries USING btree (intake_id);

CREATE INDEX IF NOT EXISTS idx_intake_discussion_entries_external_comment_id
    ON public.intake_discussion_entries USING btree (external_comment_id);

CREATE INDEX IF NOT EXISTS idx_intake_discussion_entries_source
    ON public.intake_discussion_entries USING btree (source);

CREATE INDEX IF NOT EXISTS idx_intake_discussion_entries_published_at
    ON public.intake_discussion_entries USING btree (published_at);
