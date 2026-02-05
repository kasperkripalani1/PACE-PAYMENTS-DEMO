use chrono::{DateTime, NaiveDate, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Debt {
    pub id: Uuid,
    pub debtor_id: Uuid,
    /// Original creditor reference
    pub creditor_reference: String,
    /// Original amount owed
    pub original_amount: f64,
    /// Current outstanding amount
    pub current_amount: f64,
    /// Currency code (EUR, USD, etc.)
    pub currency: String,
    pub status: DebtStatus,
    /// Date the debt was incurred
    pub debt_date: NaiveDate,
    /// Due date for payment
    pub due_date: Option<NaiveDate>,
    /// Description of the debt
    pub description: Option<String>,
    /// Interest rate (if applicable)
    pub interest_rate: Option<f64>,
    /// Additional fees
    pub fees: f64,
    /// Assigned agent
    pub assigned_agent_id: Option<Uuid>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, Default, PartialEq)]
#[sqlx(type_name = "debt_status", rename_all = "snake_case")]
pub enum DebtStatus {
    #[default]
    New,
    InProgress,
    PaymentPlanActive,
    PartiallyPaid,
    PaidInFull,
    Disputed,
    WrittenOff,
    LegalAction,
}

#[derive(Debug, Deserialize, Validate)]
pub struct CreateDebtRequest {
    pub debtor_id: Uuid,
    #[validate(length(min = 1))]
    pub creditor_reference: String,
    #[validate(range(min = 0.01))]
    pub original_amount: f64,
    #[validate(length(equal = 3))]
    pub currency: String,
    pub debt_date: NaiveDate,
    pub due_date: Option<NaiveDate>,
    pub description: Option<String>,
    pub interest_rate: Option<f64>,
    pub fees: Option<f64>,
    pub assigned_agent_id: Option<Uuid>,
}

#[derive(Debug, Deserialize, Validate)]
pub struct UpdateDebtRequest {
    #[validate(range(min = 0.0, message = "Amount must be positive"))]
    pub current_amount: Option<f64>,
    pub status: Option<DebtStatus>,
    pub due_date: Option<NaiveDate>,
    pub description: Option<String>,
    #[validate(range(min = 0.0, message = "Interest rate must be positive"))]
    pub interest_rate: Option<f64>,
    #[validate(range(min = 0.0, message = "Fees must be positive"))]
    pub fees: Option<f64>,
    pub assigned_agent_id: Option<Uuid>,
}
