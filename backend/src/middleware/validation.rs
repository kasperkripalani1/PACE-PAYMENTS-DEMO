use axum::{
    async_trait,
    extract::{FromRequest, Request},
    Json,
};
use serde::de::DeserializeOwned;
use validator::Validate;
use crate::AppError;

#[derive(Debug, Clone, Copy, Default)]
pub struct ValidatedJson<T>(pub T);

#[async_trait]
impl<T, S> FromRequest<S> for ValidatedJson<T>
where
    T: DeserializeOwned + Validate,
    S: Send + Sync,
{
    type Rejection = AppError;

    async fn from_request(req: Request, state: &S) -> Result<Self, Self::Rejection> {
        let Json(value) = Json::<T>::from_request(req, state).await.map_err(|e| {
            tracing::warn!("JSON deserialize failed: {}", e);
            AppError::Validation("Invalid JSON body".to_string())
        })?;

        value.validate().map_err(|e| {
            tracing::warn!("Input validation failed: {}", e);
            AppError::Validation(e.to_string())
        })?;

        Ok(ValidatedJson(value))
    }
}
