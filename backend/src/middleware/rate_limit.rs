use std::collections::HashMap;
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::sync::RwLock;
use axum::{
    extract::{ConnectInfo, State},
    http::{Request, StatusCode},
    middleware::Next,
    response::Response,
};
use std::net::SocketAddr;
use crate::AppState;

/// Simple in-memory rate limiter
pub struct RateLimiter {
    requests: Arc<RwLock<HashMap<String, Vec<Instant>>>>,
    max_requests: usize,
    window: Duration,
}

impl RateLimiter {
    pub fn new(max_requests: usize, window_seconds: u64) -> Self {
        Self {
            requests: Arc::new(RwLock::new(HashMap::new())),
            max_requests,
            window: Duration::from_secs(window_seconds),
        }
    }

    /// Check if a request is allowed for the given key (IP or user ID)
    pub async fn is_allowed(&self, key: &str) -> bool {
        let now = Instant::now();
        let mut requests = self.requests.write().await;
        
        let timestamps = requests.entry(key.to_string()).or_insert_with(Vec::new);
        
        // Remove old timestamps outside the window
        timestamps.retain(|&t| now.duration_since(t) < self.window);
        
        if timestamps.len() < self.max_requests {
            timestamps.push(now);
            true
        } else {
            false
        }
    }

    /// Get remaining requests for a key
    pub async fn remaining(&self, key: &str) -> usize {
        let requests = self.requests.read().await;
        
        if let Some(timestamps) = requests.get(key) {
            let now = Instant::now();
            let valid = timestamps
                .iter()
                .filter(|&&t| now.duration_since(t) < self.window)
                .count();
            self.max_requests.saturating_sub(valid)
        } else {
            self.max_requests
        }
    }
}

impl Default for RateLimiter {
    fn default() -> Self {
        // Default: 100 requests per minute
        Self::new(100, 60)
    }
}

pub async fn rate_limit_middleware(
    State(state): State<AppState>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    request: Request<axum::body::Body>,
    next: Next,
) -> Result<Response, StatusCode> {
    // Note: addr.ip() gets the direct connection IP.
    // In production behind a proxy (Load Balancer, Nginx, etc.), this will be the proxy's IP.
    // For production, use `X-Forwarded-For` or `axum-client-ip` crate to get the real client IP.
    let ip = addr.ip().to_string();

    if !state.rate_limiter.is_allowed(&ip).await {
        return Err(StatusCode::TOO_MANY_REQUESTS);
    }

    Ok(next.run(request).await)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::Arc;
    use tokio::time::{sleep, Duration};

    #[tokio::test]
    async fn test_rate_limiter() {
        let limiter = RateLimiter::new(2, 1); // 2 requests per 1 second

        let key = "test_user";

        // First request should be allowed
        assert!(limiter.is_allowed(key).await);

        // Second request should be allowed
        assert!(limiter.is_allowed(key).await);

        // Third request should be blocked
        assert!(!limiter.is_allowed(key).await);

        // Wait for window to pass
        sleep(Duration::from_secs(2)).await;

        // Should be allowed again
        assert!(limiter.is_allowed(key).await);
    }
}
