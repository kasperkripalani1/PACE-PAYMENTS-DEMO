use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

/// Bulk import job status
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum ImportStatus {
    Pending,
    Processing,
    Completed,
    PartiallyCompleted,
    Failed,
}

/// Bulk import job tracking
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct BulkImport {
    pub id: Uuid,
    pub user_id: Uuid,
    pub filename: String,
    pub total_rows: i32,
    pub successful_rows: i32,
    pub failed_rows: i32,
    pub status: String,
    pub error_log: Option<serde_json::Value>,
    pub started_at: Option<DateTime<Utc>>,
    pub completed_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

/// Single row from CSV import
#[derive(Debug, Serialize, Deserialize)]
pub struct CsvImportRow {
    pub schuldner_name: String,
    pub schuldner_vorname: Option<String>,
    pub email: Option<String>,
    pub telefon: Option<String>,
    pub adresse: Option<String>,
    pub plz: Option<String>,
    pub ort: Option<String>,
    pub land: Option<String>,
    pub glaeubiger: String,
    pub aktenzeichen: String,
    pub forderung: f64,
    pub waehrung: Option<String>,
    pub faellig_am: Option<String>,
    pub beschreibung: Option<String>,
}

/// Import validation result
#[derive(Debug, Serialize)]
pub struct ImportValidationResult {
    pub row_number: usize,
    pub valid: bool,
    pub errors: Vec<String>,
    pub warnings: Vec<String>,
}

/// Import preview response
#[derive(Debug, Serialize)]
pub struct ImportPreviewResponse {
    pub total_rows: usize,
    pub valid_rows: usize,
    pub duplicate_rows: usize,
    pub validation_results: Vec<ImportValidationResult>,
    pub sample_data: Vec<CsvImportRow>,
}

/// Import result response
#[derive(Debug, Serialize)]
pub struct ImportResultResponse {
    pub import_id: Uuid,
    pub total_rows: i32,
    pub successful_rows: i32,
    pub failed_rows: i32,
    pub created_case_ids: Vec<Uuid>,
    pub errors: Vec<ImportError>,
}

/// Individual import error
#[derive(Debug, Serialize)]
pub struct ImportError {
    pub row_number: usize,
    pub aktenzeichen: Option<String>,
    pub error: String,
}
