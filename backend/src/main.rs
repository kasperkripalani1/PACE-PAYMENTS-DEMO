use std::net::SocketAddr;
use std::sync::Arc;

use axum::http::HeaderValue;
use axum::{
    routing::{delete, get, post, put},
    Router,
};
use tower_http::cors::{Any, CorsLayer};
use tower_http::trace::TraceLayer;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

mod config;
mod error;
mod middleware;
mod models;
mod routes;
mod services;

pub use error::{AppError, Result};

#[derive(Clone)]
pub struct AppState {
    pub config: Arc<config::Config>,
    pub db: sqlx::PgPool,
    pub rate_limiter: middleware::rate_limit::RateLimiter,
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    // Initialize tracing
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "inkasso_backend=debug,tower_http=debug".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    // Load configuration
    dotenvy::dotenv().ok();
    let config = config::Config::from_env()?;

    tracing::info!("Starting Inkasso Backend Server");

    // Connect to database
    tracing::info!("Connecting to database...");
    let db_pool = sqlx::PgPool::connect(&config.database_url)
        .await
        .expect("Failed to connect to database");

    // Run migrations
    tracing::info!("Running database migrations...");
    sqlx::migrate!("./migrations")
        .run(&db_pool)
        .await
        .expect("Failed to run migrations");
    tracing::info!("Database migrations completed");

    let state = AppState {
        config: Arc::new(config.clone()),
        db: db_pool,
        rate_limiter: middleware::rate_limit::RateLimiter::default(),
    };

    // Build CORS layer
    let cors = CorsLayer::new()
        .allow_origin(config.frontend_url.parse::<HeaderValue>()?)
        .allow_methods(Any)
        .allow_headers(Any);

    // Build router
    let app = Router::new()
        .route("/health", get(routes::health::health_check))
        .nest("/api/v1", api_routes(state.clone()))
        .layer(cors)
        .layer(TraceLayer::new_for_http())
        .with_state(state);

    // Start server
    let addr: SocketAddr = format!("{}:{}", config.host, config.port).parse()?;
    tracing::info!("Server listening on {}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(
        listener,
        app.into_make_service_with_connect_info::<SocketAddr>(),
    )
    .await?;

    Ok(())
}

fn api_routes(state: AppState) -> Router<AppState> {
    let public_routes = Router::new()
        .route("/auth/login", post(routes::auth::login))
        .route("/auth/register", post(routes::auth::register))
        .route("/auth/refresh", post(routes::auth::refresh_token))
        .route_layer(axum::middleware::from_fn_with_state(
            state.clone(),
            middleware::rate_limit::rate_limit_middleware,
        ));

    let protected_routes = Router::new()
        // Debtor routes
        .route("/debtors", get(routes::debtors::list_debtors))
        .route("/debtors", post(routes::debtors::create_debtor))
        .route("/debtors/:id", get(routes::debtors::get_debtor))
        .route("/debtors/:id", put(routes::debtors::update_debtor))
        .route("/debtors/:id", delete(routes::debtors::delete_debtor))
        // Debt routes
        .route("/debts", get(routes::debts::list_debts))
        .route("/debts", post(routes::debts::create_debt))
        .route("/debts/:id", get(routes::debts::get_debt))
        .route("/debts/:id", put(routes::debts::update_debt))
        // Payment plan routes
        .route("/payment-plans", get(routes::payments::list_payment_plans))
        .route(
            "/payment-plans",
            post(routes::payments::create_payment_plan),
        )
        .route(
            "/payment-plans/:id",
            get(routes::payments::get_payment_plan),
        )
        .route(
            "/payment-plans/:id",
            put(routes::payments::update_payment_plan),
        )
        // AI routes
        .route("/ai/analyze/:debtor_id", post(routes::ai::analyze_debtor))
        .route(
            "/ai/generate-outreach/:debtor_id",
            post(routes::ai::generate_outreach),
        )
        .route(
            "/ai/send-message/:debtor_id",
            post(routes::ai::send_message),
        )
        // Communication routes
        .route(
            "/communications",
            get(routes::communications::list_communications),
        )
        .route(
            "/communications",
            post(routes::communications::create_communication),
        )
        .route(
            "/communications/:id",
            get(routes::communications::get_communication),
        )
        .route(
            "/communications/debtor/:debtor_id",
            get(routes::communications::get_debtor_communications),
        )
        // Dunning routes
        .route("/dunning/runs", get(routes::dunning::list_dunning_runs))
        .route("/dunning/runs", post(routes::dunning::start_dunning_run))
        .route(
            "/dunning/:debt_id/pause",
            post(routes::dunning::pause_dunning),
        )
        .route(
            "/dunning/:debt_id/resume",
            post(routes::dunning::resume_dunning),
        )
        .route(
            "/dunning/:debt_id/send-now",
            post(routes::dunning::send_dunning_now),
        )
        // Client routes
        .route("/clients", get(routes::clients::list_clients))
        .route("/clients", post(routes::clients::create_client))
        .route("/clients/:id", get(routes::clients::get_client))
        .route("/clients/:id", put(routes::clients::update_client))
        // Negotiation routes
        .nest("/negotiations", routes::negotiations::routes())
        // Allocation routes
        .nest("/allocations", routes::allocations::routes())
        .route_layer(axum::middleware::from_fn_with_state(
            state,
            middleware::auth::auth_middleware,
        ));

    Router::new().merge(public_routes).merge(protected_routes)
}
