import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Mail, MessageSquare, Phone, Bot, FileText } from "lucide-react";
import { api } from "@/api/client";

// Fallback mock data for demo/offline use
const mockCommunications = [
    {
        id: "1",
        debtor_id: "d1",
        channel: "email" as const,
        direction: "outbound" as const,
        subject: "Zahlungserinnerung",
        content: "...",
        status: "delivered" as const,
        ai_generated: true,
        created_at: "2024-12-28T10:00:00Z",
    },
    {
        id: "2",
        debtor_id: "d2",
        channel: "sms" as const,
        direction: "outbound" as const,
        subject: null,
        content: "Zahlungserinnerung: Bitte überweisen Sie...",
        status: "sent" as const,
        ai_generated: true,
        created_at: "2024-12-27T14:30:00Z",
    },
    {
        id: "3",
        debtor_id: "d3",
        channel: "email" as const,
        direction: "outbound" as const,
        subject: "Ratenzahlungsangebot",
        content: "...",
        status: "delivered" as const,
        ai_generated: false,
        created_at: "2024-12-26T09:15:00Z",
    },
    {
        id: "4",
        debtor_id: "d1",
        channel: "phone" as const,
        direction: "outbound" as const,
        subject: "Nachfass-Anruf",
        content: "Telefonat geführt...",
        status: "delivered" as const,
        ai_generated: false,
        created_at: "2024-12-25T11:00:00Z",
    },
    {
        id: "5",
        debtor_id: "d4",
        channel: "letter" as const,
        direction: "outbound" as const,
        subject: "Letzte Mahnung",
        content: "...",
        status: "sent" as const,
        ai_generated: true,
        created_at: "2024-12-24T08:00:00Z",
    },
];

const kanalIcon = (kanal: string) => {
    switch (kanal) {
        case "email": return <Mail className="w-4 h-4" />;
        case "sms": return <MessageSquare className="w-4 h-4" />;
        case "phone": return <Phone className="w-4 h-4" />;
        case "letter": return <FileText className="w-4 h-4" />;
        default: return null;
    }
};

const kanalLabel = (kanal: string) => {
    switch (kanal) {
        case "email": return "E-Mail";
        case "sms": return "SMS";
        case "phone": return "Telefon";
        case "letter": return "Brief";
        case "portal": return "Portal";
        default: return kanal;
    }
};

const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
        delivered: "bg-success/10 text-success",
        sent: "bg-primary/10 text-primary",
        queued: "bg-warning/10 text-warning",
        draft: "bg-muted text-muted-foreground",
        failed: "bg-destructive/10 text-destructive",
        bounced: "bg-destructive/10 text-destructive",
    };
    const labels: Record<string, string> = {
        delivered: "Zugestellt",
        sent: "Gesendet",
        queued: "In Warteschlange",
        draft: "Entwurf",
        failed: "Fehlgeschlagen",
        bounced: "Zurückgewiesen",
    };
    return { className: styles[status] || "bg-muted text-muted-foreground", label: labels[status] || status };
};

export function Communications() {
    const [channelFilter, setChannelFilter] = useState<string | undefined>(undefined);

    const { data: apiCommunications, isLoading } = useQuery({
        queryKey: ['communications', channelFilter],
        queryFn: () => api.listCommunications(channelFilter),
        staleTime: 30000,
        retry: 1,
    });

    // Use API data if available, otherwise fall back to mock data
    const communications = apiCommunications && apiCommunications.length > 0
        ? apiCommunications
        : mockCommunications;

    // Filter by channel if set
    const filtered = channelFilter
        ? communications.filter(c => c.channel === channelFilter)
        : communications;

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('de-DE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-4xl font-bold text-foreground mb-2">Kommunikation</h1>
                <p className="text-muted-foreground">Übersicht aller Schuldner-Kommunikation</p>
            </div>

            <div className="flex gap-2 flex-wrap">
                <Button
                    variant={channelFilter === undefined ? "default" : "secondary"}
                    onClick={() => setChannelFilter(undefined)}
                >
                    Alle
                </Button>
                <Button
                    variant={channelFilter === "email" ? "default" : "secondary"}
                    onClick={() => setChannelFilter("email")}
                >
                    <Mail className="w-4 h-4 mr-2" /> E-Mail
                </Button>
                <Button
                    variant={channelFilter === "sms" ? "default" : "secondary"}
                    onClick={() => setChannelFilter("sms")}
                >
                    <MessageSquare className="w-4 h-4 mr-2" /> SMS
                </Button>
                <Button
                    variant={channelFilter === "phone" ? "default" : "secondary"}
                    onClick={() => setChannelFilter("phone")}
                >
                    <Phone className="w-4 h-4 mr-2" /> Telefon
                </Button>
                <Button
                    variant={channelFilter === "letter" ? "default" : "secondary"}
                    onClick={() => setChannelFilter("letter")}
                >
                    <FileText className="w-4 h-4 mr-2" /> Brief
                </Button>
            </div>

            <Card className="p-6">
                {isLoading ? (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">Laden...</p>
                    </div>
                ) : (
                    <div className="rounded-lg border border-border overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/50">
                                    <TableHead className="font-semibold">Kanal</TableHead>
                                    <TableHead className="font-semibold">Betreff</TableHead>
                                    <TableHead className="font-semibold">Status</TableHead>
                                    <TableHead className="font-semibold">Quelle</TableHead>
                                    <TableHead className="font-semibold">Datum</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filtered.map((comm) => (
                                    <TableRow key={comm.id} className="hover:bg-muted/30 transition-colors">
                                        <TableCell>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                {kanalIcon(comm.channel)}
                                                <span>{kanalLabel(comm.channel)}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {comm.subject || "(SMS-Inhalt)"}
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={statusBadge(comm.status).className}>
                                                {statusBadge(comm.status).label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {comm.ai_generated ? (
                                                <Badge className="bg-primary/10 text-primary">
                                                    <Bot className="w-3 h-3 mr-1" /> KI
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-muted-foreground">Manuell</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {formatDate(comm.created_at)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </Card>
        </div>
    );
}
