use crate::models::{CreateReplyRequest, NegotiationMessage, NegotiationThread, User};
use crate::{AppError, AppState, Result};
use axum::{
    extract::{Json, Path, State},
    routing::{get, post},
    Router,
};

/// List negotiation threads for the inbox
pub async fn list_negotiations(
    State(state): State<AppState>,
    // TODO: Extract user from auth middleware
    // Extension(user): Extension<User>,
) -> Result<Json<Vec<NegotiationThread>>> {
    // Mock implementation for now - needs DB schema update
    Ok(Json(vec![]))
}

/// Get a specific negotiation thread
pub async fn get_negotiation(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<NegotiationThread>> {
    Err(AppError::NotFound(format!("Negotiation {} not found", id)))
}

/// Send a reply to a negotiation
pub async fn send_reply(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(req): Json<CreateReplyRequest>,
) -> Result<Json<NegotiationMessage>> {
    Err(AppError::Internal("Not implemented".to_string()))
}

/// Get AI suggested draft
pub async fn get_suggested_draft(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<String>> {
    // This would call the AI service
    Ok(Json(
        "Dear Customer, we understand your situation...".to_string(),
    ))
}

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(list_negotiations))
        .route("/:id", get(get_negotiation))
        .route("/:id/reply", post(send_reply))
        .route("/:id/suggested-draft", get(get_suggested_draft))
}
