-- 030_roadmapitemtype_expand_for_ado.sql
-- Expande o enum roadmapitemtype para suportar os tipos usados pelo sync de Iniciativas do ADO.
--
-- IMPORTANTE:
-- ALTER TYPE ... ADD VALUE exige que o usuário executor seja owner do type
-- (ou superuser). Se o usuário da aplicação não for owner, execute este script
-- com o owner do schema/objeto, ou peça ao DBA para rodar os comandos abaixo.

ALTER TYPE public.roadmapitemtype ADD VALUE IF NOT EXISTS 'strategic_initiative';
ALTER TYPE public.roadmapitemtype ADD VALUE IF NOT EXISTS 'business_initiative';
ALTER TYPE public.roadmapitemtype ADD VALUE IF NOT EXISTS 'technical_initiative';
ALTER TYPE public.roadmapitemtype ADD VALUE IF NOT EXISTS 'enabling_initiative';
ALTER TYPE public.roadmapitemtype ADD VALUE IF NOT EXISTS 'improvement_initiative';
ALTER TYPE public.roadmapitemtype ADD VALUE IF NOT EXISTS 'compliance_initiative';
ALTER TYPE public.roadmapitemtype ADD VALUE IF NOT EXISTS 'research_initiative';
ALTER TYPE public.roadmapitemtype ADD VALUE IF NOT EXISTS 'operational_initiative';
ALTER TYPE public.roadmapitemtype ADD VALUE IF NOT EXISTS 'user_story';
ALTER TYPE public.roadmapitemtype ADD VALUE IF NOT EXISTS 'task';

-- Diagnóstico opcional: mostra owner atual do type
-- SELECT n.nspname AS schema_name, t.typname AS type_name, pg_get_userbyid(t.typowner) AS owner
-- FROM pg_type t
-- JOIN pg_namespace n ON n.oid = t.typnamespace
-- WHERE n.nspname = 'public' AND t.typname = 'roadmapitemtype';

-- Alternativa operacional para DBA/owner:
-- 1) rodar este script com o owner do type; ou
-- 2) transferir ownership temporariamente/permanentemente:
--    ALTER TYPE public.roadmapitemtype OWNER TO productlab;
