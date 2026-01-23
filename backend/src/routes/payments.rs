use axum::{
    extract::{Path, Query, State},
    Json,
};
use bigdecimal::BigDecimal;
use serde::Deserialize;
use uuid::Uuid;
use crate::{AppState, Result, AppError};
use crate::models::{PaymentPlan, CreatePaymentPlanRequest, UpdatePaymentPlanRequest, PaymentFrequency, PaymentPlanStatus, DebtStatus};

#[derive(Debug, Deserialize)]
pub struct ListPaymentPlansQuery {
    pub page: Option<i64>,
    pub per_page: Option<i64>,
    pub debtor_id: Option<Uuid>,
    pub debt_id: Option<Uuid>,
    pub status: Option<String>,
}

/// List all payment plans
pub async fn list_payment_plans(
    State(state): State<AppState>,
    Query(query): Query<ListPaymentPlansQuery>,
) -> Result<Json<Vec<PaymentPlan>>> {
    let page = query.page.unwrap_or(1);
    let per_page = query.per_page.unwrap_or(20).min(100);
    let offset = (page - 1) * per_page;
    
    let plans = if let Some(debtor_id) = query.debtor_id {
        sqlx::query_as!(
            PaymentPlan,
            r#"
            SELECT 
                id, debt_id, debtor_id,
                total_amount::float8 as "total_amount!",
                installments, 
                installment_amount::float8 as "installment_amount!",
                frequency as "frequency: PaymentFrequency",
                start_date, next_payment_date,
                status as "status: PaymentPlanStatus",
                amount_paid::float8 as "amount_paid!",
                installments_completed, notes, created_at, updated_at
            FROM payment_plans 
            WHERE debtor_id = $1
            ORDER BY created_at DESC 
            LIMIT $2 OFFSET $3
            "#,
            debtor_id,
            per_page,
            offset
        )
        .fetch_all(&state.db)
        .await?
    } else if let Some(debt_id) = query.debt_id {
        sqlx::query_as!(
            PaymentPlan,
            r#"
            SELECT 
                id, debt_id, debtor_id,
                total_amount::float8 as "total_amount!",
                installments, 
                installment_amount::float8 as "installment_amount!",
                frequency as "frequency: PaymentFrequency",
                start_date, next_payment_date,
                status as "status: PaymentPlanStatus",
                amount_paid::float8 as "amount_paid!",
                installments_completed, notes, created_at, updated_at
            FROM payment_plans 
            WHERE debt_id = $1
            ORDER BY created_at DESC 
            LIMIT $2 OFFSET $3
            "#,
            debt_id,
            per_page,
            offset
        )
        .fetch_all(&state.db)
        .await?
    } else {
        sqlx::query_as!(
            PaymentPlan,
            r#"
            SELECT 
                id, debt_id, debtor_id,
                total_amount::float8 as "total_amount!",
                installments, 
                installment_amount::float8 as "installment_amount!",
                frequency as "frequency: PaymentFrequency",
                start_date, next_payment_date,
                status as "status: PaymentPlanStatus",
                amount_paid::float8 as "amount_paid!",
                installments_completed, notes, created_at, updated_at
            FROM payment_plans 
            ORDER BY created_at DESC 
            LIMIT $1 OFFSET $2
            "#,
            per_page,
            offset
        )
        .fetch_all(&state.db)
        .await?
    };
    
    tracing::info!("Listed {} payment plans", plans.len());
    Ok(Json(plans))
}

/// Create a new payment plan
pub async fn create_payment_plan(
    State(state): State<AppState>,
    Json(req): Json<CreatePaymentPlanRequest>,
) -> Result<Json<PaymentPlan>> {
    tracing::info!("Creating payment plan for debt: {}", req.debt_id);
    
    // Get the debt and verify it exists
    let debt = sqlx::query!(
        r#"
        SELECT id, debtor_id, current_amount::float8 as "current_amount!" 
        FROM debts WHERE id = $1
        "#,
        req.debt_id
    )
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Debt {} not found", req.debt_id)))?;
    
    let total_amount = debt.current_amount;
    let installment_amount = total_amount / req.installments as f64;
    let total_amount_bd = BigDecimal::try_from(total_amount).unwrap_or_default();
    let installment_amount_bd = BigDecimal::try_from(installment_amount).unwrap_or_default();
    
    // Calculate next payment date based on frequency
    let next_payment_date = req.start_date;
    
    let plan = sqlx::query_as!(
        PaymentPlan,
        r#"
        INSERT INTO payment_plans (
            debt_id, debtor_id, total_amount, installments, installment_amount,
            frequency, start_date, next_payment_date, notes
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING 
            id, debt_id, debtor_id,
            total_amount::float8 as "total_amount!",
            installments, 
            installment_amount::float8 as "installment_amount!",
            frequency as "frequency: PaymentFrequency",
            start_date, next_payment_date,
            status as "status: PaymentPlanStatus",
            amount_paid::float8 as "amount_paid!",
            installments_completed, notes, created_at, updated_at
        "#,
        req.debt_id,
        debt.debtor_id,
        total_amount_bd,
        req.installments,
        installment_amount_bd,
        req.frequency as PaymentFrequency,
        req.start_date,
        next_payment_date,
        req.notes
    )
    .fetch_one(&state.db)
    .await?;
    
    tracing::info!("Created payment plan: {}", plan.id);
    Ok(Json(plan))
}

/// Get a specific payment plan by ID
pub async fn get_payment_plan(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<PaymentPlan>> {
    let plan = sqlx::query_as!(
        PaymentPlan,
        r#"
        SELECT 
            id, debt_id, debtor_id,
            total_amount::float8 as "total_amount!",
            installments, 
            installment_amount::float8 as "installment_amount!",
            frequency as "frequency: PaymentFrequency",
            start_date, next_payment_date,
            status as "status: PaymentPlanStatus",
            amount_paid::float8 as "amount_paid!",
            installments_completed, notes, created_at, updated_at
        FROM payment_plans 
        WHERE id = $1
        "#,
        id
    )
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Payment plan {} not found", id)))?;
    
    Ok(Json(plan))
}

/// Update a payment plan
pub async fn update_payment_plan(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(req): Json<UpdatePaymentPlanRequest>,
) -> Result<Json<PaymentPlan>> {
    // Check if plan exists
    let existing = sqlx::query!("SELECT id, debt_id FROM payment_plans WHERE id = $1", id)
        .fetch_optional(&state.db)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("Payment plan {} not found", id)))?;
    
    let plan = sqlx::query_as!(
        PaymentPlan,
        r#"
        UPDATE payment_plans SET
            status = COALESCE($2, status),
            next_payment_date = COALESCE($3, next_payment_date),
            notes = COALESCE($4, notes)
        WHERE id = $1
        RETURNING 
            id, debt_id, debtor_id,
            total_amount::float8 as "total_amount!",
            installments, 
            installment_amount::float8 as "installment_amount!",
            frequency as "frequency: PaymentFrequency",
            start_date, next_payment_date,
            status as "status: PaymentPlanStatus",
            amount_paid::float8 as "amount_paid!",
            installments_completed, notes, created_at, updated_at
        "#,
        existing.id,
        req.status.clone() as Option<PaymentPlanStatus>,
        req.next_payment_date,
        req.notes
    )
    .fetch_one(&state.db)
    .await?;
    
    // If status changed to Active, update the debt status
    if req.status == Some(PaymentPlanStatus::Active) {
        sqlx::query!(
            "UPDATE debts SET status = $1 WHERE id = $2",
            DebtStatus::PaymentPlanActive as DebtStatus,
            existing.debt_id
        )
        .execute(&state.db)
        .await?;
    }
    
    tracing::info!("Updated payment plan: {}", id);
    Ok(Json(plan))
}
