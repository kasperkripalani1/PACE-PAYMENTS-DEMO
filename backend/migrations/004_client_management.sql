-- Client/Creditor Management Migration
-- Gläubiger (creditors) who submit claims to the inkasso company

-- Clients table (Gläubiger/Auftraggeber)
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- Basic info
    company_name VARCHAR(255) NOT NULL,
    display_name VARCHAR(255),
    registration_number VARCHAR(100),
    tax_id VARCHAR(50),
    
    -- Contact
    contact_person VARCHAR(255),
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    website VARCHAR(255),
    
    -- Address
    street TEXT,
    postal_code VARCHAR(20),
    city VARCHAR(100),
    country VARCHAR(2) DEFAULT 'DE',
    
    -- Branding
    logo_url TEXT,
    primary_color VARCHAR(7), -- Hex color for communications
    secondary_color VARCHAR(7),
    email_footer TEXT,
    letter_header TEXT,
    
    -- Portal access
    portal_enabled BOOLEAN DEFAULT FALSE,
    portal_user_id UUID REFERENCES users(id),
    
    -- Status
    status VARCHAR(20) DEFAULT 'active', -- active, suspended, terminated
    onboarding_completed BOOLEAN DEFAULT FALSE,
    onboarded_at TIMESTAMPTZ,
    
    -- Metadata
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_clients_status ON clients(status);
CREATE INDEX idx_clients_name ON clients(company_name);

-- Fee structures per client
CREATE TABLE IF NOT EXISTS client_fee_structures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    
    -- Fee types
    fee_type VARCHAR(20) NOT NULL, -- 'percentage', 'fixed', 'tiered'
    
    -- For percentage-based
    percentage_rate DECIMAL(5,2), -- e.g., 15.00 = 15%
    min_fee DECIMAL(10,2),
    max_fee DECIMAL(10,2),
    
    -- For fixed fee
    fixed_amount DECIMAL(10,2),
    
    -- For tiered (stored as JSONB)
    -- [{"min": 0, "max": 1000, "rate": 20}, {"min": 1000, "max": 5000, "rate": 15}]
    tiers JSONB,
    
    -- Additional fees
    court_fee_markup DECIMAL(5,2), -- Markup on court costs
    communication_fee DECIMAL(10,2), -- Per communication
    success_bonus DECIMAL(5,2), -- Bonus percentage on successful collection
    
    -- Validity
    valid_from DATE NOT NULL DEFAULT CURRENT_DATE,
    valid_until DATE,
    is_default BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_client_fees_client ON client_fee_structures(client_id, is_default);

-- SLA definitions per client
CREATE TABLE IF NOT EXISTS client_slas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    
    -- Response times (in hours)
    first_contact_hours INTEGER DEFAULT 24,
    status_update_hours INTEGER DEFAULT 48,
    escalation_hours INTEGER DEFAULT 72,
    
    -- Collection targets
    target_collection_rate DECIMAL(5,2), -- Target percentage
    target_resolution_days INTEGER, -- Target days to resolve
    
    -- Reporting
    report_frequency VARCHAR(20) DEFAULT 'weekly', -- daily, weekly, monthly
    report_day INTEGER, -- Day of week (1-7) or month (1-31)
    report_email VARCHAR(255),
    
    -- Penalties
    penalty_per_sla_breach DECIMAL(10,2),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_client_slas_client ON client_slas(client_id);

-- SLA tracking / breaches
CREATE TABLE IF NOT EXISTS sla_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    debt_id UUID REFERENCES debts(id) ON DELETE SET NULL,
    sla_id UUID REFERENCES client_slas(id),
    
    sla_type VARCHAR(50) NOT NULL, -- 'first_contact', 'status_update', 'escalation', 'resolution'
    due_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    is_breached BOOLEAN DEFAULT FALSE,
    breach_minutes INTEGER,
    notes TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sla_tracking_client ON sla_tracking(client_id, is_breached);
CREATE INDEX idx_sla_tracking_due ON sla_tracking(due_at) WHERE completed_at IS NULL;

-- Client reports
CREATE TABLE IF NOT EXISTS client_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    
    report_type VARCHAR(50) NOT NULL, -- 'weekly_summary', 'monthly_summary', 'case_status', 'financial'
    report_period_start DATE,
    report_period_end DATE,
    
    -- Report content
    report_data JSONB NOT NULL,
    report_file_path TEXT, -- Generated PDF path
    
    -- Delivery
    sent_at TIMESTAMPTZ,
    sent_to VARCHAR(255),
    delivery_status VARCHAR(20), -- 'pending', 'sent', 'failed'
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_client_reports_client ON client_reports(client_id, created_at DESC);

-- Client bulk claim submissions
CREATE TABLE IF NOT EXISTS claim_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    submitted_by UUID REFERENCES users(id),
    
    filename VARCHAR(255) NOT NULL,
    total_claims INTEGER NOT NULL,
    processed_claims INTEGER DEFAULT 0,
    successful_claims INTEGER DEFAULT 0,
    failed_claims INTEGER DEFAULT 0,
    total_amount DECIMAL(12,2),
    
    status VARCHAR(20) DEFAULT 'pending', -- pending, processing, completed, failed
    error_log JSONB,
    
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_claim_submissions_client ON claim_submissions(client_id, created_at DESC);

-- Link debts to clients (creditors)
ALTER TABLE debts ADD COLUMN IF NOT EXISTS client_id UUID REFERENCES clients(id);
CREATE INDEX IF NOT EXISTS idx_debts_client ON debts(client_id);
