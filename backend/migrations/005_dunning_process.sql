-- Dunning Process Management Migration (Mahnwesen)
-- Configurable dunning levels, escalation, fees, and batch processing

-- Dunning level configuration (per client or global)
CREATE TABLE IF NOT EXISTS dunning_levels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE, -- NULL = global default
    
    level_number INTEGER NOT NULL, -- 1, 2, 3, etc.
    name VARCHAR(100) NOT NULL, -- "1. Mahnung", "2. Mahnung", "Letzte Mahnung"
    
    -- Timing
    days_after_due INTEGER NOT NULL, -- Days after invoice due date
    days_after_previous INTEGER NOT NULL DEFAULT 14, -- Days after previous level
    cooling_off_days INTEGER DEFAULT 7, -- Minimum days between communications
    
    -- Fees and interest
    dunning_fee DECIMAL(10,2) DEFAULT 0, -- Fixed fee for this level
    interest_rate_annual DECIMAL(5,2) DEFAULT 0, -- Annual interest rate
    late_fee_percentage DECIMAL(5,2) DEFAULT 0, -- % of outstanding amount
    
    -- Actions
    auto_escalate BOOLEAN DEFAULT TRUE, -- Auto-escalate to next level
    send_email BOOLEAN DEFAULT TRUE,
    send_letter BOOLEAN DEFAULT FALSE,
    send_sms BOOLEAN DEFAULT FALSE,
    
    -- Letter template
    email_template_id UUID,
    letter_template_id UUID,
    sms_template VARCHAR(500),
    
    -- Optional: Trigger legal escalation
    escalate_to_legal BOOLEAN DEFAULT FALSE,
    
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE(client_id, level_number)
);

CREATE INDEX idx_dunning_levels_client ON dunning_levels(client_id, level_number);

-- Dunning templates for letters/emails
CREATE TABLE IF NOT EXISTS dunning_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE, -- NULL = global
    
    name VARCHAR(100) NOT NULL,
    template_type VARCHAR(20) NOT NULL, -- 'email', 'letter', 'sms'
    dunning_level INTEGER,
    
    subject VARCHAR(255), -- For email
    content TEXT NOT NULL, -- Template with placeholders
    
    -- Placeholders: {{debtor_name}}, {{amount}}, {{due_date}}, {{case_number}}, etc.
    
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dunning_templates_client ON dunning_templates(client_id, template_type);

-- Dunning status per debt/case
ALTER TABLE debts ADD COLUMN IF NOT EXISTS dunning_level INTEGER DEFAULT 0;
ALTER TABLE debts ADD COLUMN IF NOT EXISTS dunning_paused BOOLEAN DEFAULT FALSE;
ALTER TABLE debts ADD COLUMN IF NOT EXISTS dunning_paused_at TIMESTAMPTZ;
ALTER TABLE debts ADD COLUMN IF NOT EXISTS dunning_paused_reason TEXT;
ALTER TABLE debts ADD COLUMN IF NOT EXISTS dunning_paused_until DATE;
ALTER TABLE debts ADD COLUMN IF NOT EXISTS last_dunning_date TIMESTAMPTZ;
ALTER TABLE debts ADD COLUMN IF NOT EXISTS next_dunning_date DATE;
ALTER TABLE debts ADD COLUMN IF NOT EXISTS total_dunning_fees DECIMAL(10,2) DEFAULT 0;
ALTER TABLE debts ADD COLUMN IF NOT EXISTS total_interest DECIMAL(10,2) DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_debts_dunning ON debts(dunning_level, next_dunning_date) WHERE dunning_paused = FALSE;

-- Dunning history per case
CREATE TABLE IF NOT EXISTS dunning_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debt_id UUID NOT NULL REFERENCES debts(id) ON DELETE CASCADE,
    
    dunning_level INTEGER NOT NULL,
    
    -- Amounts at time of dunning
    principal_amount DECIMAL(10,2) NOT NULL,
    interest_amount DECIMAL(10,2) DEFAULT 0,
    fee_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    
    -- Delivery
    channel VARCHAR(20) NOT NULL, -- 'email', 'letter', 'sms'
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    delivered_at TIMESTAMPTZ,
    delivery_status VARCHAR(20) DEFAULT 'sent', -- sent, delivered, failed, bounced
    
    -- Generated document
    document_path TEXT, -- Path to generated PDF
    
    -- Tracking
    opened_at TIMESTAMPTZ, -- For emails
    response_received BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dunning_history_debt ON dunning_history(debt_id, created_at DESC);

-- Batch dunning runs
CREATE TABLE IF NOT EXISTS dunning_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    client_id UUID REFERENCES clients(id), -- NULL = all clients
    dunning_level INTEGER, -- NULL = all levels
    
    run_type VARCHAR(20) NOT NULL, -- 'scheduled', 'manual', 'preview'
    
    -- Stats
    total_cases INTEGER DEFAULT 0,
    processed_cases INTEGER DEFAULT 0,
    sent_emails INTEGER DEFAULT 0,
    sent_letters INTEGER DEFAULT 0,
    sent_sms INTEGER DEFAULT 0,
    skipped_paused INTEGER DEFAULT 0,
    skipped_cooling_off INTEGER DEFAULT 0,
    errors INTEGER DEFAULT 0,
    
    total_principal DECIMAL(12,2) DEFAULT 0,
    total_with_fees DECIMAL(12,2) DEFAULT 0,
    
    status VARCHAR(20) DEFAULT 'pending', -- pending, running, completed, failed
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    
    error_log JSONB,
    run_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dunning_runs_date ON dunning_runs(created_at DESC);

-- Interest calculation log
CREATE TABLE IF NOT EXISTS interest_calculations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debt_id UUID NOT NULL REFERENCES debts(id) ON DELETE CASCADE,
    
    calculation_date DATE NOT NULL,
    principal_amount DECIMAL(10,2) NOT NULL,
    days_overdue INTEGER NOT NULL,
    annual_rate DECIMAL(5,2) NOT NULL,
    calculated_interest DECIMAL(10,2) NOT NULL,
    cumulative_interest DECIMAL(10,2) NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_interest_calc_debt ON interest_calculations(debt_id, calculation_date DESC);

-- Insert default dunning levels
INSERT INTO dunning_levels (client_id, level_number, name, days_after_due, days_after_previous, dunning_fee, send_email, send_letter)
VALUES 
    (NULL, 1, '1. Zahlungserinnerung', 14, 0, 0, TRUE, FALSE),
    (NULL, 2, '2. Mahnung', 28, 14, 5.00, TRUE, TRUE),
    (NULL, 3, 'Letzte Mahnung', 42, 14, 10.00, TRUE, TRUE),
    (NULL, 4, 'Inkasso-Ankündigung', 56, 14, 15.00, TRUE, TRUE)
ON CONFLICT DO NOTHING;

-- Insert default email templates
INSERT INTO dunning_templates (client_id, name, template_type, dunning_level, subject, content)
VALUES 
    (NULL, 'Zahlungserinnerung', 'email', 1, 'Zahlungserinnerung - {{case_number}}', 
     E'Sehr geehrte/r {{debtor_name}},\n\nwir möchten Sie höflich an die ausstehende Zahlung in Höhe von {{amount}} € erinnern.\n\nFällig seit: {{due_date}}\nAktenzeichen: {{case_number}}\n\nBitte überweisen Sie den Betrag zeitnah.\n\nMit freundlichen Grüßen'),
    (NULL, '2. Mahnung', 'email', 2, '2. Mahnung - {{case_number}}',
     E'Sehr geehrte/r {{debtor_name}},\n\ntrotz unserer Erinnerung ist die Forderung über {{amount}} € weiterhin offen.\n\nHauptforderung: {{principal}} €\nMahngebühr: {{fees}} €\nGesamtbetrag: {{total}} €\n\nBitte begleichen Sie den Betrag innerhalb von 14 Tagen.\n\nMit freundlichen Grüßen'),
    (NULL, 'Letzte Mahnung', 'email', 3, 'LETZTE MAHNUNG - {{case_number}}',
     E'Sehr geehrte/r {{debtor_name}},\n\ndies ist unsere letzte Mahnung vor Einleitung weiterer Maßnahmen.\n\nGesamtforderung: {{total}} €\n\nSollte bis zum {{deadline}} kein Zahlungseingang erfolgen, sind wir gezwungen, rechtliche Schritte einzuleiten.\n\nMit freundlichen Grüßen')
ON CONFLICT DO NOTHING;
