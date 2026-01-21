use chrono::{DateTime, Utc};
use serde::Serialize;
use uuid::Uuid;

/// Audit log entry for tracking data access
#[derive(Debug, Serialize)]
pub struct AuditEntry {
    pub id: Uuid,
    pub timestamp: DateTime<Utc>,
    pub user_id: Option<Uuid>,
    pub action: AuditAction,
    pub resource_type: String,
    pub resource_id: Option<Uuid>,
    pub ip_address: Option<String>,
    pub user_agent: Option<String>,
    pub details: Option<serde_json::Value>,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "snake_case")]
pub enum AuditAction {
    Create,
    Read,
    Update,
    Delete,
    Login,
    Logout,
    Export,
    AIAnalysis,
    MessageSent,
}

/// Audit logger for compliance and security
pub struct AuditLogger {
    // In production, this would write to a database or external service
}

impl AuditLogger {
    pub fn new() -> Self {
        Self {}
    }

    /// Log an audit entry
    pub async fn log(&self, entry: AuditEntry) {
        // For now, just log to tracing
        tracing::info!(
            action = ?entry.action,
            resource_type = %entry.resource_type,
            resource_id = ?entry.resource_id,
            user_id = ?entry.user_id,
            "Audit log"
        );
        
        // TODO: Persist to database
    }

    /// Create a new audit entry
    pub fn create_entry(
        user_id: Option<Uuid>,
        action: AuditAction,
        resource_type: &str,
        resource_id: Option<Uuid>,
    ) -> AuditEntry {
        AuditEntry {
            id: Uuid::new_v4(),
            timestamp: Utc::now(),
            user_id,
            action,
            resource_type: resource_type.to_string(),
            resource_id,
            ip_address: None,
            user_agent: None,
            details: None,
        }
    }
}

impl Default for AuditLogger {
    fn default() -> Self {
        Self::new()
    }
}
