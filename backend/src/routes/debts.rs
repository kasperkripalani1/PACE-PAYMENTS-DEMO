use axum::{
    extract::{Path, Query, State},
    Json,
};
use bigdecimal::BigDecimal;
use serde::Deserialize;
use uuid::Uuid;
use crate::{AppState, Result, AppError};
use crate::middleware::validation::ValidatedJson;
use crate::models::{Debt, CreateDebtRequest, UpdateDebtRequest, DebtStatus};

#[derive(Debug, Deserialize)]
pub struct ListDebtsQuery {
    pub page: Option<i64>,
    pub per_page: Option<i64>,
    pub debtor_id: Option<Uuid>,
    pub status: Option<String>,
}

/// List all debts with filtering
pub async fn list_debts(
    State(state): State<AppState>,
    Query(query): Query<ListDebtsQuery>,
) -> Result<Json<Vec<Debt>>> {
    let page = query.page.unwrap_or(1);
    let per_page = query.per_page.unwrap_or(20).min(100);
    let offset = (page - 1) * per_page;
    
    let debts = if let Some(debtor_id) = query.debtor_id {
        sqlx::query_as!(
            Debt,
            r#"
            SELECT 
                id, debtor_id, creditor_reference, 
                original_amount::float8 as "original_amount!",
                current_amount::float8 as "current_amount!",
                currency, status as "status: DebtStatus",
                debt_date, due_date, description, 
                interest_rate::float8 as "interest_rate: f64",
                fees::float8 as "fees!",
                assigned_agent_id, created_at, updated_at
            FROM debts 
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
    } else {
        sqlx::query_as!(
            Debt,
            r#"
            SELECT 
                id, debtor_id, creditor_reference, 
                original_amount::float8 as "original_amount!",
                current_amount::float8 as "current_amount!",
                currency, status as "status: DebtStatus",
                debt_date, due_date, description, 
                interest_rate::float8 as "interest_rate: f64",
                fees::float8 as "fees!",
                assigned_agent_id, created_at, updated_at
            FROM debts 
            ORDER BY created_at DESC 
            LIMIT $1 OFFSET $2
            "#,
            per_page,
            offset
        )
        .fetch_all(&state.db)
        .await?
    };
    
    tracing::info!("Listed {} debts", debts.len());
    Ok(Json(debts))
}

/// Create a new debt record
pub async fn create_debt(
    State(state): State<AppState>,
    ValidatedJson(req): ValidatedJson<CreateDebtRequest>,
) -> Result<Json<Debt>> {
    tracing::info!("Creating debt for debtor: {}", req.debtor_id);
    
    // Verify debtor exists
    let debtor_exists = sqlx::query!(
        "SELECT id FROM debtors WHERE id = $1 AND is_active = true",
        req.debtor_id
    )
    .fetch_optional(&state.db)
    .await?;
    
    if debtor_exists.is_none() {
        return Err(AppError::NotFound(format!("Debtor {} not found", req.debtor_id)));
    }
    
    let fees = BigDecimal::try_from(req.fees.unwrap_or(0.0)).unwrap_or_default();
    let original_amount = BigDecimal::try_from(req.original_amount).unwrap_or_default();
    let interest_rate = req.interest_rate.map(|r| BigDecimal::try_from(r).unwrap_or_default());
    
    let debt = sqlx::query_as!(
        Debt,
        r#"
        INSERT INTO debts (
            debtor_id, creditor_reference, original_amount, current_amount,
            currency, debt_date, due_date, description, interest_rate, fees,
            assigned_agent_id
        )
        VALUES ($1, $2, $3, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING 
            id, debtor_id, creditor_reference, 
            original_amount::float8 as "original_amount!",
            current_amount::float8 as "current_amount!",
            currency, status as "status: DebtStatus",
            debt_date, due_date, description, 
            interest_rate::float8 as "interest_rate: f64",
            fees::float8 as "fees!",
            assigned_agent_id, created_at, updated_at
        "#,
        req.debtor_id,
        req.creditor_reference,
        original_amount,
        req.currency,
        req.debt_date,
        req.due_date,
        req.description,
        interest_rate,
        fees,
        req.assigned_agent_id
    )
    .fetch_one(&state.db)
    .await?;
    
    tracing::info!("Created debt: {}", debt.id);
    Ok(Json(debt))
}

/// Get a specific debt by ID
pub async fn get_debt(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<Debt>> {
    let debt = sqlx::query_as!(
        Debt,
        r#"
        SELECT 
            id, debtor_id, creditor_reference, 
            original_amount::float8 as "original_amount!",
            current_amount::float8 as "current_amount!",
            currency, status as "status: DebtStatus",
            debt_date, due_date, description, 
            interest_rate::float8 as "interest_rate: f64",
            fees::float8 as "fees!",
            assigned_agent_id, created_at, updated_at
        FROM debts 
        WHERE id = $1
        "#,
        id
    )
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Debt {} not found", id)))?;
    
    Ok(Json(debt))
}

/// Update a debt record
pub async fn update_debt(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    ValidatedJson(req): ValidatedJson<UpdateDebtRequest>,
) -> Result<Json<Debt>> {
    // Check if debt exists
    let existing = sqlx::query!("SELECT id FROM debts WHERE id = $1", id)
        .fetch_optional(&state.db)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("Debt {} not found", id)))?;
    
    let debt = sqlx::query_as!(
        Debt,
        r#"
        UPDATE debts SET
            current_amount = COALESCE($2, current_amount),
            status = COALESCE($3, status),
            due_date = COALESCE($4, due_date),
            description = COALESCE($5, description),
            interest_rate = COALESCE($6, interest_rate),
            fees = COALESCE($7, fees),
            assigned_agent_id = COALESCE($8, assigned_agent_id)
        WHERE id = $1
        RETURNING 
            id, debtor_id, creditor_reference, 
            original_amount::float8 as "original_amount!",
            current_amount::float8 as "current_amount!",
            currency, status as "status: DebtStatus",
            debt_date, due_date, description, 
            interest_rate::float8 as "interest_rate: f64",
            fees::float8 as "fees!",
            assigned_agent_id, created_at, updated_at
        "#,
        existing.id,
        req.current_amount.map(|a| BigDecimal::try_from(a).unwrap_or_default()),
        req.status as Option<DebtStatus>,
        req.due_date,
        req.description,
        req.interest_rate.map(|r| BigDecimal::try_from(r).unwrap_or_default()),
        req.fees.map(|f| BigDecimal::try_from(f).unwrap_or_default()),
        req.assigned_agent_id
    )
    .fetch_one(&state.db)
    .await?;
    
    tracing::info!("Updated debt: {}", id);
    Ok(Json(debt))
}
