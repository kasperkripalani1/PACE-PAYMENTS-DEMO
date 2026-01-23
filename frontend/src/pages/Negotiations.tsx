import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { PlanCalculator } from "@/components/PlanCalculator";
import {
    Search,
    MoreVertical,
    Clock,
    Send,
    Sparkles,
    RefreshCw,
    Smile,
    Paperclip,
    TrendingUp,
    TrendingDown,
    Minus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/api/client";
import { analyzeSentiment, analyzeMessage, generateMessageSuggestion } from "@/lib/aiAnalysis";

// Types
interface InboxCase {
    id: string;
    debtor: {
        name: string;
        avatar?: string;
        initials: string;
    };
    lastMessage: string;
    timestamp: string;
    sentiment: "hesitant" | "hostile" | "cooperative";
    channel: "sms" | "email" | "phone";
    unread?: boolean;
}

interface ChatMessage {
    id: string;
    type: "automated" | "debtor" | "agent";
    content: string;
    timestamp: string;
    isAI?: boolean;
}

const sentimentConfig = {
    hesitant: { label: "Hesitant", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
    hostile: { label: "Hostile", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
    cooperative: { label: "Cooperative", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
};

// Fallback mock data for demo/offline use
const mockInboxCases: InboxCase[] = [
    {
        id: "49281",
        debtor: { name: "John Doe", initials: "JD" },
        lastMessage: "I want to clear this, but $500 a month is impossible. I can maybe do $200.",
        timestamp: "10m ago",
        sentiment: "hesitant",
        channel: "sms",
        unread: true,
    },
    {
        id: "49282",
        debtor: { name: "Sarah Smith", initials: "SS" },
        lastMessage: "Stop calling me! I told you I will pay when I get my tax return.",
        timestamp: "2h ago",
        sentiment: "hostile",
        channel: "email",
    },
    {
        id: "49283",
        debtor: { name: "Acme Corp", initials: "AC" },
        lastMessage: "Attached is the receipt for the last transaction ID #99281.",
        timestamp: "1d ago",
        sentiment: "cooperative",
        channel: "email",
    },
];

const mockChatMessages: ChatMessage[] = [
    {
        id: "1",
        type: "automated",
        content: "Hello John, this is an automated reminder regarding the outstanding balance of $2,580.00. Please let us know if you need assistance with a payment plan.",
        timestamp: "09:00 AM • Automated",
        isAI: true,
    },
    {
        id: "2",
        type: "debtor",
        content: "I want to clear this, but $500 a month is impossible. I can maybe do $200 right now cause my hours got cut.",
        timestamp: "10:15 AM",
    },
];

export function Negotiations() {
    const queryClient = useQueryClient();
    const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
    const [filter, setFilter] = useState<"all" | "urgent" | "negotiating">("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [draftMessage, setDraftMessage] = useState("");
    const [showHistory, setShowHistory] = useState(false);

    // Fetch inbox cases
    const { data: apiInboxCases = [], isLoading: _isLoadingCases } = useQuery({
        queryKey: ['negotiations'],
        queryFn: () => api.listNegotiations(),
    });

    // Use API data if available, otherwise fall back to mock data
    const inboxCases = apiInboxCases && apiInboxCases.length > 0 ? apiInboxCases : mockInboxCases;

    // Fetch selected negotiation details
    const { data: activeNegotiation, isLoading: _isLoadingDetails } = useQuery({
        queryKey: ['negotiation', selectedCaseId],
        queryFn: () => selectedCaseId ? api.getNegotiation(selectedCaseId) : null,
        enabled: !!selectedCaseId,
    });

    // Fetch AI suggestion
    const { data: aiSuggestion } = useQuery({
        queryKey: ['negotiation-suggestion', selectedCaseId],
        queryFn: () => selectedCaseId ? api.getSuggestedDraft(selectedCaseId) : null,
        enabled: !!selectedCaseId,
    });

    // Send reply mutation
    const sendReplyMutation = useMutation({
        mutationFn: (message: string) => api.sendNegotiationReply(selectedCaseId!, message),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['negotiation', selectedCaseId] });
            setDraftMessage("");
        },
    });

    // Determine current case
    const selectedCase = inboxCases.find((c: InboxCase) => c.id === selectedCaseId) || inboxCases[0];

    // Initialize selected case on load
    if (!selectedCaseId && inboxCases.length > 0) {
        setSelectedCaseId(inboxCases[0].id);
    }

    // Use fetched messages or fallback to mock
    const chatMessages: ChatMessage[] = activeNegotiation?.messages || mockChatMessages;

    // Pre-fill draft with AI suggestion if available
    if (aiSuggestion && !draftMessage) {
        setDraftMessage(aiSuggestion);
    }


    const debtorProfile = {
        totalDue: 2580,
        pastDueDays: 45,
        propensityToPay: 62,
        riskLevel: "High Risk" as const,
    };

    const handleInsertOffer = (plan: { downPayment: number; termMonths: number; monthlyPayment: number }) => {
        const offerText = `\n\nBased on your circumstances, I can offer you a payment plan of $${plan.monthlyPayment.toFixed(2)}/month for ${plan.termMonths} months${plan.downPayment > 0 ? ` with a down payment of $${plan.downPayment.toFixed(2)}` : ""}.`;
        setDraftMessage((prev) => prev + offerText);
    };

    const handleRefreshDraft = () => {
        // Use AI analysis to generate contextual suggestion
        const lastDebtorMessage = chatMessages.filter(m => m.type === 'debtor').pop();
        if (lastDebtorMessage) {
            const analysis = analyzeMessage(lastDebtorMessage.content, debtorProfile.totalDue);
            setDraftMessage(analysis.suggestedResponse);
        } else {
            setDraftMessage(generateMessageSuggestion('hesitant', debtorProfile.totalDue, 'formal'));
        }
    };

    // Real-time sentiment analysis on inbox cases
    const analyzedInboxCases = useMemo(() => {
        return inboxCases.map((caseItem: InboxCase) => {
            const analysis = analyzeSentiment(caseItem.lastMessage);
            return {
                ...caseItem,
                analyzedSentiment: analysis.sentiment,
                sentimentConfidence: analysis.confidence,
                sentimentKeywords: analysis.keywords,
            };
        });
    }, [inboxCases]);

    // Analyze the last debtor message for intent
    const lastDebtorMessage = chatMessages.filter(m => m.type === 'debtor').pop();
    const intentAnalysis = useMemo(() => {
        if (!lastDebtorMessage) return null;
        return analyzeMessage(lastDebtorMessage.content, debtorProfile.totalDue);
    }, [lastDebtorMessage, debtorProfile.totalDue]);

    return (
        <div className="h-[calc(100vh-8rem)] flex gap-4">
            {/* Left Sidebar - Inbox */}
            <div className="w-72 flex-shrink-0 flex flex-col bg-card rounded-xl border border-border overflow-hidden">
                {/* Inbox Header */}
                <div className="p-4 border-b border-border">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="font-semibold text-foreground">Inbox</h2>
                        <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200">
                            3 New
                        </Badge>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search cases..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-muted/50 border-0 rounded-lg text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-2 p-3 border-b border-border">
                    {(["all", "urgent", "negotiating"] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setFilter(tab)}
                            className={cn(
                                "px-3 py-1.5 text-xs font-medium rounded-full transition-colors",
                                filter === tab
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                            )}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Case List */}
                <div className="flex-1 overflow-y-auto scrollbar-thin">
                    {analyzedInboxCases.map((caseItem) => (
                        <button
                            key={caseItem.id}
                            onClick={() => setSelectedCaseId(caseItem.id)}
                            className={cn(
                                "w-full p-4 text-left border-b border-border hover:bg-muted/30 transition-colors",
                                selectedCaseId === caseItem.id && "bg-muted/50"
                            )}
                        >
                            <div className="flex items-start gap-3">
                                <Avatar
                                    fallback={caseItem.debtor.initials}
                                    alt={caseItem.debtor.name}
                                    size="md"
                                    className="bg-primary/10 text-primary"
                                />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-medium text-foreground text-sm">
                                            {caseItem.debtor.name}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {caseItem.timestamp}
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                                        {caseItem.lastMessage}
                                    </p>
                                    <div className="flex gap-2 items-center">
                                        <Badge className={cn("text-xs", sentimentConfig[caseItem.analyzedSentiment].className)}>
                                            {sentimentConfig[caseItem.analyzedSentiment].label}
                                        </Badge>
                                        <span className="text-xs text-muted-foreground">
                                            {caseItem.sentimentConfidence}%
                                        </span>
                                        <Badge variant="outline" className="text-xs">
                                            {caseItem.channel.toUpperCase()}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Center - Chat Thread */}
            <div className="flex-1 flex flex-col bg-card rounded-xl border border-border overflow-hidden">
                {/* Thread Header */}
                <div className="p-4 border-b border-border flex items-center justify-between">
                    <div>
                        <h2 className="font-semibold text-foreground">Negotiation Thread</h2>
                        <p className="text-xs text-muted-foreground">
                            Case ID: {selectedCase.id} • Last activity 10m ago
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            className="p-2 hover:bg-muted rounded-lg transition-colors"
                            onClick={() => setShowHistory(!showHistory)}
                            title="Case History"
                        >
                            <Clock className={cn("w-4 h-4", showHistory ? "text-primary" : "text-muted-foreground")} />
                        </button>
                        <button
                            className="p-2 hover:bg-muted rounded-lg transition-colors"
                            onClick={() => alert('Case Options: Escalate, Mark Resolved, Add to Watchlist')}
                            title="More Options"
                        >
                            <MoreVertical className="w-4 h-4 text-muted-foreground" />
                        </button>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
                    {/* Date Separator */}
                    <div className="flex items-center gap-3 justify-center">
                        <span className="text-xs text-muted-foreground px-3 py-1 bg-muted rounded-full">
                            Today, Oct 24
                        </span>
                    </div>

                    {chatMessages.map((msg) => (
                        <div
                            key={msg.id}
                            className={cn(
                                "max-w-[70%]",
                                msg.type === "debtor" ? "ml-auto" : ""
                            )}
                        >
                            <div
                                className={cn(
                                    "p-4 rounded-xl",
                                    msg.type === "automated" && "bg-primary text-primary-foreground",
                                    msg.type === "debtor" && "bg-muted text-foreground",
                                    msg.type === "agent" && "bg-emerald-100 text-emerald-900"
                                )}
                            >
                                <p className="text-sm leading-relaxed">{msg.content}</p>
                            </div>
                            <p className={cn(
                                "text-xs text-muted-foreground mt-1",
                                msg.type === "debtor" && "text-right"
                            )}>
                                {msg.timestamp}
                            </p>
                        </div>
                    ))}

                    {/* AI Intent Analysis Card */}
                    {intentAnalysis && (
                        <Card className="p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                    <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="font-semibold text-sm text-foreground">
                                            AI INTENT ANALYSIS
                                        </h4>
                                        <div className="flex items-center gap-1">
                                            {intentAnalysis.sentiment.sentiment === 'cooperative' && <TrendingUp className="w-4 h-4 text-emerald-600" />}
                                            {intentAnalysis.sentiment.sentiment === 'hostile' && <TrendingDown className="w-4 h-4 text-red-600" />}
                                            {intentAnalysis.sentiment.sentiment === 'hesitant' && <Minus className="w-4 h-4 text-amber-600" />}
                                            <Badge className={cn("text-xs", sentimentConfig[intentAnalysis.sentiment.sentiment].className)}>
                                                {sentimentConfig[intentAnalysis.sentiment.sentiment].label} ({intentAnalysis.sentiment.confidence}%)
                                            </Badge>
                                        </div>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">
                                        {intentAnalysis.sentiment.sentiment === 'cooperative' && (
                                            <>Debtor is showing <strong>willingness to cooperate</strong>. Good opportunity to finalize payment arrangements.</>
                                        )}
                                        {intentAnalysis.sentiment.sentiment === 'hesitant' && (
                                            <>Debtor is <strong>uncertain</strong> due to financial constraints. Consider offering flexible payment options.</>
                                        )}
                                        {intentAnalysis.sentiment.sentiment === 'hostile' && (
                                            <>Debtor is <strong>defensive</strong>. Recommend de-escalation and professional tone.</>
                                        )}
                                    </p>
                                    {intentAnalysis.sentiment.keywords.length > 0 && (
                                        <div className="flex flex-wrap gap-1">
                                            <span className="text-xs text-muted-foreground">Key signals:</span>
                                            {intentAnalysis.sentiment.keywords.slice(0, 5).map((keyword, i) => (
                                                <Badge key={i} variant="outline" className="text-xs">
                                                    {keyword}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Card>
                    )}

                    {/* Suggested Draft */}
                    <div className="space-y-2">
                        <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                            ✨ Suggested Draft
                        </Badge>
                        <div className="bg-muted/50 rounded-xl p-4 border border-border">
                            <textarea
                                value={draftMessage}
                                onChange={(e) => setDraftMessage(e.target.value)}
                                className="w-full bg-transparent text-sm text-foreground resize-none focus:outline-none min-h-[100px]"
                            />
                            <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-border">
                                <button
                                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                                    onClick={handleRefreshDraft}
                                    title="Generate new suggestion"
                                >
                                    <RefreshCw className="w-4 h-4 text-muted-foreground" />
                                </button>
                                <button
                                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                                    onClick={() => setDraftMessage(prev => prev + ' 😊')}
                                    title="Add emoji"
                                >
                                    <Smile className="w-4 h-4 text-muted-foreground" />
                                </button>
                                <button
                                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                                    onClick={() => alert('File attachment: Select a document to attach to this message')}
                                    title="Attach file"
                                >
                                    <Paperclip className="w-4 h-4 text-muted-foreground" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Send Bar */}
                <div className="p-4 border-t border-border flex items-center gap-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>Channel:</span>
                        <Badge variant="outline">SMS (Primary)</Badge>
                    </div>
                    <div className="flex-1" />
                    <Button variant="outline" onClick={() => setDraftMessage("")}>
                        Discard
                    </Button>
                    <Button
                        className="gap-2"
                        onClick={() => sendReplyMutation.mutate(draftMessage)}
                        disabled={!draftMessage || sendReplyMutation.isPending}
                    >
                        {sendReplyMutation.isPending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        Send Reply
                    </Button>
                </div>
            </div>

            {/* Right Sidebar - Debtor Profile & Calculator */}
            <div className="w-80 flex-shrink-0 space-y-4 overflow-y-auto scrollbar-thin">
                {/* Debtor Profile Card */}
                <Card className="p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-foreground">Debtor Profile</h3>
                        <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                            {debtorProfile.riskLevel}
                        </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">Total Due</p>
                            <p className="text-2xl font-bold text-foreground">
                                ${debtorProfile.totalDue.toLocaleString()}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">Past Due</p>
                            <p className="text-2xl font-bold text-red-600">
                                {debtorProfile.pastDueDays} Days
                            </p>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-muted-foreground">Propensity to Pay</span>
                            <span className="text-sm font-semibold text-emerald-600">
                                {debtorProfile.propensityToPay}%
                            </span>
                        </div>
                        <Progress
                            value={debtorProfile.propensityToPay}
                            variant="success"
                            size="md"
                        />
                    </div>
                </Card>

                {/* Plan Calculator */}
                <PlanCalculator
                    totalDue={debtorProfile.totalDue}
                    onInsertOffer={handleInsertOffer}
                />
            </div>
        </div>
    );
}
