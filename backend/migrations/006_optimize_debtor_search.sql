-- Optimization for debtor search
-- Enables pg_trgm extension for efficient text similarity search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Create GIN indexes for efficient LIKE/ILIKE searches
-- These indexes support the query: LOWER(col) LIKE '%pattern%'
CREATE INDEX idx_debtors_first_name_trgm ON debtors USING gin (LOWER(first_name) gin_trgm_ops);
CREATE INDEX idx_debtors_last_name_trgm ON debtors USING gin (LOWER(last_name) gin_trgm_ops);
CREATE INDEX idx_debtors_email_trgm ON debtors USING gin (LOWER(email) gin_trgm_ops);
