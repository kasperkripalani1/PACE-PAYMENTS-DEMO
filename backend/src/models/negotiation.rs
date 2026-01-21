use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NegotiationThread {
    pub id: Uuid,
    pub debtor_id: Uuid,
    pub debtor_name: String,
    pub debtor_initials: String,
    pub last_message: String,
    pub timestamp: chrono::DateTime<chrono::Utc>,
    pub sentiment: String, // "hesitant", "hostile", "cooperative"
    pub channel: String,   // "sms", "email", "phone"
    pub unread: bool,
    pub messages: Vec<NegotiationMessage>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NegotiationMessage {
    pub id: Uuid,
    pub sender_type: String, // "automated", "debtor", "agent"
    pub content: String,
    pub timestamp: chrono::DateTime<chrono::Utc>,
    pub is_ai: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CreateReplyRequest {
    pub message: String,
    pub schedule_at: Option<chrono::DateTime<chrono::Utc>>,
}
