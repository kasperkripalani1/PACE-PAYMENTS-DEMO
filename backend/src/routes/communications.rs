use axum::{
    extract::{Path, Query, State},
    Json,
};
use serde::Deserialize;
use uuid::Uuid;
use crate::{AppState, Result};
use crate::models::Communication;

#[derive(Debug, Deserialize)]
pub struct ListCommunicationsQuery {
    pub page: Option<i64>,
    pub per_page: Option<i64>,
    pub channel: Option<String>,
    pub status: Option<String>,
}

/// List all communications
/// TODO: Re-enable SQL queries when database is connected
pub async fn list_communications(
    State(_state): State<AppState>,
    Query(_query): Query<ListCommunicationsQuery>,
) -> Result<Json<Vec<Communication>>> {
    // Return empty list for now - stub implementation
    tracing::info!("Listed 0 communications (stub)");
    Ok(Json(Vec::new()))
}

/// Get communications for a specific debtor
pub async fn get_debtor_communications(
    State(_state): State<AppState>,
    Path(debtor_id): Path<Uuid>,
    Query(_query): Query<ListCommunicationsQuery>,
) -> Result<Json<Vec<Communication>>> {
    // Return empty list for now - stub implementation
    tracing::info!("Listed 0 communications for debtor {} (stub)", debtor_id);
    Ok(Json(Vec::new()))
}
