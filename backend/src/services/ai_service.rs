use uuid::Uuid;
use serde::{Deserialize, Serialize};
use crate::config::{Config, AIProvider};
use crate::models::{
    Debtor, Debt, PaymentPlan, Communication,
    GenerateOutreachRequest, GeneratedMessage, SuggestedPaymentPlan, OutreachTone,
};
use crate::Result;
use crate::AppError;

/// AI Service for debtor analysis and outreach generation
pub struct AIService {
    config: Config,
    client: reqwest::Client,
}

impl AIService {
    pub fn new(config: Config) -> Self {
        Self {
            config,
            client: reqwest::Client::new(),
        }
    }

    /// Analyze a debtor's profile and payment behavior
    pub async fn analyze_debtor(
        &self,
        debtor: &Debtor,
        debts: &[Debt],
        payment_history: &[PaymentPlan],
        communications: &[Communication],
    ) -> Result<DebtorAnalysis> {
        let prompt = self.build_analysis_prompt(debtor, debts, payment_history, communications);
        
        let response = self.call_ai(&prompt).await?;
        
        // Parse AI response into structured analysis
        Ok(DebtorAnalysis {
            debtor_id: debtor.id,
            risk_score: 50, // TODO: Parse from AI response
            payment_likelihood: 0.5,
            recommended_approach: response.clone(),
            key_insights: vec![],
            suggested_payment_plans: vec![],
        })
    }

    /// Generate personalized outreach message
    pub async fn generate_outreach(
        &self,
        debtor: &Debtor,
        debts: &[Debt],
        request: &GenerateOutreachRequest,
    ) -> Result<GeneratedMessage> {
        let prompt = self.build_outreach_prompt(debtor, debts, request);
        
        let content = self.call_ai(&prompt).await?;
        
        Ok(GeneratedMessage {
            subject: Some(format!("Regarding your account - {}", debtor.last_name)),
            content,
            suggested_send_time: None,
            reasoning: "Generated based on debtor profile and communication preferences".to_string(),
        })
    }

    /// Call the configured AI provider
    async fn call_ai(&self, prompt: &str) -> Result<String> {
        if self.config.ai_api_key.is_empty() {
            return Err(AppError::AIService("AI API key not configured".to_string()));
        }

        match self.config.ai_provider {
            AIProvider::OpenAI => self.call_openai(prompt).await,
            AIProvider::Anthropic => self.call_anthropic(prompt).await,
        }
    }

    async fn call_openai(&self, prompt: &str) -> Result<String> {
        let response = self.client
            .post("https://api.openai.com/v1/chat/completions")
            .header("Authorization", format!("Bearer {}", self.config.ai_api_key))
            .header("Content-Type", "application/json")
            .json(&serde_json::json!({
                "model": "gpt-4",
                "messages": [
                    {
                        "role": "system",
                        "content": "You are an AI assistant for a debt collection company. Your role is to help analyze debtor profiles and generate professional, empathetic communication."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                "temperature": 0.7
            }))
            .send()
            .await
            .map_err(|e| AppError::AIService(format!("OpenAI request failed: {}", e)))?;

        let json: OpenAIResponse = response
            .json()
            .await
            .map_err(|e| AppError::AIService(format!("Failed to parse OpenAI response: {}", e)))?;

        json.choices
            .first()
            .map(|c| c.message.content.clone())
            .ok_or_else(|| AppError::AIService("No response from OpenAI".to_string()))
    }

    async fn call_anthropic(&self, prompt: &str) -> Result<String> {
        let response = self.client
            .post("https://api.anthropic.com/v1/messages")
            .header("x-api-key", &self.config.ai_api_key)
            .header("anthropic-version", "2023-06-01")
            .header("Content-Type", "application/json")
            .json(&serde_json::json!({
                "model": "claude-3-sonnet-20240229",
                "max_tokens": 1024,
                "system": "You are an AI assistant for a debt collection company. Your role is to help analyze debtor profiles and generate professional, empathetic communication.",
                "messages": [
                    {
                        "role": "user",
                        "content": prompt
                    }
                ]
            }))
            .send()
            .await
            .map_err(|e| AppError::AIService(format!("Anthropic request failed: {}", e)))?;

        let json: AnthropicResponse = response
            .json()
            .await
            .map_err(|e| AppError::AIService(format!("Failed to parse Anthropic response: {}", e)))?;

        json.content
            .first()
            .map(|c| c.text.clone())
            .ok_or_else(|| AppError::AIService("No response from Anthropic".to_string()))
    }

    fn build_analysis_prompt(
        &self,
        debtor: &Debtor,
        debts: &[Debt],
        _payment_history: &[PaymentPlan],
        _communications: &[Communication],
    ) -> String {
        let total_debt: f64 = debts.iter().map(|d| d.current_amount).sum();
        
        format!(
            "Analyze the following debtor profile and provide insights:\n\n\
            Name: {} {}\n\
            Total Outstanding Debt: {:.2}\n\
            Number of Debts: {}\n\
            Preferred Contact: {:?}\n\n\
            Provide:\n\
            1. Risk assessment (0-100 score)\n\
            2. Payment likelihood\n\
            3. Recommended approach\n\
            4. Key insights\n\
            5. Suggested payment plan options",
            debtor.first_name, debtor.last_name,
            total_debt,
            debts.len(),
            debtor.preferred_contact
        )
    }

    fn build_outreach_prompt(
        &self,
        debtor: &Debtor,
        debts: &[Debt],
        request: &GenerateOutreachRequest,
    ) -> String {
        let total_debt: f64 = debts.iter().map(|d| d.current_amount).sum();
        let tone = request.tone.clone().unwrap_or_default();
        
        format!(
            "Generate a {:?} {:?} message for debt collection:\n\n\
            Debtor Name: {} {}\n\
            Total Outstanding: {:.2}\n\
            Include Payment Plan Option: {}\n\n\
            The message should be professional, compliant with debt collection regulations, \
            and encourage the debtor to engage with a payment solution.",
            tone,
            request.channel,
            debtor.first_name, debtor.last_name,
            total_debt,
            request.include_payment_plan
        )
    }
}

#[derive(Debug, Serialize)]
pub struct DebtorAnalysis {
    pub debtor_id: Uuid,
    pub risk_score: i32,
    pub payment_likelihood: f64,
    pub recommended_approach: String,
    pub key_insights: Vec<String>,
    pub suggested_payment_plans: Vec<SuggestedPaymentPlan>,
}

#[derive(Debug, Deserialize)]
struct OpenAIResponse {
    choices: Vec<OpenAIChoice>,
}

#[derive(Debug, Deserialize)]
struct OpenAIChoice {
    message: OpenAIMessage,
}

#[derive(Debug, Deserialize)]
struct OpenAIMessage {
    content: String,
}

#[derive(Debug, Deserialize)]
struct AnthropicResponse {
    content: Vec<AnthropicContent>,
}

#[derive(Debug, Deserialize)]
struct AnthropicContent {
    text: String,
}
