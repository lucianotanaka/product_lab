DO $$
BEGIN
    ALTER TABLE public.discovery_jtbd
        ALTER COLUMN job_type DROP DEFAULT;

    ALTER TABLE public.discovery_jtbd
        ALTER COLUMN job_type TYPE VARCHAR(30)
        USING (
            CASE job_type::text
                WHEN 'principal' THEN 'functional'
                WHEN 'secondary' THEN 'emotional'
                WHEN 'tertiary' THEN 'social'
                ELSE COALESCE(NULLIF(job_type::text, ''), 'functional')
            END
        );

    ALTER TABLE public.discovery_jtbd
        ALTER COLUMN job_type SET DEFAULT 'functional';

    DROP TYPE IF EXISTS public.job_type CASCADE;
    DROP TYPE IF EXISTS public.jobtype CASCADE;
END $$;
