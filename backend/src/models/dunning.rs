use chrono::{DateTime, NaiveDate, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

/// Dunning level configuration
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct DunningLevel {
    pub id: Uuid,
    pub client_id: Option<Uuid>,
    pub level_number: i32,
    pub name: String,
    pub days_after_due: i32,
    pub days_after_previous: i32,
    pub cooling_off_days: Option<i32>,
    pub dunning_fee: Option<f64>,
    pub interest_rate_annual: Option<f64>,
    pub late_fee_percentage: Option<f64>,
    pub auto_escalate: bool,
    pub send_email: bool,
    pub send_letter: bool,
    pub send_sms: bool,
    pub email_template_id: Option<Uuid>,
    pub letter_template_id: Option<Uuid>,
    pub sms_template: Option<String>,
    pub escalate_to_legal: bool,
    pub is_active: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

/// Request to create/update dunning level
#[derive(Debug, Deserialize)]
pub struct DunningLevelRequest {
    pub level_number: i32,
    pub name: String,
    pub days_after_due: i32,
    pub days_after_previous: Option<i32>,
    pub cooling_off_days: Option<i32>,
    pub dunning_fee: Option<f64>,
    pub interest_rate_annual: Option<f64>,
    pub late_fee_percentage: Option<f64>,
    pub auto_escalate: Option<bool>,
    pub send_email: Option<bool>,
    pub send_letter: Option<bool>,
    pub send_sms: Option<bool>,
}

/// Dunning template
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct DunningTemplate {
    pub id: Uuid,
    pub client_id: Option<Uuid>,
    pub name: String,
    pub template_type: String,
    pub dunning_level: Option<i32>,
    pub subject: Option<String>,
    pub content: String,
    pub is_active: bool,
    pub created_at: DateTime<Utc>,
}

/// Dunning history entry
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct DunningHistory {
    pub id: Uuid,
    pub debt_id: Uuid,
    pub dunning_level: i32,
    pub principal_amount: f64,
    pub interest_amount: Option<f64>,
    pub fee_amount: Option<f64>,
    pub total_amount: f64,
    pub channel: String,
    pub sent_at: DateTime<Utc>,
    pub delivered_at: Option<DateTime<Utc>>,
    pub delivery_status: String,
    pub document_path: Option<String>,
    pub opened_at: Option<DateTime<Utc>>,
    pub response_received: bool,
    pub created_at: DateTime<Utc>,
}

/// Batch dunning run
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct DunningRun {
    pub id: Uuid,
    pub client_id: Option<Uuid>,
    pub dunning_level: Option<i32>,
    pub run_type: String,
    pub total_cases: i32,
    pub processed_cases: i32,
    pub sent_emails: i32,
    pub sent_letters: i32,
    pub sent_sms: i32,
    pub skipped_paused: i32,
    pub skipped_cooling_off: i32,
    pub errors: i32,
    pub total_principal: Option<f64>,
    pub total_with_fees: Option<f64>,
    pub status: String,
    pub started_at: Option<DateTime<Utc>>,
    pub completed_at: Option<DateTime<Utc>>,
    pub error_log: Option<serde_json::Value>,
    pub run_by: Option<Uuid>,
    pub created_at: DateTime<Utc>,
}

/// Request to start a dunning run
#[derive(Debug, Deserialize)]
pub struct StartDunningRunRequest {
    pub client_id: Option<Uuid>,
    pub dunning_level: Option<i32>,
    pub preview_only: Option<bool>,
}

/// Dunning run preview result
#[derive(Debug, Serialize)]
pub struct DunningRunPreview {
    pub total_cases: i32,
    pub by_level: Vec<DunningLevelPreview>,
    pub total_principal: f64,
    pub total_fees: f64,
    pub total_interest: f64,
    pub total_amount: f64,
}

#[derive(Debug, Serialize)]
pub struct DunningLevelPreview {
    pub level: i32,
    pub name: String,
    pub case_count: i32,
    pub amount: f64,
}

/// Interest calculation
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct InterestCalculation {
    pub id: Uuid,
    pub debt_id: Uuid,
    pub calculation_date: NaiveDate,
    pub principal_amount: f64,
    pub days_overdue: i32,
    pub annual_rate: f64,
    pub calculated_interest: f64,
    pub cumulative_interest: f64,
    pub created_at: DateTime<Utc>,
}

/// Calculate interest for a debt
pub fn calculate_interest(principal: f64, days_overdue: i32, annual_rate: f64) -> f64 {
    // Simple interest: P * r * t/365
    principal * (annual_rate / 100.0) * (days_overdue as f64 / 365.0)
}

/// Calculate total dunning fees for a level
pub fn calculate_dunning_fees(level: &DunningLevel, principal: f64) -> f64 {
    let mut total = level.dunning_fee.unwrap_or(0.0);
    
    if let Some(late_pct) = level.late_fee_percentage {
        total += principal * (late_pct / 100.0);
    }
    
    total
}

/// Debt dunning status
#[derive(Debug, Clone, Serialize)]
pub struct DebtDunningStatus {
    pub debt_id: Uuid,
    pub current_level: i32,
    pub current_level_name: String,
    pub is_paused: bool,
    pub paused_reason: Option<String>,
    pub paused_until: Option<NaiveDate>,
    pub last_dunning_date: Option<DateTime<Utc>>,
    pub next_dunning_date: Option<NaiveDate>,
    pub principal: f64,
    pub accumulated_fees: f64,
    pub accumulated_interest: f64,
    pub total_owed: f64,
    pub history: Vec<DunningHistory>,
}

/// Request to pause dunning
#[derive(Debug, Deserialize)]
pub struct PauseDunningRequest {
    pub reason: String,
    pub until: Option<NaiveDate>,
}
