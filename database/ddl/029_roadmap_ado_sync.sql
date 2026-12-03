-- 029_roadmap_ado_sync.sql
-- Adiciona suporte a sync de Iniciativas do ADO na tabela roadmap_items

-- 1. Campos para rastrear a origem ADO
ALTER TABLE public.roadmap_items
    ADD COLUMN IF NOT EXISTS ado_work_item_id        varchar(50)   NULL,
    ADD COLUMN IF NOT EXISTS ado_work_item_type       varchar(100)  NULL,
    ADD COLUMN IF NOT EXISTS ado_state                varchar(120)  NULL,
    ADD COLUMN IF NOT EXISTS ado_url                  varchar(500)  NULL,
    ADD COLUMN IF NOT EXISTS ado_created_date         timestamp     NULL,
    ADD COLUMN IF NOT EXISTS ado_changed_date         timestamp     NULL,
    ADD COLUMN IF NOT EXISTS integration_connection_id varchar(36)  NULL,
    ADD COLUMN IF NOT EXISTS last_synced_at           timestamp     NULL,
    ADD COLUMN IF NOT EXISTS raw_payload              jsonb         NULL;

-- 2. FK para integration_connections (nullable)
ALTER TABLE public.roadmap_items
    ADD CONSTRAINT IF NOT EXISTS fk_roadmap_items_integration_connection
        FOREIGN KEY (integration_connection_id)
        REFERENCES public.integration_connections(id)
        ON DELETE SET NULL;

-- 3. Índices para o sync
CREATE INDEX IF NOT EXISTS idx_roadmap_items_ado_work_item_id
    ON public.roadmap_items (ado_work_item_id);

CREATE INDEX IF NOT EXISTS idx_roadmap_items_integration_connection_id
    ON public.roadmap_items (integration_connection_id);

-- 4. Unique: evita duplicar o mesmo work item do ADO dentro de uma conexão
CREATE UNIQUE INDEX IF NOT EXISTS uq_roadmap_items_conn_ado_work_item
    ON public.roadmap_items (integration_connection_id, ado_work_item_id)
    WHERE integration_connection_id IS NOT NULL
      AND ado_work_item_id IS NOT NULL;
