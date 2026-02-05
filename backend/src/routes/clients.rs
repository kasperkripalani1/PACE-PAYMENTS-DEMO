use axum::{
    extract::{Path, Query, State},
    Json,
};
use serde::Deserialize;
use uuid::Uuid;
use crate::{AppState, Result, AppError};
use crate::middleware::validation::ValidatedJson;
use crate::models::{Client, CreateClientRequest, ClientWithStats};

#[derive(Debug, Deserialize)]
pub struct ListClientsQuery {
    pub page: Option<i64>,
    pub per_page: Option<i64>,
    pub search: Option<String>,
    pub status: Option<String>,
}

/// List all clients with stats
pub async fn list_clients(
    State(state): State<AppState>,
    Query(query): Query<ListClientsQuery>,
) -> Result<Json<Vec<ClientWithStats>>> {
    let page = query.page.unwrap_or(1);
    let per_page = query.per_page.unwrap_or(20).min(100);
    let offset = (page - 1) * per_page;
    
    let clients = sqlx::query_as!(
        Client,
        r#"
        SELECT 
            id, company_name, display_name, registration_number, tax_id,
            contact_person, 
            COALESCE(email, '') as "email!", phone, website,
            street, postal_code, city, 
            COALESCE(country, 'DE') as "country!",
            logo_url, primary_color, secondary_color, email_footer, letter_header,
            COALESCE(portal_enabled, false) as "portal_enabled!", portal_user_id, 
            COALESCE(status, 'active') as "status!", 
            COALESCE(onboarding_completed, false) as "onboarding_completed!", onboarded_at,
            notes, created_at, updated_at
        FROM clients 
        WHERE status = COALESCE($1, status)
        ORDER BY company_name ASC 
        LIMIT $2 OFFSET $3
        "#,
        query.status,
        per_page,
        offset
    )
    .fetch_all(&state.db)
    .await?;
    
    // Get stats for each client
    let mut clients_with_stats = Vec::new();
    for client in clients {
        let stats = sqlx::query!(
            r#"
            SELECT 
                COUNT(*) FILTER (WHERE d.status NOT IN ('paid_in_full', 'written_off')) as "active_cases!",
                COALESCE(SUM(d.current_amount) FILTER (WHERE d.status NOT IN ('paid_in_full', 'written_off')), 0)::float8 as "total_outstanding!",
                COALESCE(SUM(d.original_amount - d.current_amount) FILTER (
                    WHERE d.updated_at >= date_trunc('month', CURRENT_DATE)
                ), 0)::float8 as "collected_this_month!"
            FROM debts d
            WHERE d.client_id = $1
            "#,
            client.id
        )
        .fetch_one(&state.db)
        .await?;
        
        clients_with_stats.push(ClientWithStats {
            client,
            active_cases: stats.active_cases,
            total_outstanding: stats.total_outstanding,
            collected_this_month: stats.collected_this_month,
            sla_compliance_rate: 95.0, // TODO: Calculate from sla_tracking table
        });
    }
    
    tracing::info!("Listed {} clients", clients_with_stats.len());
    Ok(Json(clients_with_stats))
}

/// Get a specific client by ID
pub async fn get_client(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<ClientWithStats>> {
    let client = sqlx::query_as!(
        Client,
        r#"
        SELECT 
            id, company_name, display_name, registration_number, tax_id,
            contact_person, 
            COALESCE(email, '') as "email!", phone, website,
            street, postal_code, city, 
            COALESCE(country, 'DE') as "country!",
            logo_url, primary_color, secondary_color, email_footer, letter_header,
            COALESCE(portal_enabled, false) as "portal_enabled!", portal_user_id, 
            COALESCE(status, 'active') as "status!", 
            COALESCE(onboarding_completed, false) as "onboarding_completed!", onboarded_at,
            notes, created_at, updated_at
        FROM clients 
        WHERE id = $1
        "#,
        id
    )
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Client {} not found", id)))?;
    
    let stats = sqlx::query!(
        r#"
        SELECT 
            COUNT(*) FILTER (WHERE d.status NOT IN ('paid_in_full', 'written_off')) as "active_cases!",
            COALESCE(SUM(d.current_amount) FILTER (WHERE d.status NOT IN ('paid_in_full', 'written_off')), 0)::float8 as "total_outstanding!",
            COALESCE(SUM(d.original_amount - d.current_amount) FILTER (
                WHERE d.updated_at >= date_trunc('month', CURRENT_DATE)
            ), 0)::float8 as "collected_this_month!"
        FROM debts d
        WHERE d.client_id = $1
        "#,
        id
    )
    .fetch_one(&state.db)
    .await?;
    
    Ok(Json(ClientWithStats {
        client,
        active_cases: stats.active_cases,
        total_outstanding: stats.total_outstanding,
        collected_this_month: stats.collected_this_month,
        sla_compliance_rate: 95.0,
    }))
}

/// Create a new client
pub async fn create_client(
    State(state): State<AppState>,
    ValidatedJson(req): ValidatedJson<CreateClientRequest>,
) -> Result<Json<Client>> {
    tracing::info!("Creating client: {}", req.company_name);
    
    let client = sqlx::query_as!(
        Client,
        r#"
        INSERT INTO clients (
            company_name, display_name, registration_number, tax_id,
            contact_person, email, phone, website,
            street, postal_code, city, country
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, COALESCE($12, 'DE'))
        RETURNING 
            id, company_name, display_name, registration_number, tax_id,
            contact_person, 
            COALESCE(email, '') as "email!", phone, website,
            street, postal_code, city, 
            COALESCE(country, 'DE') as "country!",
            logo_url, primary_color, secondary_color, email_footer, letter_header,
            COALESCE(portal_enabled, false) as "portal_enabled!", portal_user_id, 
            COALESCE(status, 'active') as "status!", 
            COALESCE(onboarding_completed, false) as "onboarding_completed!", onboarded_at,
            notes, created_at, updated_at
        "#,
        req.company_name,
        req.display_name,
        req.registration_number,
        req.tax_id,
        req.contact_person,
        req.email,
        req.phone,
        req.website,
        req.street,
        req.postal_code,
        req.city,
        req.country
    )
    .fetch_one(&state.db)
    .await?;
    
    tracing::info!("Created client: {}", client.id);
    Ok(Json(client))
}

/// Update a client
pub async fn update_client(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    ValidatedJson(req): ValidatedJson<CreateClientRequest>,
) -> Result<Json<Client>> {
    // Check if client exists
    let existing = sqlx::query!("SELECT id FROM clients WHERE id = $1", id)
        .fetch_optional(&state.db)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("Client {} not found", id)))?;
    
    let client = sqlx::query_as!(
        Client,
        r#"
        UPDATE clients SET
            company_name = $2,
            display_name = $3,
            registration_number = $4,
            tax_id = $5,
            contact_person = $6,
            email = $7,
            phone = $8,
            website = $9,
            street = $10,
            postal_code = $11,
            city = $12,
            country = COALESCE($13, country)
        WHERE id = $1
        RETURNING 
            id, company_name, display_name, registration_number, tax_id,
            contact_person, 
            COALESCE(email, '') as "email!", phone, website,
            street, postal_code, city, 
            COALESCE(country, 'DE') as "country!",
            logo_url, primary_color, secondary_color, email_footer, letter_header,
            COALESCE(portal_enabled, false) as "portal_enabled!", portal_user_id, 
            COALESCE(status, 'active') as "status!", 
            COALESCE(onboarding_completed, false) as "onboarding_completed!", onboarded_at,
            notes, created_at, updated_at
        "#,
        existing.id,
        req.company_name,
        req.display_name,
        req.registration_number,
        req.tax_id,
        req.contact_person,
        req.email,
        req.phone,
        req.website,
        req.street,
        req.postal_code,
        req.city,
        req.country
    )
    .fetch_one(&state.db)
    .await?;
    
    tracing::info!("Updated client: {}", id);
    Ok(Json(client))
}
