use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

/// Activity type for case timeline
#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "activity_type", rename_all = "snake_case")]
pub enum ActivityType {
    CaseCreated,
    CaseUpdated,
    CaseArchived,
    CaseUnarchived,
    CaseAssigned,
    CaseMerged,
    StatusChanged,
    PriorityChanged,
    NoteAdded,
    DocumentUploaded,
    DocumentDeleted,
    PaymentReceived,
    PaymentPlanCreated,
    CommunicationSent,
    DebtorContacted,
}

impl ActivityType {
    pub fn label_de(&self) -> &'static str {
        match self {
            Self::CaseCreated => "Fall erstellt",
            Self::CaseUpdated => "Fall aktualisiert",
            Self::CaseArchived => "Fall archiviert",
            Self::CaseUnarchived => "Fall reaktiviert",
            Self::CaseAssigned => "Fall zugewiesen",
            Self::CaseMerged => "Fälle zusammengeführt",
            Self::StatusChanged => "Status geändert",
            Self::PriorityChanged => "Priorität geändert",
            Self::NoteAdded => "Notiz hinzugefügt",
            Self::DocumentUploaded => "Dokument hochgeladen",
            Self::DocumentDeleted => "Dokument gelöscht",
            Self::PaymentReceived => "Zahlung eingegangen",
            Self::PaymentPlanCreated => "Ratenplan erstellt",
            Self::CommunicationSent => "Nachricht gesendet",
            Self::DebtorContacted => "Schuldner kontaktiert",
        }
    }
}

/// Case activity log entry
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct CaseActivity {
    pub id: Uuid,
    pub debt_id: Uuid,
    pub user_id: Option<Uuid>,
    pub activity_type: ActivityType,
    pub description: String,
    pub old_value: Option<serde_json::Value>,
    pub new_value: Option<serde_json::Value>,
    pub metadata: Option<serde_json::Value>,
    pub created_at: DateTime<Utc>,
}

/// Activity with user details for timeline display
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct CaseActivityWithUser {
    pub id: Uuid,
    pub debt_id: Uuid,
    pub user_id: Option<Uuid>,
    pub user_name: Option<String>,
    pub activity_type: ActivityType,
    pub activity_label: Option<String>,
    pub description: String,
    pub old_value: Option<serde_json::Value>,
    pub new_value: Option<serde_json::Value>,
    pub metadata: Option<serde_json::Value>,
    pub created_at: DateTime<Utc>,
}

/// Request to manually log an activity
#[derive(Debug, Deserialize)]
pub struct CreateActivityRequest {
    pub activity_type: ActivityType,
    pub description: String,
    pub metadata: Option<serde_json::Value>,
}

/// Timeline entry - union of activities, notes, and communications
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum TimelineEntry {
    Activity(CaseActivityWithUser),
    Note(super::case_note::CaseNoteWithAuthor),
    Document(super::case_document::CaseDocumentWithUploader),
}
