-- Debtor Enhancement Migration
-- Adds multiple contacts, blacklist, status flags, contact history

-- Add status flags to debtors table
ALTER TABLE debtors ADD COLUMN IF NOT EXISTS is_deceased BOOLEAN DEFAULT FALSE;
ALTER TABLE debtors ADD COLUMN IF NOT EXISTS is_insolvent BOOLEAN DEFAULT FALSE;
ALTER TABLE debtors ADD COLUMN IF NOT EXISTS is_blacklisted BOOLEAN DEFAULT FALSE;
ALTER TABLE debtors ADD COLUMN IF NOT EXISTS blacklist_reason TEXT;
ALTER TABLE debtors ADD COLUMN IF NOT EXISTS blacklisted_at TIMESTAMPTZ;
ALTER TABLE debtors ADD COLUMN IF NOT EXISTS address_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE debtors ADD COLUMN IF NOT EXISTS address_verified_at TIMESTAMPTZ;

-- Communication preferences expanded
ALTER TABLE debtors ADD COLUMN IF NOT EXISTS contact_preferences JSONB DEFAULT '{"email": true, "phone": true, "sms": true, "letter": true}'::jsonb;
ALTER TABLE debtors ADD COLUMN IF NOT EXISTS do_not_contact BOOLEAN DEFAULT FALSE;
ALTER TABLE debtors ADD COLUMN IF NOT EXISTS preferred_contact_time VARCHAR(50);

-- Index for blacklist queries
CREATE INDEX IF NOT EXISTS idx_debtors_blacklisted ON debtors(is_blacklisted) WHERE is_blacklisted = TRUE;
CREATE INDEX IF NOT EXISTS idx_debtors_deceased ON debtors(is_deceased) WHERE is_deceased = TRUE;

-- Multiple contact methods table
CREATE TABLE IF NOT EXISTS debtor_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debtor_id UUID NOT NULL REFERENCES debtors(id) ON DELETE CASCADE,
    contact_type VARCHAR(20) NOT NULL, -- 'email', 'phone', 'mobile', 'fax', 'address'
    contact_value TEXT NOT NULL,
    label VARCHAR(50), -- 'Privat', 'Geschäftlich', 'Mobil', etc.
    is_primary BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_debtor_contacts_debtor ON debtor_contacts(debtor_id);
CREATE INDEX idx_debtor_contacts_type ON debtor_contacts(contact_type, is_primary);

-- Contact history / communication log for debtor
CREATE TABLE IF NOT EXISTS debtor_contact_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debtor_id UUID NOT NULL REFERENCES debtors(id) ON DELETE CASCADE,
    debt_id UUID REFERENCES debts(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id),
    contact_type VARCHAR(20) NOT NULL, -- 'email', 'phone', 'sms', 'letter', 'visit'
    direction VARCHAR(10) NOT NULL, -- 'outgoing', 'incoming'
    status VARCHAR(20) NOT NULL, -- 'success', 'failed', 'no_answer', 'voicemail', 'refused'
    subject TEXT,
    content TEXT,
    outcome TEXT,
    duration_seconds INTEGER, -- For phone calls
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_debtor_contact_history_debtor ON debtor_contact_history(debtor_id, created_at DESC);
CREATE INDEX idx_debtor_contact_history_date ON debtor_contact_history(created_at DESC);

-- Debtor addresses table (for address history)
CREATE TABLE IF NOT EXISTS debtor_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debtor_id UUID NOT NULL REFERENCES debtors(id) ON DELETE CASCADE,
    address_type VARCHAR(20) NOT NULL, -- 'primary', 'secondary', 'work', 'old'
    street TEXT NOT NULL,
    street_additional TEXT,
    postal_code VARCHAR(20) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(2) NOT NULL DEFAULT 'DE',
    is_current BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMPTZ,
    verification_source VARCHAR(50), -- 'manual', 'postal', 'api'
    valid_from DATE,
    valid_until DATE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_debtor_addresses_debtor ON debtor_addresses(debtor_id, is_current);

-- Blacklist table for centralized management
CREATE TABLE IF NOT EXISTS blacklist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debtor_id UUID REFERENCES debtors(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'fraud', 'legal', 'deceased', 'insolvency', 'dispute', 'other'
    added_by UUID REFERENCES users(id),
    valid_until DATE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_blacklist_debtor ON blacklist(debtor_id);
CREATE INDEX idx_blacklist_category ON blacklist(category);

-- Trigger to update risk score factors
CREATE OR REPLACE FUNCTION update_debtor_risk_factors()
RETURNS TRIGGER AS $$
BEGIN
    -- Increase risk if blacklisted
    IF NEW.is_blacklisted = TRUE AND (OLD IS NULL OR OLD.is_blacklisted = FALSE) THEN
        NEW.risk_score = COALESCE(NEW.risk_score, 50) + 30;
    END IF;
    
    -- Cap risk score at 100
    IF NEW.risk_score > 100 THEN
        NEW.risk_score = 100;
    END IF;
    
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_debtor_risk_update ON debtors;
CREATE TRIGGER trg_debtor_risk_update
    BEFORE UPDATE ON debtors
    FOR EACH ROW EXECUTE FUNCTION update_debtor_risk_factors();
