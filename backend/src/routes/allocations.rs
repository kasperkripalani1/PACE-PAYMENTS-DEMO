use axum::{
    extract::{Path, State, Json},
    routing::{get, post},
    Router,
};
use crate::{AppState, Result, AppError};

/// List unallocated payments
pub async fn list_unallocated(
    State(state): State<AppState>,
) -> Result<Json<Vec<serde_json::Value>>> {
    Ok(Json(vec![]))
}

/// Allocate a payment to a case
pub async fn allocate_payment(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<serde_json::Value>> {
    Err(AppError::Internal("Not implemented".to_string()))
}

/// Auto-allocate all possible payments
pub async fn auto_allocate(
    State(state): State<AppState>,
) -> Result<Json<serde_json::Value>> {
    Ok(Json(serde_json::json!({ "allocated": 0, "remaining": 0 })))
}

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/pending", get(list_unallocated))
        .route("/:id", post(allocate_payment))
        .route("/auto", post(auto_allocate))
}
