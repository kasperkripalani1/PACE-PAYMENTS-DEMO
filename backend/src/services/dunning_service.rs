use crate::models::{DunningHistory, DunningLevel, DunningRun};
use crate::Result;
use chrono::{Duration, Utc};
use tracing::info;
use uuid::Uuid;

pub struct DunningService;

impl DunningService {
    /// Get all dunning runs (Mock)
    pub async fn get_dunning_runs() -> Result<Vec<DunningRun>> {
        info!("Fetching dunning runs");

        // Mock data
        let runs = vec![
            DunningRun {
                id: Uuid::new_v4(),
                client_id: None,
                dunning_level: None,
                run_type: "scheduled".to_string(),
                total_cases: 45,
                processed_cases: 45,
                sent_emails: 42,
                sent_letters: 12,
                sent_sms: 0,
                skipped_paused: 3,
                skipped_cooling_off: 0,
                errors: 0,
                total_principal: Some(15400.0),
                total_with_fees: Some(16200.0),
                status: "completed".to_string(),
                started_at: Some(Utc::now() - Duration::days(2)),
                completed_at: Some(Utc::now() - Duration::days(2)),
                error_log: None,
                run_by: None,
                created_at: Utc::now() - Duration::days(2),
            },
            DunningRun {
                id: Uuid::new_v4(),
                client_id: None,
                dunning_level: Some(2),
                run_type: "manual".to_string(),
                total_cases: 12,
                processed_cases: 12,
                sent_emails: 10,
                sent_letters: 2,
                sent_sms: 0,
                skipped_paused: 0,
                skipped_cooling_off: 0,
                errors: 0,
                total_principal: Some(4500.0),
                total_with_fees: Some(4800.0),
                status: "completed".to_string(),
                started_at: Some(Utc::now() - Duration::days(5)),
                completed_at: Some(Utc::now() - Duration::days(5)),
                error_log: None,
                run_by: None,
                created_at: Utc::now() - Duration::days(5),
            },
        ];

        Ok(runs)
    }

    /// Trigger a dunning run
    pub async fn trigger_dunning_run(
        client_id: Option<Uuid>,
        level: Option<i32>,
        preview: bool,
    ) -> Result<DunningRun> {
        info!(
            "Triggering dunning run: client={:?}, level={:?}, preview={}",
            client_id, level, preview
        );

        // Mock response
        Ok(DunningRun {
            id: Uuid::new_v4(),
            client_id,
            dunning_level: level,
            run_type: if preview {
                "preview".to_string()
            } else {
                "manual".to_string()
            },
            total_cases: 25,
            processed_cases: 0,
            sent_emails: 0,
            sent_letters: 0,
            sent_sms: 0,
            skipped_paused: 0,
            skipped_cooling_off: 0,
            errors: 0,
            total_principal: Some(8500.0),
            total_with_fees: Some(9200.0),
            status: if preview {
                "completed".to_string()
            } else {
                "running".to_string()
            },
            started_at: Some(Utc::now()),
            completed_at: if preview { Some(Utc::now()) } else { None },
            error_log: None,
            run_by: None,
            created_at: Utc::now(),
        })
    }

    /// Pause dunning for a specific debt
    pub async fn pause_dunning(
        debt_id: Uuid,
        reason: String,
        until: Option<chrono::NaiveDate>,
    ) -> Result<()> {
        info!(
            "Pausing dunning for debt {}: reason='{}', until={:?}",
            debt_id, reason, until
        );
        // In real impl: Update debt table
        Ok(())
    }

    /// Resume dunning for a specific debt
    pub async fn resume_dunning(debt_id: Uuid) -> Result<()> {
        info!("Resuming dunning for debt {}", debt_id);
        // In real impl: Update debt table
        Ok(())
    }

    /// Send a dunning letter immediately (manual trigger)
    pub async fn send_dunning_now(debt_id: Uuid) -> Result<()> {
        info!("Sending dunning now for debt {}", debt_id);
        // In real impl: Generate PDF, send email, log to history
        Ok(())
    }
}
