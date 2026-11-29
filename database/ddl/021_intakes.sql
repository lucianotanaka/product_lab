CREATE TABLE IF NOT EXISTS public.intakes (
    id varchar(36) PRIMARY KEY,
    product_id integer NOT NULL,
    integration_connection_id varchar(36) NULL,
    opportunity_id varchar(36) NULL,
    source_system varchar(50) NOT NULL DEFAULT 'azure_devops',
    sync_status varchar(20) NOT NULL DEFAULT 'synced',
    ado_work_item_id varchar(50) NOT NULL,
    ado_work_item_type varchar(100) NOT NULL,
    title varchar(300) NOT NULL,
    description text NULL,
    ado_state varchar(120) NULL,
    ado_url varchar(500) NULL,
    ado_changed_date timestamp NULL,
    raw_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    is_active boolean NOT NULL DEFAULT true,
    last_synced_at timestamp NULL,
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now()
);

ALTER TABLE public.intakes
    ADD CONSTRAINT fk_intakes_product
        FOREIGN KEY (product_id) REFERENCES public.products(product_id) ON DELETE CASCADE;

ALTER TABLE public.intakes
    ADD CONSTRAINT fk_intakes_integration_connection
        FOREIGN KEY (integration_connection_id) REFERENCES public.integration_connections(id) ON DELETE SET NULL;

ALTER TABLE public.intakes
    ADD CONSTRAINT fk_intakes_opportunity
        FOREIGN KEY (opportunity_id) REFERENCES public.discovery_opportunities(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_intakes_conn_ado_work_item
    ON public.intakes USING btree (integration_connection_id, ado_work_item_id);

CREATE INDEX IF NOT EXISTS idx_intakes_product_id
    ON public.intakes USING btree (product_id);

CREATE INDEX IF NOT EXISTS idx_intakes_opportunity_id
    ON public.intakes USING btree (opportunity_id);

CREATE INDEX IF NOT EXISTS idx_intakes_sync_status
    ON public.intakes USING btree (sync_status);

CREATE INDEX IF NOT EXISTS idx_intakes_source_system
    ON public.intakes USING btree (source_system);

CREATE INDEX IF NOT EXISTS idx_intakes_ado_work_item_id
    ON public.intakes USING btree (ado_work_item_id);

CREATE INDEX IF NOT EXISTS idx_intakes_last_synced_at
    ON public.intakes USING btree (last_synced_at);
