use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Communication {
    pub id: Uuid,
    pub debtor_id: Uuid,
    pub debt_id: Option<Uuid>,
    pub channel: CommunicationChannel,
    pub direction: CommunicationDirection,
    /// Subject line (for emails)
    pub subject: Option<String>,
    /// Message content
    pub content: String,
    pub status: CommunicationStatus,
    /// Whether this was AI-generated
    pub ai_generated: bool,
    /// AI agent that generated this message
    pub ai_agent_id: Option<String>,
    /// Sent by user (if manual)
    pub sent_by_user_id: Option<Uuid>,
    /// External reference (email ID, SMS ID, etc.)
    pub external_reference: Option<String>,
    pub sent_at: Option<DateTime<Utc>>,
    pub delivered_at: Option<DateTime<Utc>>,
    pub read_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, Default)]
#[sqlx(type_name = "communication_channel", rename_all = "lowercase")]
pub enum CommunicationChannel {
    #[default]
    Email,
    SMS,
    Letter,
    Phone,
    Portal,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, Default)]
#[sqlx(type_name = "communication_direction", rename_all = "lowercase")]
pub enum CommunicationDirection {
    #[default]
    Outbound,
    Inbound,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, Default)]
#[sqlx(type_name = "communication_status", rename_all = "lowercase")]
pub enum CommunicationStatus {
    #[default]
    Draft,
    Queued,
    Sent,
    Delivered,
    Failed,
    Bounced,
}

#[derive(Debug, Deserialize)]
pub struct SendMessageRequest {
    pub channel: CommunicationChannel,
    pub subject: Option<String>,
    pub content: String,
    pub debt_id: Option<Uuid>,
}

#[derive(Debug, Deserialize)]
pub struct GenerateOutreachRequest {
    pub channel: CommunicationChannel,
    pub tone: Option<OutreachTone>,
    pub include_payment_plan: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "lowercase")]
pub enum OutreachTone {
    #[default]
    Professional,
    Friendly,
    Urgent,
    Final,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct GeneratedMessage {
    pub subject: Option<String>,
    pub content: String,
    pub suggested_send_time: Option<DateTime<Utc>>,
    pub reasoning: String,
}
