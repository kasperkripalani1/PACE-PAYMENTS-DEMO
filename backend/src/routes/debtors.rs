use axum::{
    extract::{Path, Query, State},
    Json,
};
use serde::Deserialize;
use uuid::Uuid;
use crate::{AppState, Result, AppError};
use crate::middleware::validation::ValidatedJson;
use crate::models::{Debtor, CreateDebtorRequest, UpdateDebtorRequest, ContactMethod};

#[derive(Debug, Deserialize)]
pub struct ListQuery {
    pub page: Option<i64>,
    pub per_page: Option<i64>,
    pub search: Option<String>,
}

/// List all debtors with pagination
pub async fn list_debtors(
    State(state): State<AppState>,
    Query(query): Query<ListQuery>,
) -> Result<Json<Vec<Debtor>>> {
    let page = query.page.unwrap_or(1);
    let per_page = query.per_page.unwrap_or(20).min(100);
    let offset = (page - 1) * per_page;
    
    let debtors = if let Some(search) = query.search {
        let search_pattern = format!("%{}%", search.to_lowercase());
        sqlx::query_as!(
            Debtor,
            r#"
            SELECT 
                id, first_name, last_name, email, phone, address, city, postal_code,
                country, date_of_birth, national_id, ai_profile, risk_score,
                preferred_contact as "preferred_contact: ContactMethod",
                notes, is_active, created_at, updated_at
            FROM debtors 
            WHERE is_active = true 
              AND (LOWER(first_name) LIKE $1 OR LOWER(last_name) LIKE $1 OR LOWER(email) LIKE $1)
            ORDER BY created_at DESC 
            LIMIT $2 OFFSET $3
            "#,
            search_pattern,
            per_page,
            offset
        )
        .fetch_all(&state.db)
        .await?
    } else {
        sqlx::query_as!(
            Debtor,
            r#"
            SELECT 
                id, first_name, last_name, email, phone, address, city, postal_code,
                country, date_of_birth, national_id, ai_profile, risk_score,
                preferred_contact as "preferred_contact: ContactMethod",
                notes, is_active, created_at, updated_at
            FROM debtors 
            WHERE is_active = true
            ORDER BY created_at DESC 
            LIMIT $1 OFFSET $2
            "#,
            per_page,
            offset
        )
        .fetch_all(&state.db)
        .await?
    };
    
    tracing::info!("Listed {} debtors (page {})", debtors.len(), page);
    Ok(Json(debtors))
}

/// Create a new debtor
pub async fn create_debtor(
    State(state): State<AppState>,
    ValidatedJson(req): ValidatedJson<CreateDebtorRequest>,
) -> Result<Json<Debtor>> {
    tracing::info!("Creating debtor: {} {}", req.first_name, req.last_name);
    
    let preferred_contact = req.preferred_contact.unwrap_or_default();
    
    let debtor = sqlx::query_as!(
        Debtor,
        r#"
        INSERT INTO debtors (
            first_name, last_name, email, phone, address, city, postal_code,
            country, date_of_birth, national_id, preferred_contact, notes
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING 
            id, first_name, last_name, email, phone, address, city, postal_code,
            country, date_of_birth, national_id, ai_profile, risk_score,
            preferred_contact as "preferred_contact: ContactMethod",
            notes, is_active, created_at, updated_at
        "#,
        req.first_name,
        req.last_name,
        req.email,
        req.phone,
        req.address,
        req.city,
        req.postal_code,
        req.country,
        req.date_of_birth,
        req.national_id,
        preferred_contact as ContactMethod,
        req.notes
    )
    .fetch_one(&state.db)
    .await?;
    
    tracing::info!("Created debtor: {}", debtor.id);
    Ok(Json(debtor))
}

/// Get a specific debtor by ID
pub async fn get_debtor(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<Debtor>> {
    let debtor = sqlx::query_as!(
        Debtor,
        r#"
        SELECT 
            id, first_name, last_name, email, phone, address, city, postal_code,
            country, date_of_birth, national_id, ai_profile, risk_score,
            preferred_contact as "preferred_contact: ContactMethod",
            notes, is_active, created_at, updated_at
        FROM debtors 
        WHERE id = $1
        "#,
        id
    )
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Debtor {} not found", id)))?;
    
    Ok(Json(debtor))
}

/// Update a debtor
pub async fn update_debtor(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    ValidatedJson(req): ValidatedJson<UpdateDebtorRequest>,
) -> Result<Json<Debtor>> {
    // First check if debtor exists
    let existing = sqlx::query!("SELECT id FROM debtors WHERE id = $1", id)
        .fetch_optional(&state.db)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("Debtor {} not found", id)))?;
    
    // Build update query dynamically
    let debtor = sqlx::query_as!(
        Debtor,
        r#"
        UPDATE debtors SET
            first_name = COALESCE($2, first_name),
            last_name = COALESCE($3, last_name),
            email = COALESCE($4, email),
            phone = COALESCE($5, phone),
            address = COALESCE($6, address),
            city = COALESCE($7, city),
            postal_code = COALESCE($8, postal_code),
            country = COALESCE($9, country),
            date_of_birth = COALESCE($10, date_of_birth),
            national_id = COALESCE($11, national_id),
            preferred_contact = COALESCE($12, preferred_contact),
            notes = COALESCE($13, notes)
        WHERE id = $1
        RETURNING 
            id, first_name, last_name, email, phone, address, city, postal_code,
            country, date_of_birth, national_id, ai_profile, risk_score,
            preferred_contact as "preferred_contact: ContactMethod",
            notes, is_active, created_at, updated_at
        "#,
        existing.id,
        req.first_name,
        req.last_name,
        req.email,
        req.phone,
        req.address,
        req.city,
        req.postal_code,
        req.country,
        req.date_of_birth,
        req.national_id,
        req.preferred_contact as Option<ContactMethod>,
        req.notes
    )
    .fetch_one(&state.db)
    .await?;
    
    tracing::info!("Updated debtor: {}", id);
    Ok(Json(debtor))
}

/// Delete a debtor (soft delete)
pub async fn delete_debtor(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<()>> {
    let result = sqlx::query!(
        "UPDATE debtors SET is_active = false WHERE id = $1 AND is_active = true",
        id
    )
    .execute(&state.db)
    .await?;
    
    if result.rows_affected() == 0 {
        return Err(AppError::NotFound(format!("Debtor {} not found", id)));
    }
    
    tracing::info!("Soft-deleted debtor: {}", id);
    Ok(Json(()))
}
