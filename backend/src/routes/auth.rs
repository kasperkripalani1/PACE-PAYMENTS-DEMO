use axum::{
    extract::State,
    Json,
};
use crate::middleware::validation::ValidatedJson;
use crate::{AppState, Result, AppError};
use crate::models::{LoginRequest, CreateUserRequest, AuthResponse, User, UserRole, UserInfo};
use crate::services::auth_service::AuthService;

/// Login endpoint
pub async fn login(
    State(state): State<AppState>,
    ValidatedJson(req): ValidatedJson<LoginRequest>,
) -> Result<Json<AuthResponse>> {
    tracing::info!("Login attempt for: {}", req.email);
    
    // Find user by email
    let user = sqlx::query_as!(
        User,
        r#"
        SELECT 
            id, email, password_hash, name, 
            role as "role: UserRole",
            is_active, created_at, updated_at
        FROM users 
        WHERE email = $1 AND is_active = true
        "#,
        req.email
    )
    .fetch_optional(&state.db)
    .await?
    .ok_or(AppError::Unauthorized)?;
    
    // Verify password
    let auth_service = AuthService::new((*state.config).clone());
    let valid = auth_service.verify_password(&req.password, &user.password_hash)?;
    
    if !valid {
        return Err(AppError::Unauthorized);
    }
    
    // Generate tokens
    let access_token = auth_service.generate_access_token(&user)?;
    let refresh_token = auth_service.generate_refresh_token(&user)?;
    
    tracing::info!("User logged in: {}", user.id);
    
    Ok(Json(AuthResponse {
        access_token,
        refresh_token,
        token_type: "Bearer".to_string(),
        expires_in: state.config.jwt_expiry_hours * 3600,
        user: user.into(),
    }))
}

/// Register new user
pub async fn register(
    State(state): State<AppState>,
    ValidatedJson(req): ValidatedJson<CreateUserRequest>,
) -> Result<Json<AuthResponse>> {
    tracing::info!("Registration attempt for: {}", req.email);
    
    // Check if email already exists
    let existing = sqlx::query!("SELECT id FROM users WHERE email = $1", req.email)
        .fetch_optional(&state.db)
        .await?;
    
    if existing.is_some() {
        return Err(AppError::Validation("Email already registered".to_string()));
    }
    
    // Hash password
    let auth_service = AuthService::new((*state.config).clone());
    let password_hash = auth_service.hash_password(&req.password)?;
    
    let role = UserRole::Agent;
    
    // Create user
    let user = sqlx::query_as!(
        User,
        r#"
        INSERT INTO users (email, password_hash, name, role)
        VALUES ($1, $2, $3, $4)
        RETURNING 
            id, email, password_hash, name, 
            role as "role: UserRole",
            is_active, created_at, updated_at
        "#,
        req.email,
        password_hash,
        req.name,
        role as UserRole
    )
    .fetch_one(&state.db)
    .await?;
    
    // Generate tokens
    let access_token = auth_service.generate_access_token(&user)?;
    let refresh_token = auth_service.generate_refresh_token(&user)?;
    
    tracing::info!("User registered: {}", user.id);
    
    Ok(Json(AuthResponse {
        access_token,
        refresh_token,
        token_type: "Bearer".to_string(),
        expires_in: state.config.jwt_expiry_hours * 3600,
        user: user.into(),
    }))
}

/// Refresh access token
pub async fn refresh_token(
    State(_state): State<AppState>,
) -> Result<Json<AuthResponse>> {
    // TODO: Implement refresh token logic
    // This requires extracting the refresh token from the request
    // and validating it against stored refresh tokens
    Err(AppError::Internal("Refresh token endpoint not yet implemented".to_string()))
}
