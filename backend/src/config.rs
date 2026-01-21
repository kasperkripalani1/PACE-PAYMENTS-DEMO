use serde::Deserialize;

#[derive(Debug, Clone, Deserialize)]
pub struct Config {
    pub host: String,
    pub port: u16,
    pub database_url: String,
    pub frontend_url: String, // Added for CORS
    pub jwt_secret: String,
    pub jwt_expiry_hours: i64,
    pub ai_api_key: String,
    pub ai_provider: AIProvider,
}

#[derive(Debug, Clone, Deserialize, Default)]
#[serde(rename_all = "lowercase")]
pub enum AIProvider {
    #[default]
    OpenAI,
    Anthropic,
}

impl Config {
    pub fn from_env() -> anyhow::Result<Self> {
        Ok(Config {
            host: std::env::var("HOST").unwrap_or_else(|_| "127.0.0.1".to_string()),
            port: std::env::var("PORT")
                .unwrap_or_else(|_| "3000".to_string())
                .parse()?,
            database_url: std::env::var("DATABASE_URL")
                .unwrap_or_else(|_| "postgres://localhost/inkasso".to_string()),
            frontend_url: std::env::var("FRONTEND_URL")
                .unwrap_or_else(|_| "http://localhost:5173".to_string()),
            jwt_secret: std::env::var("JWT_SECRET")
                .unwrap_or_else(|_| "development-secret-change-in-production".to_string()),
            jwt_expiry_hours: std::env::var("JWT_EXPIRY_HOURS")
                .unwrap_or_else(|_| "24".to_string())
                .parse()?,
            ai_api_key: std::env::var("AI_API_KEY").unwrap_or_default(),
            ai_provider: match std::env::var("AI_PROVIDER").as_deref() {
                Ok("anthropic") => AIProvider::Anthropic,
                _ => AIProvider::OpenAI,
            },
        })
    }
}
