-- Case Management Enhancement Migration
-- Adds priority scoring, archiving, notes, documents, and activity tracking

-- Add case management fields to debts table
ALTER TABLE debts ADD COLUMN IF NOT EXISTS priority_score INTEGER DEFAULT 50;
ALTER TABLE debts ADD COLUMN IF NOT EXISTS archived BOOLEAN DEFAULT FALSE;
ALTER TABLE debts ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;
ALTER TABLE debts ADD COLUMN IF NOT EXISTS archived_by UUID REFERENCES users(id);
ALTER TABLE debts ADD COLUMN IF NOT EXISTS parent_case_id UUID REFERENCES debts(id);

-- Create index for priority-based queries
CREATE INDEX IF NOT EXISTS idx_debts_priority ON debts(priority_score DESC) WHERE archived = FALSE;
CREATE INDEX IF NOT EXISTS idx_debts_assigned ON debts(assigned_agent_id) WHERE archived = FALSE;
CREATE INDEX IF NOT EXISTS idx_debts_parent ON debts(parent_case_id);

-- Case notes table
CREATE TABLE IF NOT EXISTS case_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debt_id UUID NOT NULL REFERENCES debts(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_case_notes_debt ON case_notes(debt_id, created_at DESC);

-- Case documents table
CREATE TABLE IF NOT EXISTS case_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debt_id UUID NOT NULL REFERENCES debts(id) ON DELETE CASCADE,
    uploaded_by UUID NOT NULL REFERENCES users(id),
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    storage_path TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_case_documents_debt ON case_documents(debt_id, created_at DESC);

-- Activity type enum
DO $$ BEGIN
    CREATE TYPE activity_type AS ENUM (
        'case_created',
        'case_updated',
        'case_archived',
        'case_unarchived',
        'case_assigned',
        'case_merged',
        'status_changed',
        'priority_changed',
        'note_added',
        'document_uploaded',
        'document_deleted',
        'payment_received',
        'payment_plan_created',
        'communication_sent',
        'debtor_contacted'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- Case activity log table
CREATE TABLE IF NOT EXISTS case_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debt_id UUID NOT NULL REFERENCES debts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    activity_type activity_type NOT NULL,
    description TEXT NOT NULL,
    old_value JSONB,
    new_value JSONB,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_case_activities_debt ON case_activities(debt_id, created_at DESC);
CREATE INDEX idx_case_activities_type ON case_activities(activity_type);

-- Bulk import tracking table
CREATE TABLE IF NOT EXISTS bulk_imports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    filename VARCHAR(255) NOT NULL,
    total_rows INTEGER NOT NULL,
    successful_rows INTEGER DEFAULT 0,
    failed_rows INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'pending',
    error_log JSONB,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Function to auto-log case activities
CREATE OR REPLACE FUNCTION log_case_activity()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO case_activities (debt_id, activity_type, description)
        VALUES (NEW.id, 'case_created', 'Fall wurde erstellt');
    ELSIF TG_OP = 'UPDATE' THEN
        -- Log status changes
        IF OLD.status IS DISTINCT FROM NEW.status THEN
            INSERT INTO case_activities (debt_id, activity_type, description, old_value, new_value)
            VALUES (NEW.id, 'status_changed', 'Status geändert', 
                    to_jsonb(OLD.status), to_jsonb(NEW.status));
        END IF;
        
        -- Log priority changes
        IF OLD.priority_score IS DISTINCT FROM NEW.priority_score THEN
            INSERT INTO case_activities (debt_id, activity_type, description, old_value, new_value)
            VALUES (NEW.id, 'priority_changed', 'Priorität geändert',
                    to_jsonb(OLD.priority_score), to_jsonb(NEW.priority_score));
        END IF;
        
        -- Log assignment changes
        IF OLD.assigned_agent_id IS DISTINCT FROM NEW.assigned_agent_id THEN
            INSERT INTO case_activities (debt_id, activity_type, description, old_value, new_value)
            VALUES (NEW.id, 'case_assigned', 'Fall zugewiesen',
                    to_jsonb(OLD.assigned_agent_id), to_jsonb(NEW.assigned_agent_id));
        END IF;
        
        -- Log archive changes
        IF OLD.archived IS DISTINCT FROM NEW.archived THEN
            INSERT INTO case_activities (debt_id, activity_type, description)
            VALUES (NEW.id, 
                    CASE WHEN NEW.archived THEN 'case_archived' ELSE 'case_unarchived' END,
                    CASE WHEN NEW.archived THEN 'Fall archiviert' ELSE 'Fall reaktiviert' END);
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-logging
DROP TRIGGER IF EXISTS trg_case_activity ON debts;
CREATE TRIGGER trg_case_activity
    AFTER INSERT OR UPDATE ON debts
    FOR EACH ROW EXECUTE FUNCTION log_case_activity();
