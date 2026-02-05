use chrono::{DateTime, NaiveDate, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

/// Client status
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum ClientStatus {
    Active,
    Suspended,
    Terminated,
}

/// Client (Gläubiger/Auftraggeber)
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Client {
    pub id: Uuid,
    pub company_name: String,
    pub display_name: Option<String>,
    pub registration_number: Option<String>,
    pub tax_id: Option<String>,
    
    pub contact_person: Option<String>,
    pub email: String,
    pub phone: Option<String>,
    pub website: Option<String>,
    
    pub street: Option<String>,
    pub postal_code: Option<String>,
    pub city: Option<String>,
    pub country: String,
    
    // Branding
    pub logo_url: Option<String>,
    pub primary_color: Option<String>,
    pub secondary_color: Option<String>,
    pub email_footer: Option<String>,
    pub letter_header: Option<String>,
    
    // Portal
    pub portal_enabled: bool,
    pub portal_user_id: Option<Uuid>,
    
    // Status
    pub status: String,
    pub onboarding_completed: bool,
    pub onboarded_at: Option<DateTime<Utc>>,
    
    pub notes: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

/// Client with summary stats
#[derive(Debug, Clone, Serialize)]
pub struct ClientWithStats {
    #[serde(flatten)]
    pub client: Client,
    pub active_cases: i64,
    pub total_outstanding: f64,
    pub collected_this_month: f64,
    pub sla_compliance_rate: f64,
}

/// Request to create a client
#[derive(Debug, Deserialize, Validate)]
pub struct CreateClientRequest {
    #[validate(length(min = 1, message = "Company name cannot be empty"))]
    pub company_name: String,
    pub display_name: Option<String>,
    pub registration_number: Option<String>,
    pub tax_id: Option<String>,
    pub contact_person: Option<String>,
    #[validate(email(message = "Invalid email format"))]
    pub email: String,
    pub phone: Option<String>,
    pub website: Option<String>,
    pub street: Option<String>,
    pub postal_code: Option<String>,
    pub city: Option<String>,
    #[validate(length(min = 2, max = 2, message = "Country code must be 2 characters"))]
    pub country: Option<String>,
}

/// Client branding settings
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClientBranding {
    pub logo_url: Option<String>,
    pub primary_color: Option<String>,
    pub secondary_color: Option<String>,
    pub email_footer: Option<String>,
    pub letter_header: Option<String>,
}

/// Fee structure types
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FeeType {
    Percentage,
    Fixed,
    Tiered,
}

/// Fee tier for tiered pricing
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FeeTier {
    pub min: f64,
    pub max: f64,
    pub rate: f64,
}

/// Client fee structure
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct ClientFeeStructure {
    pub id: Uuid,
    pub client_id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub fee_type: String,
    pub percentage_rate: Option<f64>,
    pub min_fee: Option<f64>,
    pub max_fee: Option<f64>,
    pub fixed_amount: Option<f64>,
    pub tiers: Option<serde_json::Value>,
    pub court_fee_markup: Option<f64>,
    pub communication_fee: Option<f64>,
    pub success_bonus: Option<f64>,
    pub valid_from: NaiveDate,
    pub valid_until: Option<NaiveDate>,
    pub is_default: bool,
    pub created_at: DateTime<Utc>,
}

/// Request to create fee structure
#[derive(Debug, Deserialize)]
pub struct CreateFeeStructureRequest {
    pub name: String,
    pub description: Option<String>,
    pub fee_type: String,
    pub percentage_rate: Option<f64>,
    pub min_fee: Option<f64>,
    pub max_fee: Option<f64>,
    pub fixed_amount: Option<f64>,
    pub tiers: Option<Vec<FeeTier>>,
    pub court_fee_markup: Option<f64>,
    pub communication_fee: Option<f64>,
    pub success_bonus: Option<f64>,
    pub is_default: Option<bool>,
}

/// Client SLA definition
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct ClientSla {
    pub id: Uuid,
    pub client_id: Uuid,
    pub first_contact_hours: i32,
    pub status_update_hours: i32,
    pub escalation_hours: i32,
    pub target_collection_rate: Option<f64>,
    pub target_resolution_days: Option<i32>,
    pub report_frequency: String,
    pub report_day: Option<i32>,
    pub report_email: Option<String>,
    pub penalty_per_sla_breach: Option<f64>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

/// SLA tracking entry
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct SlaTracking {
    pub id: Uuid,
    pub client_id: Uuid,
    pub debt_id: Option<Uuid>,
    pub sla_id: Option<Uuid>,
    pub sla_type: String,
    pub due_at: DateTime<Utc>,
    pub completed_at: Option<DateTime<Utc>>,
    pub is_breached: bool,
    pub breach_minutes: Option<i32>,
    pub notes: Option<String>,
    pub created_at: DateTime<Utc>,
}

/// Client report
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct ClientReport {
    pub id: Uuid,
    pub client_id: Uuid,
    pub report_type: String,
    pub report_period_start: Option<NaiveDate>,
    pub report_period_end: Option<NaiveDate>,
    pub report_data: serde_json::Value,
    pub report_file_path: Option<String>,
    pub sent_at: Option<DateTime<Utc>>,
    pub sent_to: Option<String>,
    pub delivery_status: Option<String>,
    pub created_at: DateTime<Utc>,
}

/// Claim submission batch
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct ClaimSubmission {
    pub id: Uuid,
    pub client_id: Uuid,
    pub submitted_by: Option<Uuid>,
    pub filename: String,
    pub total_claims: i32,
    pub processed_claims: i32,
    pub successful_claims: i32,
    pub failed_claims: i32,
    pub total_amount: Option<f64>,
    pub status: String,
    pub error_log: Option<serde_json::Value>,
    pub started_at: Option<DateTime<Utc>>,
    pub completed_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

/// Report summary data
#[derive(Debug, Serialize)]
pub struct ClientReportSummary {
    pub period: String,
    pub total_cases: i64,
    pub new_cases: i64,
    pub closed_cases: i64,
    pub total_collected: f64,
    pub collection_rate: f64,
    pub average_resolution_days: f64,
    pub sla_compliance: f64,
    pub fees_earned: f64,
}
