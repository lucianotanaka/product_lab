-- 036_project_charter_drop_legacy_impacted_stakeholders.sql
-- Objetivo:
-- Remover o campo legado impacted_stakeholders após migração completa da aplicação

ALTER TABLE project_charters
    DROP COLUMN IF EXISTS impacted_stakeholders;
