use crate::models::{
    Communication, CommunicationChannel, CommunicationDirection, CommunicationStatus,
};
use crate::{AppError, AppState, Result};
use axum::{
    extract::{Path, Query, State},
    Json,
};
use serde::Deserialize;
use uuid::Uuid;

#[derive(Debug, Deserialize)]
pub struct ListCommunicationsQuery {
    pub page: Option<i64>,
    pub per_page: Option<i64>,
    pub channel: Option<String>,
    pub status: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct CreateCommunicationRequest {
    pub debtor_id: Uuid,
    pub debt_id: Option<Uuid>,
    pub channel: CommunicationChannel,
    pub direction: Option<CommunicationDirection>,
    pub subject: Option<String>,
    pub content: String,
    pub ai_generated: Option<bool>,
    pub ai_agent_id: Option<String>,
}

/// List all communications with pagination
pub async fn list_communications(
    State(state): State<AppState>,
    Query(query): Query<ListCommunicationsQuery>,
) -> Result<Json<Vec<Communication>>> {
    let page = query.page.unwrap_or(1);
    let per_page = query.per_page.unwrap_or(50).min(100);
    let offset = (page - 1) * per_page;

    let communications = sqlx::query_as!(
        Communication,
        r#"
        SELECT 
            id, debtor_id, debt_id, 
            channel as "channel: CommunicationChannel",
            direction as "direction: CommunicationDirection",
            subject, content,
            status as "status: CommunicationStatus",
            ai_generated, ai_agent_id, sent_by_user_id,
            external_reference, sent_at, delivered_at, read_at, created_at
        FROM communications 
        ORDER BY created_at DESC 
        LIMIT $1 OFFSET $2
        "#,
        per_page,
        offset
    )
    .fetch_all(&state.db)
    .await?;

    tracing::info!("Listed {} communications", communications.len());
    Ok(Json(communications))
}

/// Get communications for a specific debtor
pub async fn get_debtor_communications(
    State(state): State<AppState>,
    Path(debtor_id): Path<Uuid>,
    Query(query): Query<ListCommunicationsQuery>,
) -> Result<Json<Vec<Communication>>> {
    let page = query.page.unwrap_or(1);
    let per_page = query.per_page.unwrap_or(50).min(100);
    let offset = (page - 1) * per_page;

    let communications = sqlx::query_as!(
        Communication,
        r#"
        SELECT 
            id, debtor_id, debt_id, 
            channel as "channel: CommunicationChannel",
            direction as "direction: CommunicationDirection",
            subject, content,
            status as "status: CommunicationStatus",
            ai_generated, ai_agent_id, sent_by_user_id,
            external_reference, sent_at, delivered_at, read_at, created_at
        FROM communications 
        WHERE debtor_id = $1
        ORDER BY created_at DESC 
        LIMIT $2 OFFSET $3
        "#,
        debtor_id,
        per_page,
        offset
    )
    .fetch_all(&state.db)
    .await?;

    tracing::info!(
        "Listed {} communications for debtor {}",
        communications.len(),
        debtor_id
    );
    Ok(Json(communications))
}

/// Get a specific communication by ID
pub async fn get_communication(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<Communication>> {
    let communication = sqlx::query_as!(
        Communication,
        r#"
        SELECT 
            id, debtor_id, debt_id, 
            channel as "channel: CommunicationChannel",
            direction as "direction: CommunicationDirection",
            subject, content,
            status as "status: CommunicationStatus",
            ai_generated, ai_agent_id, sent_by_user_id,
            external_reference, sent_at, delivered_at, read_at, created_at
        FROM communications 
        WHERE id = $1
        "#,
        id
    )
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Communication {} not found", id)))?;

    Ok(Json(communication))
}

/// Create a new communication
pub async fn create_communication(
    State(state): State<AppState>,
    Json(req): Json<CreateCommunicationRequest>,
) -> Result<Json<Communication>> {
    tracing::info!("Creating communication for debtor: {}", req.debtor_id);

    // Verify debtor exists
    let debtor_exists = sqlx::query!("SELECT id FROM debtors WHERE id = $1", req.debtor_id)
        .fetch_optional(&state.db)
        .await?;

    if debtor_exists.is_none() {
        return Err(AppError::NotFound(format!(
            "Debtor {} not found",
            req.debtor_id
        )));
    }

    let direction = req.direction.unwrap_or(CommunicationDirection::Outbound);
    let ai_generated = req.ai_generated.unwrap_or(false);

    let communication = sqlx::query_as!(
        Communication,
        r#"
        INSERT INTO communications (
            debtor_id, debt_id, channel, direction, subject, content, 
            ai_generated, ai_agent_id, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'draft')
        RETURNING 
            id, debtor_id, debt_id, 
            channel as "channel: CommunicationChannel",
            direction as "direction: CommunicationDirection",
            subject, content,
            status as "status: CommunicationStatus",
            ai_generated, ai_agent_id, sent_by_user_id,
            external_reference, sent_at, delivered_at, read_at, created_at
        "#,
        req.debtor_id,
        req.debt_id,
        req.channel as CommunicationChannel,
        direction as CommunicationDirection,
        req.subject,
        req.content,
        ai_generated,
        req.ai_agent_id
    )
    .fetch_one(&state.db)
    .await?;

    tracing::info!("Created communication: {}", communication.id);
    Ok(Json(communication))
}
