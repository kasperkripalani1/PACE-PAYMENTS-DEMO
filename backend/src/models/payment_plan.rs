use chrono::{DateTime, NaiveDate, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct PaymentPlan {
    pub id: Uuid,
    pub debt_id: Uuid,
    pub debtor_id: Uuid,
    /// Total amount to be paid under the plan
    pub total_amount: f64,
    /// Number of installments
    pub installments: i32,
    /// Amount per installment
    pub installment_amount: f64,
    /// Frequency of payments
    pub frequency: PaymentFrequency,
    /// Start date of the payment plan
    pub start_date: NaiveDate,
    /// Next payment due date
    pub next_payment_date: Option<NaiveDate>,
    pub status: PaymentPlanStatus,
    /// Amount already paid
    pub amount_paid: f64,
    /// Number of completed installments
    pub installments_completed: i32,
    /// Notes about the plan (AI-generated suggestions, etc.)
    pub notes: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, Default)]
#[sqlx(type_name = "payment_frequency", rename_all = "lowercase")]
pub enum PaymentFrequency {
    #[default]
    Monthly,
    BiWeekly,
    Weekly,
    Quarterly,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, Default, PartialEq)]
#[sqlx(type_name = "payment_plan_status", rename_all = "snake_case")]
pub enum PaymentPlanStatus {
    #[default]
    Proposed,
    Active,
    Completed,
    Defaulted,
    Cancelled,
}

#[derive(Debug, Deserialize, Validate)]
pub struct CreatePaymentPlanRequest {
    pub debt_id: Uuid,
    #[validate(range(min = 1))]
    pub installments: i32,
    pub frequency: PaymentFrequency,
    pub start_date: NaiveDate,
    pub notes: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdatePaymentPlanRequest {
    pub status: Option<PaymentPlanStatus>,
    pub next_payment_date: Option<NaiveDate>,
    pub notes: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct RecordPaymentRequest {
    pub amount: f64,
    pub payment_date: NaiveDate,
    pub notes: Option<String>,
}

/// AI-suggested payment plan
#[derive(Debug, Serialize, Deserialize)]
pub struct SuggestedPaymentPlan {
    pub installments: i32,
    pub installment_amount: f64,
    pub frequency: PaymentFrequency,
    pub reasoning: String,
    pub estimated_completion_date: NaiveDate,
}
