import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { AuditTrail, type AuditTrailEvent } from "@/components/AuditTrail";
import { InternalNotesChat, type NoteMessage } from "@/components/InternalNotesChat";
import { api } from "@/api/client";
import { logger } from "@/lib/logger";
import {
    Phone,
    Mail,
    MapPin,
    CheckCircle,
    XCircle,
    Pause,
    Play,
    MessageSquare,
    ExternalLink,
    FileText,
    ArrowLeft,
    Loader2,
} from "lucide-react";

// Mock debtor database - matches Debtors.tsx for consistency
const mockDebtorDatabase: Record<string, {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar: string;
    since: string;
    totalDue: number;
    dunningStage: number;
    riskScore: number;
    riskLevel: "Low Risk" | "Medium Risk" | "High Risk";
    creditorReference: string;
    contacts: Array<{ type: string; value: string; label: string; isPrimary?: boolean; verified: boolean; note?: string }>;
    locations: Array<{ address: string; city: string; isCurrent?: boolean; period?: string }>;
    invoice: { id: string; amount: number; pdfUrl: string };
}> = {
    d1: {
        id: "d1",
        name: "Maximilian Berger",
        email: "m.berger@email.de",
        phone: "+49 176 1234567",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
        since: "Mar 2023",
        totalDue: 5420.50,
        dunningStage: 2,
        riskScore: 72,
        riskLevel: "High Risk",
        creditorReference: "Sparkasse München",
        contacts: [
            { type: "phone", value: "+49 176 1234567", label: "Mobil", isPrimary: true, verified: true },
            { type: "email", value: "m.berger@email.de", label: "Privat", verified: true },
        ],
        locations: [
            { address: "Leopoldstraße 42", city: "München, 80802", isCurrent: true },
        ],
        invoice: { id: "INV-2023-089", amount: 5420.50, pdfUrl: "/invoices/inv-2023-089.pdf" },
    },
    d2: {
        id: "d2",
        name: "Elena Petrova",
        email: "e.petrova@mail.com",
        phone: "+49 151 9876543",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face",
        since: "Jan 2024",
        totalDue: 3200.00,
        dunningStage: 1,
        riskScore: 45,
        riskLevel: "Medium Risk",
        creditorReference: "Vodafone GmbH",
        contacts: [
            { type: "phone", value: "+49 151 9876543", label: "Mobil", isPrimary: true, verified: true },
            { type: "email", value: "e.petrova@mail.com", label: "Privat", verified: true },
        ],
        locations: [
            { address: "Schillerstraße 15", city: "Berlin, 10625", isCurrent: true },
        ],
        invoice: { id: "INV-2024-012", amount: 3200.00, pdfUrl: "/invoices/inv-2024-012.pdf" },
    },
    d3: {
        id: "d3",
        name: "Thomas Weber",
        email: "t.weber@web.de",
        phone: "+49 170 5551234",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
        since: "Nov 2022",
        totalDue: 8750.00,
        dunningStage: 3,
        riskScore: 85,
        riskLevel: "High Risk",
        creditorReference: "Deutsche Bank AG",
        contacts: [
            { type: "phone", value: "+49 170 5551234", label: "Mobil", isPrimary: true, verified: true },
            { type: "email", value: "t.weber@web.de", label: "Privat", verified: false, note: "Nicht erreichbar" },
        ],
        locations: [
            { address: "Königsallee 88", city: "Düsseldorf, 40212", isCurrent: true },
            { address: "Hauptstraße 12", city: "Köln, 50667", period: "2020 - 2022" },
        ],
        invoice: { id: "INV-2022-456", amount: 8750.00, pdfUrl: "/invoices/inv-2022-456.pdf" },
    },
    d4: {
        id: "d4",
        name: "Anna Schmidt",
        email: "anna.schmidt@gmail.com",
        phone: "+49 172 3334455",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
        since: "Feb 2024",
        totalDue: 1102.00,
        dunningStage: 1,
        riskScore: 28,
        riskLevel: "Low Risk",
        creditorReference: "1&1 Internet AG",
        contacts: [
            { type: "phone", value: "+49 172 3334455", label: "Mobil", isPrimary: true, verified: true },
            { type: "email", value: "anna.schmidt@gmail.com", label: "Privat", verified: true },
        ],
        locations: [
            { address: "Goethestraße 7", city: "Frankfurt, 60313", isCurrent: true },
        ],
        invoice: { id: "INV-2024-033", amount: 1102.00, pdfUrl: "/invoices/inv-2024-033.pdf" },
    },
    d5: {
        id: "d5",
        name: "Michael Hoffmann",
        email: "m.hoffmann@outlook.de",
        phone: "+49 160 7778899",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face",
        since: "Dec 2023",
        totalDue: 2890.75,
        dunningStage: 2,
        riskScore: 55,
        riskLevel: "Medium Risk",
        creditorReference: "Sparkasse München",
        contacts: [
            { type: "phone", value: "+49 160 7778899", label: "Mobil", isPrimary: true, verified: true },
            { type: "email", value: "m.hoffmann@outlook.de", label: "Geschäftlich", verified: true },
        ],
        locations: [
            { address: "Marienplatz 3", city: "München, 80331", isCurrent: true },
        ],
        invoice: { id: "INV-2023-201", amount: 2890.75, pdfUrl: "/invoices/inv-2023-201.pdf" },
    },
};

// Default fallback for unknown IDs
const defaultCaseData = {
    id: "unknown",
    name: "Unknown Debtor",
    email: "unknown@example.com",
    phone: "+49 000 0000000",
    avatar: "",
    since: "Unknown",
    totalDue: 0,
    dunningStage: 1,
    riskScore: 50,
    riskLevel: "Medium Risk" as const,
    creditorReference: "Unknown",
    contacts: [],
    locations: [],
    invoice: { id: "N/A", amount: 0, pdfUrl: "" },
};

const auditEvents: AuditTrailEvent[] = [
    {
        id: "1",
        type: "note",
        title: "Promised to Pay",
        description: 'Debtor agreed to pay $500.00 by next Friday. Updated status to "PTP Active".',
        timestamp: new Date().toISOString(),
        user: { name: "Alex Morgan", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face" },
    },
    {
        id: "2",
        type: "email",
        title: 'Automated "Second Notice" Sent',
        description: "Subject: Urgent: Your account is past due...",
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        metadata: { emailOpened: 2, emailClicked: true, linkUrl: "#", linkLabel: "View Email" },
    },
    {
        id: "3",
        type: "call",
        title: "Jane Doe called regarding invoice",
        description: "Customer disputed the late fee added on Oct 15th. Says she never received the first notice.",
        timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
        metadata: { audioUrl: "/recordings/call-123.mp3", duration: "04:28" },
    },
    {
        id: "4",
        type: "payment",
        title: "Partial Payment Received",
        timestamp: new Date(Date.now() - 2 * 86400000 + 3600000).toISOString(),
        metadata: { amount: 500 },
    },
];

const internalNotes: NoteMessage[] = [
    {
        id: "1",
        content: "Customer disputes late fee. I'm escalating to manager review.",
        author: { name: "Agent Smith", avatar: undefined },
        timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
        id: "2",
        content: "Approved. Waive the $50 fee if she pays principal by Friday.",
        author: { name: "You", isCurrentUser: true },
        timestamp: new Date(Date.now() - 86400000).toISOString(),
    },
];


export function CaseDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [notes, setNotes] = useState(internalNotes);
    const [isPaused, setIsPaused] = useState(false);
    const [isPauseLoading, setIsPauseLoading] = useState(false);
    const [isNoteSending, setIsNoteSending] = useState(false);

    // Look up case data from mock database using route ID
    const caseData = id && mockDebtorDatabase[id] ? mockDebtorDatabase[id] : defaultCaseData;

    // Toggle pause/resume automation
    const handleTogglePause = async () => {
        if (!id) return;
        setIsPauseLoading(true);

        try {
            if (isPaused) {
                // Resume automation
                await api.resumeDunning(id);
                setIsPaused(false);
            } else {
                // Pause automation
                await api.pauseDunning(id, "Manual pause by user");
                setIsPaused(true);
            }
        } catch (error) {
            logger.error("Failed to toggle automation", error);
            // Still toggle locally for demo purposes if API fails
            setIsPaused(!isPaused);
        } finally {
            setIsPauseLoading(false);
        }
    };

    // Send note with API persistence
    const handleSendNote = async (message: string) => {
        setIsNoteSending(true);

        const newNote: NoteMessage = {
            id: Date.now().toString(),
            content: message,
            author: { name: "You", isCurrentUser: true },
            timestamp: new Date().toISOString(),
        };

        // Optimistically add note to UI
        setNotes([...notes, newNote]);

        try {
            // Persist note via API (using communications endpoint)
            if (id) {
                await api.sendNegotiationReply(id, message);
            }
        } catch (error) {
            logger.error("Failed to save note", error);
            // Note is still shown locally even if API fails
        } finally {
            setIsNoteSending(false);
        }
    };

    // Show not found state if debtor doesn't exist
    if (!id || !mockDebtorDatabase[id]) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
                <FileText className="w-16 h-16 text-muted-foreground" />
                <h2 className="text-2xl font-bold text-foreground">Case Not Found</h2>
                <p className="text-muted-foreground">The case with ID "{id}" could not be found.</p>
                <Button onClick={() => navigate("/cases")} className="gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Cases
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Breadcrumb Header */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Link to="/cases" className="hover:text-foreground transition-colors">
                    Cases
                </Link>
                <span>›</span>
                <span>Active</span>
                <span>›</span>
                <span className="text-foreground font-medium">ID: #{id || caseData.id}</span>
            </div>

            {/* Hero Section - Responsive */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Avatar
                        src={caseData.avatar}
                        alt={caseData.name}
                        size="xl"
                        className="ring-4 ring-background shadow-lg"
                    />
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-bold text-foreground">
                                {caseData.name}
                            </h1>
                            <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                DUNNING STAGE {caseData.dunningStage}
                            </Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                            <span>📅 Since {caseData.since}</span>
                            <span>•</span>
                            <span className="font-semibold text-foreground">
                                € Total Due: €{caseData.totalDue.toLocaleString()}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Risk Score */}
                    <div className="flex items-center gap-3 px-4 py-2 bg-muted rounded-xl">
                        <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold">
                            {caseData.riskScore}
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-muted-foreground">AI RISK SCORE</p>
                            <p className="text-sm font-semibold text-red-600">{caseData.riskLevel}</p>
                        </div>
                    </div>

                    {/* Paused Badge */}
                    {isPaused && (
                        <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                            AUTOMATION PAUSED
                        </Badge>
                    )}

                    {/* Action Buttons */}
                    <Button
                        variant="outline"
                        className={`gap-2 ${isPaused
                            ? 'text-emerald-600 border-emerald-200 hover:bg-emerald-50'
                            : 'text-amber-600 border-amber-200 hover:bg-amber-50'
                            }`}
                        onClick={handleTogglePause}
                        disabled={isPauseLoading}
                    >
                        {isPauseLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isPaused ? (
                            <Play className="w-4 h-4" />
                        ) : (
                            <Pause className="w-4 h-4" />
                        )}
                        {isPaused ? 'Resume Automation' : 'Pause Automation'}
                    </Button>
                    <Button className="gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Manual Outreach
                    </Button>
                </div>
            </div>

            {/* Main Content Grid - Responsive */}
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-12">
                {/* Left Column - Contact Details & Locations */}
                <div className="col-span-1 md:col-span-1 lg:col-span-3 space-y-6">
                    {/* Contact Details */}
                    <Card className="p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                                Contact Details
                            </h3>
                            <button className="p-1.5 hover:bg-muted rounded-lg transition-colors">
                                <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                            </button>
                        </div>
                        <div className="space-y-4">
                            {caseData.contacts.map((contact, index) => (
                                <div key={index} className="flex items-start gap-3">
                                    <div className="p-2 rounded-lg bg-muted">
                                        {contact.type === "phone" ? (
                                            <Phone className="w-4 h-4 text-muted-foreground" />
                                        ) : (
                                            <Mail className="w-4 h-4 text-muted-foreground" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-medium text-foreground truncate">
                                                {contact.value}
                                            </p>
                                            {contact.verified ? (
                                                <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                                            ) : (
                                                <XCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {contact.label}
                                            {contact.isPrimary && " • Primary"}
                                            {contact.note && ` • ${contact.note}`}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Locations */}
                    <Card className="p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                                Locations
                            </h3>
                            <button className="p-1.5 hover:bg-muted rounded-lg transition-colors">
                                <MapPin className="w-4 h-4 text-muted-foreground" />
                            </button>
                        </div>

                        {/* Map Placeholder */}
                        <div className="h-32 bg-muted rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                            <img
                                src="https://api.mapbox.com/styles/v1/mapbox/light-v11/static/-73.9857,40.7484,12,0/300x150?access_token=placeholder"
                                alt="Location map"
                                className="w-full h-full object-cover opacity-50"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                }}
                            />
                            <div className="absolute">
                                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg">
                                    <MapPin className="w-4 h-4 text-primary-foreground" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {caseData.locations.map((location, index) => (
                                <div key={index} className="flex items-start gap-2">
                                    <div className={`w-2 h-2 rounded-full mt-2 ${location.isCurrent ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                                    <div>
                                        <p className="text-sm font-medium text-foreground">
                                            {location.address}
                                        </p>
                                        <p className="text-xs text-muted-foreground">{location.city}</p>
                                        {location.isCurrent && (
                                            <Badge variant="outline" className="mt-1 text-xs bg-primary/10 text-primary border-primary/20">
                                                CURRENT
                                            </Badge>
                                        )}
                                        {location.period && (
                                            <p className="text-xs text-muted-foreground mt-1">{location.period}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* Center Column - Audit Trail */}
                <div className="col-span-1 md:col-span-2 lg:col-span-6">
                    <AuditTrail events={auditEvents} />
                </div>

                {/* Right Column - Invoice & Notes */}
                <div className="col-span-1 md:col-span-1 lg:col-span-3 space-y-6">
                    {/* Invoice Preview */}
                    <Card className="p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                <FileText className="w-4 h-4 text-red-500" />
                                {caseData.invoice.id}
                            </h3>
                            <button className="p-1.5 hover:bg-muted rounded-lg transition-colors">
                                <ExternalLink className="w-4 h-4 text-muted-foreground" />
                            </button>
                        </div>

                        {/* PDF Preview Placeholder */}
                        <div className="aspect-[3/4] bg-muted rounded-lg flex items-center justify-center mb-3">
                            <div className="text-center">
                                <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-2" />
                                <p className="text-xs text-muted-foreground">PDF Preview</p>
                            </div>
                        </div>

                        <div className="text-right">
                            <p className="text-2xl font-bold text-foreground">
                                ${caseData.invoice.amount.toLocaleString()}
                            </p>
                        </div>
                    </Card>

                    {/* Internal Notes */}
                    <InternalNotesChat
                        messages={notes}
                        onSendMessage={handleSendNote}
                        className="h-[350px]"
                    />
                </div>
            </div>
        </div>
    );
}
