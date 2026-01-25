use axum::{
    async_trait,
    extract::{FromRequest, Request},
    Json,
};
use serde::de::DeserializeOwned;
use validator::Validate;
use crate::AppError;

/// A wrapper around `Json` that automatically validates the inner value.
pub struct ValidatedJson<T>(pub T);

#[async_trait]
impl<T, S> FromRequest<S> for ValidatedJson<T>
where
    T: DeserializeOwned + Validate,
    S: Send + Sync,
{
    type Rejection = AppError;

    async fn from_request(req: Request, state: &S) -> Result<Self, Self::Rejection> {
        let Json(value) = Json::<T>::from_request(req, state)
            .await
            .map_err(|e| AppError::Validation(format!("Json parse error: {}", e)))?;

        value.validate().map_err(|e| {
            AppError::Validation(format!("Validation error: {}", e))
        })?;

        Ok(ValidatedJson(value))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{
        body::Body,
        http::{Request, StatusCode},
        routing::post,
        Router,
    };
    use serde::{Deserialize, Serialize};
    use tower::ServiceExt; // for oneshot

    #[derive(Debug, Deserialize, Validate, Serialize)]
    struct TestRequest {
        #[validate(length(min = 5))]
        name: String,
    }

    async fn test_handler(ValidatedJson(_payload): ValidatedJson<TestRequest>) -> StatusCode {
        StatusCode::OK
    }

    #[tokio::test]
    async fn test_validation_success() {
        let app = Router::new().route("/test", post(test_handler));

        let response = app
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/test")
                    .header("Content-Type", "application/json")
                    .body(Body::from(serde_json::to_string(&TestRequest {
                        name: "ValidName".to_string(),
                    }).unwrap()))
                    .unwrap(),
            )
            .await
            .unwrap();

        assert_eq!(response.status(), StatusCode::OK);
    }

    #[tokio::test]
    async fn test_validation_failure() {
        let app = Router::new().route("/test", post(test_handler));

        let response = app
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/test")
                    .header("Content-Type", "application/json")
                    .body(Body::from(serde_json::to_string(&TestRequest {
                        name: "Bad".to_string(),
                    }).unwrap()))
                    .unwrap(),
            )
            .await
            .unwrap();

        assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    }
}
