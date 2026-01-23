/**
 * AI Analysis Utilities
 * 
 * Client-side AI analysis for sentiment detection and risk scoring.
 * These utilities work without external API calls and can be replaced
 * with backend AI calls when API keys are configured.
 */

// ==================== SENTIMENT ANALYSIS ====================

export type SentimentType = 'cooperative' | 'hesitant' | 'hostile';

export interface SentimentAnalysis {
    sentiment: SentimentType;
    confidence: number;
    keywords: string[];
    scores: {
        cooperative: number;
        hesitant: number;
        hostile: number;
    };
}

// Keyword dictionaries with weights
const HOSTILE_KEYWORDS: Record<string, number> = {
    'lawyer': 3, 'attorney': 3, 'sue': 3, 'lawsuit': 3, 'legal action': 3,
    'refuse': 2.5, 'never': 2, 'ridiculous': 2, 'absurd': 2, 'harassment': 3,
    'stop calling': 2.5, 'leave me alone': 2.5, 'scam': 3, 'fraud': 3,
    'threatening': 2, 'illegal': 2.5, 'report': 1.5, 'complaint': 1.5,
    'unacceptable': 1.5, 'outrageous': 2, 'impossible': 1.5, 'wrong': 1,
    'not my debt': 2.5, 'dispute': 2, 'violated': 2.5, 'rights': 1.5,
};

const HESITANT_KEYWORDS: Record<string, number> = {
    'maybe': 1.5, 'perhaps': 1.5, 'not sure': 2, 'unsure': 2,
    'difficult': 2, 'hard times': 2.5, 'struggling': 2.5, 'can\'t afford': 3,
    'tight': 1.5, 'budget': 1, 'later': 1.5, 'next month': 2, 'need time': 2,
    'think about': 1.5, 'consider': 1, 'let me see': 1.5, 'job loss': 3,
    'unemployed': 3, 'medical': 2, 'emergency': 2, 'unexpected': 1.5,
    'delay': 1.5, 'postpone': 1.5, 'extension': 1.5, 'wait': 1,
    'partial': 1.5, 'some of it': 1.5, 'a little': 1,
};

const COOPERATIVE_KEYWORDS: Record<string, number> = {
    'agree': 2.5, 'yes': 1.5, 'okay': 1.5, 'understand': 2, 'willing': 2.5,
    'pay': 2, 'payment': 1.5, 'arrange': 2, 'plan': 1.5, 'settle': 2.5,
    'resolve': 2.5, 'clear': 2, 'work out': 2, 'how much': 1.5, 'total': 1,
    'accept': 2.5, 'thank you': 1.5, 'appreciate': 1.5, 'help': 1,
    'installment': 2, 'monthly': 1.5, 'schedule': 1.5, 'confirm': 2,
    'receipt': 1.5, 'paid': 2, 'transfer': 1.5, 'bank': 1, 'send': 1.5,
};

/**
 * Analyze text sentiment using keyword matching and heuristics
 */
export function analyzeSentiment(text: string): SentimentAnalysis {
    if (!text || text.trim().length === 0) {
        return {
            sentiment: 'hesitant',
            confidence: 0,
            keywords: [],
            scores: { cooperative: 0, hesitant: 0, hostile: 0 },
        };
    }

    const lowerText = text.toLowerCase();
    const detectedKeywords: string[] = [];

    // Calculate scores for each sentiment
    let hostileScore = 0;
    let hesitantScore = 0;
    let cooperativeScore = 0;

    // Check hostile keywords
    for (const [keyword, weight] of Object.entries(HOSTILE_KEYWORDS)) {
        if (lowerText.includes(keyword)) {
            hostileScore += weight;
            detectedKeywords.push(keyword);
        }
    }

    // Check hesitant keywords
    for (const [keyword, weight] of Object.entries(HESITANT_KEYWORDS)) {
        if (lowerText.includes(keyword)) {
            hesitantScore += weight;
            detectedKeywords.push(keyword);
        }
    }

    // Check cooperative keywords
    for (const [keyword, weight] of Object.entries(COOPERATIVE_KEYWORDS)) {
        if (lowerText.includes(keyword)) {
            cooperativeScore += weight;
            detectedKeywords.push(keyword);
        }
    }

    // Additional heuristics

    // Exclamation marks increase hostility
    const exclamationCount = (text.match(/!/g) || []).length;
    hostileScore += exclamationCount * 0.5;

    // Question marks suggest hesitancy
    const questionCount = (text.match(/\?/g) || []).length;
    hesitantScore += questionCount * 0.3;

    // ALL CAPS increases hostility
    const capsRatio = (text.match(/[A-Z]/g) || []).length / text.length;
    if (capsRatio > 0.5 && text.length > 10) {
        hostileScore += 2;
    }

    // Determine primary sentiment
    const totalScore = hostileScore + hesitantScore + cooperativeScore;

    let sentiment: SentimentType;
    let primaryScore: number;

    if (totalScore === 0) {
        // No keywords found - default to hesitant with low confidence
        sentiment = 'hesitant';
        primaryScore = 0;
    } else if (hostileScore >= hesitantScore && hostileScore >= cooperativeScore) {
        sentiment = 'hostile';
        primaryScore = hostileScore;
    } else if (cooperativeScore >= hesitantScore) {
        sentiment = 'cooperative';
        primaryScore = cooperativeScore;
    } else {
        sentiment = 'hesitant';
        primaryScore = hesitantScore;
    }

    // Calculate confidence (0-100)
    // Based on how dominant the primary sentiment is and total evidence
    const dominance = totalScore > 0 ? primaryScore / totalScore : 0;
    const evidence = Math.min(totalScore / 10, 1); // Cap at 10 points of evidence
    const confidence = Math.round(dominance * 0.6 * 100 + evidence * 0.4 * 100);

    return {
        sentiment,
        confidence: Math.min(confidence, 100),
        keywords: [...new Set(detectedKeywords)], // Remove duplicates
        scores: {
            cooperative: Math.round(cooperativeScore * 10) / 10,
            hesitant: Math.round(hesitantScore * 10) / 10,
            hostile: Math.round(hostileScore * 10) / 10,
        },
    };
}

// ==================== RISK SCORING ====================

export type RiskLevel = 'low' | 'medium' | 'high';

export interface RiskAnalysis {
    score: number;
    level: RiskLevel;
    factors: RiskFactor[];
    breakdown: {
        daysPastDue: number;
        debtAmount: number;
        missedPayments: number;
        communicationScore: number;
        paymentPlanScore: number;
    };
}

export interface RiskFactor {
    name: string;
    impact: 'positive' | 'negative' | 'neutral';
    weight: number;
    description: string;
}

export interface DebtorRiskInput {
    totalDebt: number;
    daysPastDue: number;
    missedPayments: number;
    communicationsCount: number;
    responsiveRate: number; // 0-1, what % of communications got responses
    hasActivePaymentPlan: boolean;
    paymentPlanCompliance: number; // 0-1, % of on-time payments in plan
}

/**
 * Calculate risk score for a debtor based on various factors
 * Returns score 0-100 where higher = more risky
 */
export function calculateRiskScore(input: DebtorRiskInput): RiskAnalysis {
    const factors: RiskFactor[] = [];

    // ===== Days Past Due (30% weight) =====
    // Scale: 0 days = 0 risk, 180+ days = 100 risk
    const daysPastDueScore = Math.min(input.daysPastDue / 180, 1) * 100;
    const daysPastDueWeighted = daysPastDueScore * 0.30;

    if (input.daysPastDue > 90) {
        factors.push({
            name: 'Severely Past Due',
            impact: 'negative',
            weight: 30,
            description: `${input.daysPastDue} days overdue - significant collection risk`,
        });
    } else if (input.daysPastDue > 30) {
        factors.push({
            name: 'Moderately Past Due',
            impact: 'negative',
            weight: 15,
            description: `${input.daysPastDue} days overdue`,
        });
    } else if (input.daysPastDue === 0) {
        factors.push({
            name: 'Current',
            impact: 'positive',
            weight: 30,
            description: 'Account is current',
        });
    }

    // ===== Debt Amount (20% weight) =====
    // Logarithmic scale: $100 = low, $10,000+ = high
    const debtAmountScore = Math.min(Math.log10(Math.max(input.totalDebt, 1)) / 5, 1) * 100;
    const debtAmountWeighted = debtAmountScore * 0.20;

    if (input.totalDebt > 5000) {
        factors.push({
            name: 'High Debt Amount',
            impact: 'negative',
            weight: 20,
            description: `€${input.totalDebt.toLocaleString()} outstanding - higher stakes`,
        });
    }

    // ===== Missed Payments (25% weight) =====
    // Each missed payment adds significant risk
    const missedPaymentScore = Math.min(input.missedPayments * 20, 100);
    const missedPaymentWeighted = missedPaymentScore * 0.25;

    if (input.missedPayments > 0) {
        factors.push({
            name: 'Payment History',
            impact: 'negative',
            weight: 25,
            description: `${input.missedPayments} missed payment${input.missedPayments > 1 ? 's' : ''} on record`,
        });
    } else {
        factors.push({
            name: 'Clean Payment History',
            impact: 'positive',
            weight: 25,
            description: 'No missed payments recorded',
        });
    }

    // ===== Communication Responsiveness (15% weight) =====
    // Higher response rate = lower risk
    const communicationScore = (1 - input.responsiveRate) * 100;
    const communicationWeighted = communicationScore * 0.15;

    if (input.responsiveRate > 0.7) {
        factors.push({
            name: 'Responsive Debtor',
            impact: 'positive',
            weight: 15,
            description: `${Math.round(input.responsiveRate * 100)}% response rate to communications`,
        });
    } else if (input.responsiveRate < 0.3 && input.communicationsCount > 2) {
        factors.push({
            name: 'Unresponsive',
            impact: 'negative',
            weight: 15,
            description: 'Low response rate to outreach attempts',
        });
    }

    // ===== Payment Plan Status (10% weight) =====
    let paymentPlanScore = 50; // Neutral by default
    if (input.hasActivePaymentPlan) {
        // Having a plan reduces risk, compliance affects how much
        paymentPlanScore = (1 - input.paymentPlanCompliance) * 100;

        if (input.paymentPlanCompliance > 0.8) {
            factors.push({
                name: 'Active Payment Plan',
                impact: 'positive',
                weight: 10,
                description: `${Math.round(input.paymentPlanCompliance * 100)}% compliance with payment plan`,
            });
        } else if (input.paymentPlanCompliance < 0.5) {
            factors.push({
                name: 'Poor Plan Compliance',
                impact: 'negative',
                weight: 10,
                description: 'Payment plan exists but compliance is low',
            });
        }
    }
    const paymentPlanWeighted = paymentPlanScore * 0.10;

    // Calculate total score
    const totalScore = Math.round(
        daysPastDueWeighted +
        debtAmountWeighted +
        missedPaymentWeighted +
        communicationWeighted +
        paymentPlanWeighted
    );

    // Determine risk level
    let level: RiskLevel;
    if (totalScore >= 70) {
        level = 'high';
    } else if (totalScore >= 40) {
        level = 'medium';
    } else {
        level = 'low';
    }

    return {
        score: Math.min(Math.max(totalScore, 0), 100),
        level,
        factors,
        breakdown: {
            daysPastDue: Math.round(daysPastDueWeighted),
            debtAmount: Math.round(debtAmountWeighted),
            missedPayments: Math.round(missedPaymentWeighted),
            communicationScore: Math.round(communicationWeighted),
            paymentPlanScore: Math.round(paymentPlanWeighted),
        },
    };
}

// ==================== MESSAGE GENERATION ====================

export type MessageTone = 'formal' | 'friendly' | 'urgent';

const MESSAGE_TEMPLATES: Record<MessageTone, Record<SentimentType, string[]>> = {
    formal: {
        cooperative: [
            "Thank you for your willingness to resolve this matter. I'm pleased to confirm the payment arrangement we discussed.",
            "We appreciate your cooperation. Please find the details of your payment plan attached for your records.",
            "Thank you for your prompt response. We've processed your request and the account has been updated accordingly.",
        ],
        hesitant: [
            "I understand this may be a challenging time. We offer flexible payment options that could work within your current circumstances.",
            "We recognize that unexpected situations arise. Please contact us to discuss a payment arrangement that fits your budget.",
            "Your account requires attention. We'd like to work with you to find a manageable solution - several options are available.",
        ],
        hostile: [
            "We've received your concerns and take them seriously. Please be assured all our practices comply with applicable regulations.",
            "I understand you have concerns about this matter. We're happy to provide documentation to address any questions.",
            "We want to resolve this professionally. Could we schedule a call to discuss the account and address your concerns directly?",
        ],
    },
    friendly: {
        cooperative: [
            "Great news! Thanks so much for working with us on this. I've set everything up just as we discussed.",
            "Really appreciate you being so responsive! Your payment plan is all set - you should see the confirmation shortly.",
            "Thanks for getting back to us so quickly! We're on the same page now and the account is updated.",
        ],
        hesitant: [
            "Hey, I totally get it - things happen. Let's chat about some flexible options that might work better for you right now.",
            "No worries at all! We have several payment plans available. What would work best for your current situation?",
            "I understand times can be tough. We're here to help find something that works - just let me know what you're thinking.",
        ],
        hostile: [
            "I hear you, and I'm sorry you're frustrated. Let's see if we can sort this out together in a way that works.",
            "I'd really like to understand your concerns better. Can we take a fresh look at this situation?",
            "Let's take a step back here. I think there might be a misunderstanding - would you be open to a quick chat?",
        ],
    },
    urgent: {
        cooperative: [
            "Thank you for your quick action. The payment has been processed and your account is now in good standing.",
            "Excellent response! We've expedited the processing. Your updated account status will reflect within 24 hours.",
            "Thank you for addressing this promptly. The matter is now resolved and no further action is required.",
        ],
        hesitant: [
            "Time-sensitive: Your account requires immediate attention. Please contact us within 48 hours to discuss available options.",
            "Important: This matter needs resolution soon. We have options available, but action is needed promptly.",
            "Urgent reminder: Please respond within 5 business days to avoid additional fees. We're ready to work out a solution.",
        ],
        hostile: [
            "This is a final notice before escalation. Please contact us immediately to resolve this matter and discuss your concerns.",
            "Important: Further action will be taken if we don't hear from you within 72 hours. We prefer to resolve this directly.",
            "Last opportunity: Please respond urgently to prevent escalation. We remain open to finding a resolution.",
        ],
    },
};

/**
 * Generate a contextual message suggestion based on sentiment and tone
 */
export function generateMessageSuggestion(
    sentiment: SentimentType,
    debtAmount: number,
    tone: MessageTone = 'formal'
): string {
    const templates = MESSAGE_TEMPLATES[tone][sentiment];
    const template = templates[Math.floor(Math.random() * templates.length)];

    // Add amount reference for hesitant/hostile if debt is significant
    if ((sentiment === 'hesitant' || sentiment === 'hostile') && debtAmount > 1000) {
        const amountStr = `€${debtAmount.toLocaleString('de-DE', { minimumFractionDigits: 2 })}`;
        return `${template}\n\nRegarding the outstanding balance of ${amountStr}, we have flexible arrangements available.`;
    }

    return template;
}

/**
 * Analyze message and return full AI analysis package
 */
export function analyzeMessage(text: string, debtAmount: number = 0): {
    sentiment: SentimentAnalysis;
    suggestedResponse: string;
    suggestedTone: MessageTone;
} {
    const sentiment = analyzeSentiment(text);

    // Determine appropriate response tone based on sentiment
    let suggestedTone: MessageTone = 'formal';
    if (sentiment.sentiment === 'hostile') {
        suggestedTone = 'formal'; // Stay professional with hostile debtors
    } else if (sentiment.sentiment === 'cooperative') {
        suggestedTone = 'friendly'; // Can be more casual with cooperative ones
    }

    const suggestedResponse = generateMessageSuggestion(
        sentiment.sentiment,
        debtAmount,
        suggestedTone
    );

    return {
        sentiment,
        suggestedResponse,
        suggestedTone,
    };
}
