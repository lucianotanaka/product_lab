ALTER TABLE discovery_jtbd
ADD COLUMN IF NOT EXISTS name VARCHAR(200);

UPDATE discovery_jtbd
SET name = LEFT(COALESCE(NULLIF(TRIM(description), ''), 'JTBD'), 200)
WHERE name IS NULL OR TRIM(name) = '';

ALTER TABLE discovery_jtbd
ALTER COLUMN name SET NOT NULL;
