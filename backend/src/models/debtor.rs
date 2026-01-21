use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Debtor {
    pub id: Uuid,
    pub first_name: String,
    pub last_name: String,
    pub email: Option<String>,
    pub phone: Option<String>,
    pub address: Option<String>,
    pub city: Option<String>,
    pub postal_code: Option<String>,
    pub country: String,
    pub date_of_birth: Option<chrono::NaiveDate>,
    pub national_id: Option<String>,
    /// AI-generated profile/insights about the debtor
    pub ai_profile: Option<serde_json::Value>,
    /// Risk score calculated by AI (0-100)
    pub risk_score: Option<i32>,
    /// Preferred communication channel
    pub preferred_contact: ContactMethod,
    pub notes: Option<String>,
    pub is_active: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, Default)]
#[sqlx(type_name = "contact_method", rename_all = "lowercase")]
pub enum ContactMethod {
    #[default]
    Email,
    Phone,
    SMS,
    Letter,
}

#[derive(Debug, Deserialize, Validate)]
pub struct CreateDebtorRequest {
    #[validate(length(min = 1))]
    pub first_name: String,
    #[validate(length(min = 1))]
    pub last_name: String,
    #[validate(email)]
    pub email: Option<String>,
    pub phone: Option<String>,
    pub address: Option<String>,
    pub city: Option<String>,
    pub postal_code: Option<String>,
    #[validate(length(equal = 2))]
    pub country: String,
    pub date_of_birth: Option<chrono::NaiveDate>,
    pub national_id: Option<String>,
    pub preferred_contact: Option<ContactMethod>,
    pub notes: Option<String>,
}

#[derive(Debug, Deserialize, Validate)]
pub struct UpdateDebtorRequest {
    pub first_name: Option<String>,
    pub last_name: Option<String>,
    #[validate(email)]
    pub email: Option<String>,
    pub phone: Option<String>,
    pub address: Option<String>,
    pub city: Option<String>,
    pub postal_code: Option<String>,
    pub country: Option<String>,
    pub date_of_birth: Option<chrono::NaiveDate>,
    pub national_id: Option<String>,
    pub preferred_contact: Option<ContactMethod>,
    pub notes: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct DebtorWithDebts {
    #[serde(flatten)]
    pub debtor: Debtor,
    pub total_debt: f64,
    pub active_debts: i64,
}
