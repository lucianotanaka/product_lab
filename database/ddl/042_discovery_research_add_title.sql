ALTER TABLE discovery_research
ADD COLUMN IF NOT EXISTS research_title VARCHAR(300);
