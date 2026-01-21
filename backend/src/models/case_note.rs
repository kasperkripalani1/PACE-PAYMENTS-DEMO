use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

/// Case note model for internal notes and comments
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct CaseNote {
    pub id: Uuid,
    pub debt_id: Uuid,
    pub author_id: Uuid,
    pub content: String,
    pub is_internal: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

/// Note with author information for display
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct CaseNoteWithAuthor {
    pub id: Uuid,
    pub debt_id: Uuid,
    pub author_id: Uuid,
    pub author_name: String,
    pub content: String,
    pub is_internal: bool,
    pub created_at: DateTime<Utc>,
}

/// Request to create a new case note
#[derive(Debug, Deserialize)]
pub struct CreateNoteRequest {
    pub content: String,
    #[serde(default = "default_internal")]
    pub is_internal: bool,
}

fn default_internal() -> bool {
    true
}

/// Request to update an existing note
#[derive(Debug, Deserialize)]
pub struct UpdateNoteRequest {
    pub content: String,
}
