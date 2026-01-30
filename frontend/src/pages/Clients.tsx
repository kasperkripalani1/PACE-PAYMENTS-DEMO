import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Search, Plus, Building2, TrendingUp, Users, Euro } from "lucide-react";
import { api } from "@/api/client";
import { useDebounce } from "@/hooks/use-debounce";
import type { ClientWithStats } from "@/types";

// Fallback mock data for demo/offline use
const mockClients: ClientWithStats[] = [
    {
        id: "c1",
        company_name: "Sparkasse München",
        display_name: "Sparkasse",
        email: "inkasso@sparkasse-muenchen.de",
        contact_person: "Dr. Martin Weber",
        phone: "+49 89 2166 0",
        city: "München",
        country: "DE",
        status: "active",
        portal_enabled: true,
        onboarding_completed: true,
        created_at: "2024-01-15",
        updated_at: "2024-12-01",
        active_cases: 156,
        total_outstanding: 2450000,
        collected_this_month: 185000,
        sla_compliance_rate: 98.5,
    },
    {
        id: "c2",
        company_name: "Vodafone GmbH",
        display_name: "Vodafone",
        email: "forderungen@vodafone.de",
        contact_person: "Sarah Klein",
        phone: "+49 211 533 0",
        city: "Düsseldorf",
        country: "DE",
        status: "active",
        portal_enabled: true,
        onboarding_completed: true,
        created_at: "2024-03-20",
        updated_at: "2024-12-10",
        active_cases: 423,
        total_outstanding: 890000,
        collected_this_month: 67000,
        sla_compliance_rate: 94.2,
    },
    {
        id: "c3",
        company_name: "Deutsche Bank AG",
        display_name: "Deutsche Bank",
        email: "mahnwesen@db.com",
        contact_person: "Thomas Müller",
        phone: "+49 69 910 00",
        city: "Frankfurt",
        country: "DE",
        status: "active",
        portal_enabled: true,
        onboarding_completed: true,
        created_at: "2023-11-01",
        updated_at: "2024-12-15",
        active_cases: 89,
        total_outstanding: 4200000,
        collected_this_month: 320000,
        sla_compliance_rate: 99.1,
    },
    {
        id: "c4",
        company_name: "1&1 Internet AG",
        display_name: "1&1",
        email: "inkasso@1und1.de",
        contact_person: "Lisa Schneider",
        phone: "+49 721 913 0",
        city: "Montabaur",
        country: "DE",
        status: "active",
        portal_enabled: false,
        onboarding_completed: true,
        created_at: "2024-06-10",
        updated_at: "2024-12-08",
        active_cases: 234,
        total_outstanding: 456000,
        collected_this_month: 34000,
        sla_compliance_rate: 91.8,
    },
];

export function Clients() {
    const navigate = useNavigate();
    const [suchbegriff, setSuchbegriff] = useState("");
    const debouncedSuchbegriff = useDebounce(suchbegriff, 500);

    const { data: apiClients, isLoading } = useQuery({
        queryKey: ['clients', debouncedSuchbegriff],
        queryFn: () => api.listClients(1, 100, debouncedSuchbegriff || undefined),
        staleTime: 30000,
        retry: 1,
    });

    // Use API data if available, otherwise fall back to mock data
    const clients = apiClients && apiClients.length > 0 ? apiClients : mockClients;

    // Filter by search - memoized to prevent re-filtering on every render
    const gefiltert = useMemo(() => clients.filter(
        (c) =>
            c.company_name.toLowerCase().includes(debouncedSuchbegriff.toLowerCase()) ||
            (c.contact_person?.toLowerCase().includes(debouncedSuchbegriff.toLowerCase()))
    ), [clients, debouncedSuchbegriff]);

    // Calculate stats from clients - memoized expensive reductions
    const totalClients = gefiltert.length;

    const { totalOutstanding, totalActiveCases, avgCompliance } = useMemo(() => {
        const outstanding = gefiltert.reduce((sum, c) => sum + c.total_outstanding, 0);
        const activeCases = gefiltert.reduce((sum, c) => sum + c.active_cases, 0);
        const compliance = gefiltert.length > 0
            ? gefiltert.reduce((sum, c) => sum + c.sla_compliance_rate, 0) / gefiltert.length
            : 100;

        return {
            totalOutstanding: outstanding,
            totalActiveCases: activeCases,
            avgCompliance: compliance
        };
    }, [gefiltert]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('de-DE', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const statusBadge = (status: string) => {
        const styles: Record<string, string> = {
            active: "bg-success/10 text-success",
            suspended: "bg-warning/10 text-warning",
            terminated: "bg-destructive/10 text-destructive",
        };
        const labels: Record<string, string> = {
            active: "Aktiv",
            suspended: "Pausiert",
            terminated: "Beendet",
        };
        return { className: styles[status] || "bg-muted text-muted-foreground", label: labels[status] || status };
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-4xl font-bold text-foreground mb-2">Mandanten</h1>
                    <p className="text-muted-foreground">Verwalten Sie Ihre Gläubiger und deren Forderungen</p>
                </div>
                <Button onClick={() => navigate('/clients/new')}>
                    <Plus className="w-4 h-4 mr-2" />
                    Neuer Mandant
                </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-4">
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Building2 className="w-5 h-5 text-primary" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Gesamt Mandanten</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{totalClients}</p>
                    <p className="text-sm text-muted-foreground mt-2">
                        {gefiltert.filter(c => c.status === 'active').length} aktiv
                    </p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-success/10">
                            <Euro className="w-5 h-5 text-success" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Offene Forderungen</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{formatCurrency(totalOutstanding)}</p>
                    <p className="text-sm text-muted-foreground mt-2">Über alle Mandanten</p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Users className="w-5 h-5 text-primary" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Aktive Fälle</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{totalActiveCases}</p>
                    <p className="text-sm text-muted-foreground mt-2">In Bearbeitung</p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-success/10">
                            <TrendingUp className="w-5 h-5 text-success" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Ø SLA-Erfüllung</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{avgCompliance.toFixed(1)}%</p>
                    <p className="text-sm text-success mt-2">Zielwert erreicht</p>
                </Card>
            </div>

            <Card className="p-6">
                <div className="flex gap-4 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input
                            placeholder="Mandant suchen..."
                            value={suchbegriff}
                            onChange={(e) => setSuchbegriff(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                </div>

                {isLoading ? (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">Laden...</p>
                    </div>
                ) : (
                    <div className="rounded-lg border border-border overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/50">
                                    <TableHead className="font-semibold">Unternehmen</TableHead>
                                    <TableHead className="font-semibold">Ansprechpartner</TableHead>
                                    <TableHead className="font-semibold">Aktive Fälle</TableHead>
                                    <TableHead className="font-semibold">Offene Forderungen</TableHead>
                                    <TableHead className="font-semibold">SLA</TableHead>
                                    <TableHead className="font-semibold">Status</TableHead>
                                    <TableHead className="text-right font-semibold">Aktionen</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {gefiltert.map((client) => (
                                    <TableRow
                                        key={client.id}
                                        className="hover:bg-muted/30 transition-colors cursor-pointer"
                                        onClick={() => navigate(`/clients/${client.id}`)}
                                    >
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                                    <Building2 className="w-5 h-5 text-primary" />
                                                </div>
                                                <div>
                                                    <p className="font-medium">{client.company_name}</p>
                                                    <p className="text-sm text-muted-foreground">{client.email}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {client.contact_person || '-'}
                                        </TableCell>
                                        <TableCell className="font-semibold">{client.active_cases}</TableCell>
                                        <TableCell className="font-semibold">{formatCurrency(client.total_outstanding)}</TableCell>
                                        <TableCell>
                                            <span className={client.sla_compliance_rate >= 95 ? 'text-success' : client.sla_compliance_rate >= 80 ? 'text-warning' : 'text-destructive'}>
                                                {client.sla_compliance_rate.toFixed(0)}%
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={statusBadge(client.status).className}>
                                                {statusBadge(client.status).label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/clients/${client.id}`); }}>
                                                Details
                                            </Button>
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
