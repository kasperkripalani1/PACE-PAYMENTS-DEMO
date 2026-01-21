use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

/// Case document metadata model
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct CaseDocument {
    pub id: Uuid,
    pub debt_id: Uuid,
    pub uploaded_by: Uuid,
    pub filename: String,
    pub original_filename: String,
    pub mime_type: String,
    pub file_size: i64,
    pub storage_path: String,
    pub description: Option<String>,
    pub created_at: DateTime<Utc>,
}

/// Document with uploader info for display
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct CaseDocumentWithUploader {
    pub id: Uuid,
    pub debt_id: Uuid,
    pub uploaded_by: Uuid,
    pub uploader_name: String,
    pub filename: String,
    pub original_filename: String,
    pub mime_type: String,
    pub file_size: i64,
    pub description: Option<String>,
    pub created_at: DateTime<Utc>,
}

/// Request to upload a document
#[derive(Debug, Deserialize)]
pub struct UploadDocumentRequest {
    pub description: Option<String>,
}

/// Allowed document MIME types
pub const ALLOWED_MIME_TYPES: &[&str] = &[
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/gif",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain",
    "text/csv",
];

/// Maximum file size (10 MB)
pub const MAX_FILE_SIZE: i64 = 10 * 1024 * 1024;
