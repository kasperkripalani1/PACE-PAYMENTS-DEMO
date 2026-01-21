use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

/// Contact type for debtor contact methods
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum ContactType {
    Email,
    Phone,
    Mobile,
    Fax,
    Address,
}

/// Debtor contact method
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct DebtorContact {
    pub id: Uuid,
    pub debtor_id: Uuid,
    pub contact_type: String,
    pub contact_value: String,
    pub label: Option<String>,
    pub is_primary: bool,
    pub is_verified: bool,
    pub verified_at: Option<DateTime<Utc>>,
    pub is_active: bool,
    pub notes: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

/// Request to add a contact method
#[derive(Debug, Deserialize)]
pub struct AddContactRequest {
    pub contact_type: String,
    pub contact_value: String,
    pub label: Option<String>,
    pub is_primary: Option<bool>,
    pub notes: Option<String>,
}

/// Debtor address
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct DebtorAddress {
    pub id: Uuid,
    pub debtor_id: Uuid,
    pub address_type: String,
    pub street: String,
    pub street_additional: Option<String>,
    pub postal_code: String,
    pub city: String,
    pub state: Option<String>,
    pub country: String,
    pub is_current: bool,
    pub is_verified: bool,
    pub verified_at: Option<DateTime<Utc>>,
    pub verification_source: Option<String>,
    pub valid_from: Option<chrono::NaiveDate>,
    pub valid_until: Option<chrono::NaiveDate>,
    pub notes: Option<String>,
    pub created_at: DateTime<Utc>,
}

/// Request to add an address
#[derive(Debug, Deserialize)]
pub struct AddAddressRequest {
    pub address_type: String,
    pub street: String,
    pub street_additional: Option<String>,
    pub postal_code: String,
    pub city: String,
    pub state: Option<String>,
    pub country: Option<String>,
    pub is_current: Option<bool>,
    pub notes: Option<String>,
}

/// Contact history entry
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct DebtorContactHistory {
    pub id: Uuid,
    pub debtor_id: Uuid,
    pub debt_id: Option<Uuid>,
    pub user_id: Option<Uuid>,
    pub contact_type: String,
    pub direction: String,
    pub status: String,
    pub subject: Option<String>,
    pub content: Option<String>,
    pub outcome: Option<String>,
    pub duration_seconds: Option<i32>,
    pub metadata: Option<serde_json::Value>,
    pub created_at: DateTime<Utc>,
}

/// Contact history with user name
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContactHistoryWithUser {
    pub id: Uuid,
    pub debtor_id: Uuid,
    pub debt_id: Option<Uuid>,
    pub user_id: Option<Uuid>,
    pub user_name: Option<String>,
    pub contact_type: String,
    pub direction: String,
    pub status: String,
    pub subject: Option<String>,
    pub content: Option<String>,
    pub outcome: Option<String>,
    pub duration_seconds: Option<i32>,
    pub created_at: DateTime<Utc>,
}

/// Request to log a contact attempt
#[derive(Debug, Deserialize)]
pub struct LogContactRequest {
    pub debt_id: Option<Uuid>,
    pub contact_type: String,
    pub direction: String,
    pub status: String,
    pub subject: Option<String>,
    pub content: Option<String>,
    pub outcome: Option<String>,
    pub duration_seconds: Option<i32>,
}

/// Blacklist entry
#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct BlacklistEntry {
    pub id: Uuid,
    pub debtor_id: Option<Uuid>,
    pub reason: String,
    pub category: String,
    pub added_by: Option<Uuid>,
    pub valid_until: Option<chrono::NaiveDate>,
    pub notes: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

/// Request to add to blacklist
#[derive(Debug, Deserialize)]
pub struct AddToBlacklistRequest {
    pub reason: String,
    pub category: String,
    pub valid_until: Option<chrono::NaiveDate>,
    pub notes: Option<String>,
}

/// Communication preferences
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct CommunicationPreferences {
    pub email: bool,
    pub phone: bool,
    pub sms: bool,
    pub letter: bool,
}

/// Debtor status flags
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct DebtorStatusFlags {
    pub is_deceased: bool,
    pub is_insolvent: bool,
    pub is_blacklisted: bool,
    pub do_not_contact: bool,
    pub blacklist_reason: Option<String>,
}

/// Full debtor profile with all related data
#[derive(Debug, Clone, Serialize)]
pub struct DebtorProfile {
    pub id: Uuid,
    pub first_name: String,
    pub last_name: String,
    pub date_of_birth: Option<chrono::NaiveDate>,
    pub national_id: Option<String>,
    pub risk_score: Option<i32>,
    pub status_flags: DebtorStatusFlags,
    pub contact_preferences: CommunicationPreferences,
    pub preferred_contact_time: Option<String>,
    pub contacts: Vec<DebtorContact>,
    pub addresses: Vec<DebtorAddress>,
    pub recent_contacts: Vec<ContactHistoryWithUser>,
    pub total_debt: f64,
    pub active_cases: i64,
    pub created_at: DateTime<Utc>,
}
