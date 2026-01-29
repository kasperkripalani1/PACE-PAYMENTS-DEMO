use axum::{
    async_trait,
    extract::{FromRequest, Request},
    Json,
    response::{IntoResponse, Response},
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
        // First deserialize using axum's built-in Json extractor
        let Json(value) = Json::<T>::from_request(req, state)
            .await
            .map_err(|e| AppError::Validation(format!("Invalid JSON: {}", e)))?;

        // Then validate the struct
        value.validate().map_err(|e| {
            // Convert validation errors to string
            // In a real app, we might want to return structured JSON errors
            AppError::Validation(format!("Validation failed: {}", e))
        })?;

        Ok(ValidatedJson(value))
    }
}

impl<T> IntoResponse for ValidatedJson<T>
where
    T: serde::Serialize,
{
    fn into_response(self) -> Response {
        Json(self.0).into_response()
    }
}
