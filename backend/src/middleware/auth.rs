use axum::{
    body::Body,
    extract::{Request, State},
    http::{header, StatusCode},
    middleware::Next,
    response::Response,
};

use crate::services::auth_service::{AuthService, Claims};
use crate::AppState;

/// Extract JWT from request, validate it, and attach claims to request extensions
pub async fn auth_middleware(
    State(state): State<AppState>,
    mut request: Request,
    next: Next,
) -> Result<Response, StatusCode> {
    // Extract token from Authorization header
    let auth_header = request
        .headers()
        .get(header::AUTHORIZATION)
        .and_then(|value| value.to_str().ok());

    let token = match auth_header {
        Some(header) if header.starts_with("Bearer ") => &header[7..],
        _ => return Err(StatusCode::UNAUTHORIZED),
    };

    // Validate token using AuthService
    let auth_service = AuthService::new((*state.config).clone());
    let claims = auth_service
        .validate_token(token)
        .map_err(|_| StatusCode::UNAUTHORIZED)?;

    // Attach claims to request extensions for downstream handlers
    request.extensions_mut().insert(claims);

    // Continue to the next handler
    Ok(next.run(request).await)
}

/// Role-based access control check
pub fn require_role(required_role: &str) -> impl Fn(&Claims) -> bool + '_ {
    move |claims: &Claims| {
        let user_role = format!("{:?}", claims.role).to_lowercase();
        user_role == required_role.to_lowercase() || user_role == "admin"
    }
}

/// Extract claims from request extensions (for use in handlers)
pub fn get_claims(request: &Request<Body>) -> Option<&Claims> {
    request.extensions().get::<Claims>()
}
