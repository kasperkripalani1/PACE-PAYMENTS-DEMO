use axum::{
    extract::{Path, Query, State},
    Json,
};
use serde::Deserialize;
use uuid::Uuid;
use chrono::Utc;
use crate::{AppState, Result, AppError};
use crate::models::{Client, CreateClientRequest, ClientWithStats};

#[derive(Debug, Deserialize)]
pub struct ListClientsQuery {
    pub page: Option<i64>,
    pub per_page: Option<i64>,
    pub search: Option<String>,
    pub status: Option<String>,
}

/// List all clients with optional stats
/// TODO: Re-enable full SQL queries when database schema is stable
pub async fn list_clients(
    State(_state): State<AppState>,
    Query(query): Query<ListClientsQuery>,
) -> Result<Json<Vec<ClientWithStats>>> {
    let _page = query.page.unwrap_or(1);
    let _per_page = query.per_page.unwrap_or(20).min(100);
    
    // Return mock data for now - will connect to DB when schema is complete
    let mock_clients = vec![
        ClientWithStats {
            client: Client {
                id: Uuid::new_v4(),
                company_name: "Sparkasse München".to_string(),
                display_name: Some("Sparkasse".to_string()),
                registration_number: Some("HRB 12345".to_string()),
                tax_id: Some("DE123456789".to_string()),
                contact_person: Some("Max Mustermann".to_string()),
                email: "kontakt@sparkasse-muenchen.de".to_string(),
                phone: Some("+49 89 12345".to_string()),
                website: Some("https://sparkasse-muenchen.de".to_string()),
                street: Some("Sendlinger Straße 1".to_string()),
                postal_code: Some("80331".to_string()),
                city: Some("München".to_string()),
                country: "DE".to_string(),
                logo_url: None,
                primary_color: Some("#ed1c24".to_string()),
                secondary_color: None,
                email_footer: None,
                letter_header: None,
                portal_enabled: true,
                portal_user_id: None,
                status: "active".to_string(),
                onboarding_completed: true,
                onboarded_at: Some(Utc::now()),
                notes: None,
                created_at: Utc::now(),
                updated_at: Utc::now(),
            },
            active_cases: 42,
            total_outstanding: 125000.50,
            collected_this_month: 15000.00,
            sla_compliance_rate: 95.5,
        },
    ];
    
    tracing::info!("Listed {} clients", mock_clients.len());
    Ok(Json(mock_clients))
}

/// Get a specific client by ID
pub async fn get_client(
    State(_state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<ClientWithStats>> {
    // Return mock client for now
    Ok(Json(ClientWithStats {
        client: Client {
            id,
            company_name: "Demo Client".to_string(),
            display_name: None,
            registration_number: None,
            tax_id: None,
            contact_person: None,
            email: "demo@example.com".to_string(),
            phone: None,
            website: None,
            street: None,
            postal_code: None,
            city: None,
            country: "DE".to_string(),
            logo_url: None,
            primary_color: None,
            secondary_color: None,
            email_footer: None,
            letter_header: None,
            portal_enabled: false,
            portal_user_id: None,
            status: "active".to_string(),
            onboarding_completed: false,
            onboarded_at: None,
            notes: None,
            created_at: Utc::now(),
            updated_at: Utc::now(),
        },
        active_cases: 0,
        total_outstanding: 0.0,
        collected_this_month: 0.0,
        sla_compliance_rate: 100.0,
    }))
}

/// Create a new client
pub async fn create_client(
    State(_state): State<AppState>,
    Json(req): Json<CreateClientRequest>,
) -> Result<Json<Client>> {
    tracing::info!("Creating client: {}", req.company_name);
    
    // Return mock created client for now
    Ok(Json(Client {
        id: Uuid::new_v4(),
        company_name: req.company_name,
        display_name: req.display_name,
        registration_number: req.registration_number,
        tax_id: req.tax_id,
        contact_person: req.contact_person,
        email: req.email,
        phone: req.phone,
        website: req.website,
        street: req.street,
        postal_code: req.postal_code,
        city: req.city,
        country: req.country.unwrap_or_else(|| "DE".to_string()),
        logo_url: None,
        primary_color: None,
        secondary_color: None,
        email_footer: None,
        letter_header: None,
        portal_enabled: false,
        portal_user_id: None,
        status: "active".to_string(),
        onboarding_completed: false,
        onboarded_at: None,
        notes: None,
        created_at: Utc::now(),
        updated_at: Utc::now(),
    }))
}

/// Update a client
pub async fn update_client(
    State(_state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(req): Json<CreateClientRequest>,
) -> Result<Json<Client>> {
    tracing::info!("Updating client: {}", id);
    
    // Return mock updated client for now
    Ok(Json(Client {
        id,
        company_name: req.company_name,
        display_name: req.display_name,
        registration_number: req.registration_number,
        tax_id: req.tax_id,
        contact_person: req.contact_person,
        email: req.email,
        phone: req.phone,
        website: req.website,
        street: req.street,
        postal_code: req.postal_code,
        city: req.city,
        country: req.country.unwrap_or_else(|| "DE".to_string()),
        logo_url: None,
        primary_color: None,
        secondary_color: None,
        email_footer: None,
        letter_header: None,
        portal_enabled: false,
        portal_user_id: None,
        status: "active".to_string(),
        onboarding_completed: false,
        onboarded_at: None,
        notes: None,
        created_at: Utc::now(),
        updated_at: Utc::now(),
    }))
}
