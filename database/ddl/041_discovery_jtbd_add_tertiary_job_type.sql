DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_type
        WHERE typname = 'job_type'
    ) THEN
        ALTER TYPE public.job_type RENAME TO job_type_old;
    END IF;

    CREATE TYPE public.job_type AS ENUM ('functional', 'emotional', 'social');

    ALTER TABLE public.discovery_jtbd
        ALTER COLUMN job_type DROP DEFAULT;

    ALTER TABLE public.discovery_jtbd
        ALTER COLUMN job_type TYPE public.job_type
        USING (
            CASE job_type::text
                WHEN 'principal' THEN 'functional'
                WHEN 'secondary' THEN 'emotional'
                WHEN 'tertiary' THEN 'social'
                WHEN 'functional' THEN 'functional'
                WHEN 'emotional' THEN 'emotional'
                WHEN 'social' THEN 'social'
                ELSE 'functional'
            END
        )::public.job_type;

    ALTER TABLE public.discovery_jtbd
        ALTER COLUMN job_type SET DEFAULT 'functional'::public.job_type;

    DROP TYPE IF EXISTS public.job_type_old;

    IF EXISTS (
        SELECT 1
        FROM pg_type
        WHERE typname = 'jobtype'
    ) THEN
        ALTER TYPE public.jobtype RENAME TO jobtype_old;
        CREATE TYPE public.jobtype AS ENUM ('functional', 'emotional', 'social');
        DROP TYPE IF EXISTS public.jobtype_old;
    END IF;
END $$;
