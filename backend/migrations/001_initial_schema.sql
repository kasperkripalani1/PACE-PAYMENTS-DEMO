-- Inkasso Database Schema
-- Initial migration

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Custom types
CREATE TYPE user_role AS ENUM ('admin', 'agent', 'viewer');
CREATE TYPE contact_method AS ENUM ('email', 'phone', 'sms', 'letter');
CREATE TYPE debt_status AS ENUM ('new', 'in_progress', 'payment_plan_active', 'partially_paid', 'paid_in_full', 'disputed', 'written_off', 'legal_action');
CREATE TYPE payment_frequency AS ENUM ('monthly', 'bi_weekly', 'weekly', 'quarterly');
CREATE TYPE payment_plan_status AS ENUM ('proposed', 'active', 'completed', 'defaulted', 'cancelled');
CREATE TYPE communication_channel AS ENUM ('email', 'sms', 'letter', 'phone', 'portal');
CREATE TYPE communication_direction AS ENUM ('outbound', 'inbound');
CREATE TYPE communication_status AS ENUM ('draft', 'queued', 'sent', 'delivered', 'failed', 'bounced');

-- Users table (agents, admins)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'agent',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

-- Debtors table
CREATE TABLE debtors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    postal_code VARCHAR(20),
    country CHAR(2) NOT NULL DEFAULT 'DE',
    date_of_birth DATE,
    national_id VARCHAR(100),
    ai_profile JSONB,
    risk_score INTEGER CHECK (risk_score >= 0 AND risk_score <= 100),
    preferred_contact contact_method NOT NULL DEFAULT 'email',
    notes TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_debtors_email ON debtors(email);
CREATE INDEX idx_debtors_name ON debtors(last_name, first_name);
CREATE INDEX idx_debtors_risk_score ON debtors(risk_score);

-- Debts table
CREATE TABLE debts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    debtor_id UUID NOT NULL REFERENCES debtors(id) ON DELETE CASCADE,
    creditor_reference VARCHAR(255) NOT NULL,
    original_amount DECIMAL(15, 2) NOT NULL,
    current_amount DECIMAL(15, 2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'EUR',
    status debt_status NOT NULL DEFAULT 'new',
    debt_date DATE NOT NULL,
    due_date DATE,
    description TEXT,
    interest_rate DECIMAL(5, 2),
    fees DECIMAL(15, 2) NOT NULL DEFAULT 0,
    assigned_agent_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_debts_debtor_id ON debts(debtor_id);
CREATE INDEX idx_debts_status ON debts(status);
CREATE INDEX idx_debts_assigned_agent ON debts(assigned_agent_id);

-- Payment plans table
CREATE TABLE payment_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    debt_id UUID NOT NULL REFERENCES debts(id) ON DELETE CASCADE,
    debtor_id UUID NOT NULL REFERENCES debtors(id) ON DELETE CASCADE,
    total_amount DECIMAL(15, 2) NOT NULL,
    installments INTEGER NOT NULL,
    installment_amount DECIMAL(15, 2) NOT NULL,
    frequency payment_frequency NOT NULL DEFAULT 'monthly',
    start_date DATE NOT NULL,
    next_payment_date DATE,
    status payment_plan_status NOT NULL DEFAULT 'proposed',
    amount_paid DECIMAL(15, 2) NOT NULL DEFAULT 0,
    installments_completed INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payment_plans_debt_id ON payment_plans(debt_id);
CREATE INDEX idx_payment_plans_debtor_id ON payment_plans(debtor_id);
CREATE INDEX idx_payment_plans_status ON payment_plans(status);

-- Communications table
CREATE TABLE communications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    debtor_id UUID NOT NULL REFERENCES debtors(id) ON DELETE CASCADE,
    debt_id UUID REFERENCES debts(id) ON DELETE SET NULL,
    channel communication_channel NOT NULL,
    direction communication_direction NOT NULL DEFAULT 'outbound',
    subject VARCHAR(255),
    content TEXT NOT NULL,
    status communication_status NOT NULL DEFAULT 'draft',
    ai_generated BOOLEAN NOT NULL DEFAULT false,
    ai_agent_id VARCHAR(100),
    sent_by_user_id UUID REFERENCES users(id),
    external_reference VARCHAR(255),
    sent_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_communications_debtor_id ON communications(debtor_id);
CREATE INDEX idx_communications_debt_id ON communications(debt_id);
CREATE INDEX idx_communications_channel ON communications(channel);
CREATE INDEX idx_communications_status ON communications(status);

-- Audit log table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    ip_address INET,
    user_agent TEXT,
    details JSONB
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);

-- Refresh tokens table
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at TIMESTAMPTZ
);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token_hash ON refresh_tokens(token_hash);

-- Updated at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_debtors_updated_at BEFORE UPDATE ON debtors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_debts_updated_at BEFORE UPDATE ON debts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_payment_plans_updated_at BEFORE UPDATE ON payment_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
