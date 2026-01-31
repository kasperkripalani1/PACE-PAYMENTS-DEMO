use crate::models::{GenerateOutreachRequest, GeneratedMessage, SuggestedPaymentPlan};
use crate::services::ai_service::DebtorAnalysis;
use crate::{AppState, Result};
use axum::{
    extract::{Path, State},
    Json,
};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

/// Analyze a debtor using AI
pub async fn analyze_debtor(
    State(_state): State<AppState>,
    Path(debtor_id): Path<Uuid>,
) -> Result<Json<DebtorAnalysis>> {
    tracing::info!("AI analyzing debtor: {}", debtor_id);

    // TODO: Implement AI analysis
    Err(crate::AppError::AIService(
        "AI service not yet configured".to_string(),
    ))
}

/// Generate personalized outreach message
pub async fn generate_outreach(
    State(_state): State<AppState>,
    Path(debtor_id): Path<Uuid>,
    Json(req): Json<GenerateOutreachRequest>,
) -> Result<Json<GeneratedMessage>> {
    tracing::info!(
        "Generating outreach for debtor: {}, channel: {:?}",
        debtor_id,
        req.channel
    );

    Err(crate::AppError::AIService(
        "AI service not yet configured".to_string(),
    ))
}

/// Send AI-generated message
pub async fn send_message(
    State(_state): State<AppState>,
    Path(debtor_id): Path<Uuid>,
    Json(req): Json<SendAIMessageRequest>,
) -> Result<Json<MessageSentResponse>> {
    tracing::info!("Sending AI message to debtor: {}", debtor_id);
    let _ = req;

    Err(crate::AppError::AIService(
        "AI service not yet configured".to_string(),
    ))
}

#[derive(Debug, Deserialize)]
pub struct SendAIMessageRequest {
    pub message: GeneratedMessage,
    pub schedule_for: Option<chrono::DateTime<chrono::Utc>>,
}

#[derive(Debug, Serialize)]
pub struct MessageSentResponse {
    pub communication_id: Uuid,
    pub status: String,
    pub scheduled_for: Option<chrono::DateTime<chrono::Utc>>,
}
