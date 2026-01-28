use axum::{
    async_trait,
    extract::{FromRequest, Request},
    Json,
};
use serde::de::DeserializeOwned;
use validator::Validate;
use crate::error::AppError;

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
        // First extract the JSON using the standard Json extractor
        let Json(value) = Json::<T>::from_request(req, state)
            .await
            .map_err(|e| AppError::Validation(format!("Invalid JSON: {}", e)))?;

        // Then validate it using the validator crate
        value.validate().map_err(|e| {
            AppError::Validation(format!("Validation failed: {}", e))
        })?;

        Ok(ValidatedJson(value))
    }
}

#[cfg(test)]
mod tests {
    use crate::models::CreateUserRequest;
    use validator::Validate;

    #[test]
    fn test_create_user_validation() {
        let req = CreateUserRequest {
            email: "invalid-email".to_string(),
            password: "short".to_string(),
            name: "".to_string(),
        };

        let result = req.validate();
        assert!(result.is_err());

        let errors = result.unwrap_err();
        assert!(errors.field_errors().contains_key("email"));
        assert!(errors.field_errors().contains_key("password"));
        assert!(errors.field_errors().contains_key("name"));
    }

    #[test]
    fn test_valid_user() {
        let req = CreateUserRequest {
            email: "test@example.com".to_string(),
            password: "password123".to_string(),
            name: "Test User".to_string(),
        };

        let result = req.validate();
        assert!(result.is_ok());
    }
}
