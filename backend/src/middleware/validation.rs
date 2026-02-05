use axum::{
    async_trait,
    extract::{FromRequest, Request},
    Json,
};
use validator::Validate;
use crate::error::AppError;

#[derive(Debug, Clone, Copy, Default)]
pub struct ValidatedJson<T>(pub T);

#[async_trait]
impl<T, S> FromRequest<S> for ValidatedJson<T>
where
    T: Validate + 'static,
    Json<T>: FromRequest<S, Rejection = axum::extract::rejection::JsonRejection>,
    S: Send + Sync,
{
    type Rejection = AppError;

    async fn from_request(req: Request, state: &S) -> Result<Self, Self::Rejection> {
        let Json(value) = Json::<T>::from_request(req, state)
            .await
            .map_err(|e| AppError::Validation(e.to_string()))?;

        value.validate().map_err(|e| {
            AppError::Validation(e.to_string())
        })?;

        Ok(ValidatedJson(value))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{
        routing::post,
        Router,
        http::StatusCode,
        body::Body,
    };
    use serde::Deserialize;
    use tower::ServiceExt; // for oneshot

    #[derive(Debug, Deserialize, Validate)]
    struct TestPayload {
        #[validate(length(min = 3))]
        name: String,
    }

    async fn handler(ValidatedJson(_payload): ValidatedJson<TestPayload>) -> StatusCode {
        StatusCode::OK
    }

    #[tokio::test]
    async fn test_valid_json() {
        let app = Router::new().route("/", post(handler));

        let response = app
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/")
                    .header("Content-Type", "application/json")
                    .body(Body::from(r#"{"name": "Bob"}"#))
                    .unwrap(),
            )
            .await
            .unwrap();

        assert_eq!(response.status(), StatusCode::OK);
    }

    #[tokio::test]
    async fn test_invalid_json() {
        let app = Router::new().route("/", post(handler));

        let response = app
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/")
                    .header("Content-Type", "application/json")
                    .body(Body::from(r#"{"name": "Bo"}"#))
                    .unwrap(),
            )
            .await
            .unwrap();

        // AppError::Validation maps to 400 BAD_REQUEST
        assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    }
}
