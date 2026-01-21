use axum::{
    extract::{Path, State},
    Json,
};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use crate::{AppState, Result};
use crate::models::{DunningRun, StartDunningRunRequest, PauseDunningRequest};
use crate::services::dunning_service::DunningService;

/// List dunning runs
pub async fn list_dunning_runs(
    State(_state): State<AppState>,
) -> Result<Json<Vec<DunningRun>>> {
    let runs = DunningService::get_dunning_runs().await?;
    Ok(Json(runs))
}

/// Start a dunning run
pub async fn start_dunning_run(
    State(_state): State<AppState>,
    Json(req): Json<StartDunningRunRequest>,
) -> Result<Json<DunningRun>> {
    let run = DunningService::trigger_dunning_run(
        req.client_id, 
        req.dunning_level, 
        req.preview_only.unwrap_or(false)
    ).await?;
    Ok(Json(run))
}

/// Pause dunning for a debt
pub async fn pause_dunning(
    State(_state): State<AppState>,
    Path(debt_id): Path<Uuid>,
    Json(req): Json<PauseDunningRequest>,
) -> Result<Json<()>> {
    DunningService::pause_dunning(debt_id, req.reason, req.until).await?;
    Ok(Json(()))
}

/// Resume dunning for a debt
pub async fn resume_dunning(
    State(_state): State<AppState>,
    Path(debt_id): Path<Uuid>,
) -> Result<Json<()>> {
    DunningService::resume_dunning(debt_id).await?;
    Ok(Json(()))
}

/// Send dunning immediately for a debt
pub async fn send_dunning_now(
    State(_state): State<AppState>,
    Path(debt_id): Path<Uuid>,
) -> Result<Json<()>> {
    DunningService::send_dunning_now(debt_id).await?;
    Ok(Json(()))
}
