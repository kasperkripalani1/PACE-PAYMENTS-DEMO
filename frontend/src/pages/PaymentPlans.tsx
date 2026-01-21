import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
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
import { Plus, Calendar, Euro, CheckCircle } from "lucide-react";
import { api } from "@/api/client";

// Fallback mock data for demo/offline use
const mockPlans = [
    {
        id: "pp1",
        debt_id: "d1",
        debtor_id: "db1",
        total_amount: 5420.50,
        installments: 12,
        installment_amount: 451.71,
        frequency: "monthly" as const,
        start_date: "2024-10-01",
        next_payment_date: "2025-01-01",
        status: "active" as const,
        amount_paid: 1355.13,
        installments_completed: 3,
        created_at: "2024-10-01",
        updated_at: "2024-12-28",
    },
    {
        id: "pp2",
        debt_id: "d2",
        debtor_id: "db2",
        total_amount: 3200.00,
        installments: 6,
        installment_amount: 533.33,
        frequency: "monthly" as const,
        start_date: "2024-11-01",
        next_payment_date: "2025-01-01",
        status: "active" as const,
        amount_paid: 1066.66,
        installments_completed: 2,
        created_at: "2024-11-01",
        updated_at: "2024-12-28",
    },
    {
        id: "pp3",
        debt_id: "d3",
        debtor_id: "db3",
        total_amount: 1500.00,
        installments: 5,
        installment_amount: 300.00,
        frequency: "monthly" as const,
        start_date: "2024-08-01",
        next_payment_date: null,
        status: "completed" as const,
        amount_paid: 1500.00,
        installments_completed: 5,
        created_at: "2024-08-01",
        updated_at: "2024-12-15",
    },
    {
        id: "pp4",
        debt_id: "d4",
        debtor_id: "db4",
        total_amount: 2890.75,
        installments: 10,
        installment_amount: 289.08,
        frequency: "monthly" as const,
        start_date: "2024-09-01",
        next_payment_date: "2025-01-01",
        status: "active" as const,
        amount_paid: 1156.30,
        installments_completed: 4,
        created_at: "2024-09-01",
        updated_at: "2024-12-28",
    },
];

export function PaymentPlans() {
    const navigate = useNavigate();
    const { data: apiPlans, isLoading } = useQuery({
        queryKey: ['payment-plans'],
        queryFn: () => api.listPaymentPlans(),
        staleTime: 30000,
        retry: 1,
    });

    // Use API data if available, otherwise fall back to mock data
    const plans = apiPlans && apiPlans.length > 0 ? apiPlans : mockPlans;

    // Calculate stats
    const activePlans = plans.filter(p => p.status === 'active');
    const completedPlans = plans.filter(p => p.status === 'completed');
    const totalValue = activePlans.reduce((sum, p) => sum + p.total_amount, 0);
    const totalCollected = plans.reduce((sum, p) => sum + p.amount_paid, 0);
    const avgInstallments = activePlans.length > 0
        ? activePlans.reduce((sum, p) => sum + p.installments, 0) / activePlans.length
        : 0;
    const successRate = plans.length > 0
        ? (completedPlans.length / plans.length) * 100
        : 0;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('de-DE', {
            style: 'currency',
            currency: 'EUR',
        }).format(amount);
    };

    const formatDate = (dateString: string | null | undefined) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('de-DE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'completed': return 'Abgeschlossen';
            case 'active': return 'Aktiv';
            case 'defaulted': return 'Ausgefallen';
            case 'cancelled': return 'Storniert';
            default: return 'Vorgeschlagen';
        }
    };

    const getStatusClass = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-success/10 text-success';
            case 'active': return 'bg-primary/10 text-primary';
            case 'defaulted': return 'bg-destructive/10 text-destructive';
            default: return 'bg-warning/10 text-warning';
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-4xl font-bold text-foreground mb-2">Ratenzahlungen</h1>
                    <p className="text-muted-foreground">Verwalten Sie Ratenzahlungsvereinbarungen mit Schuldnern</p>
                </div>
                <Button onClick={() => navigate('/cases/new')}>
                    <Plus className="w-4 h-4 mr-2" />
                    Neuer Ratenplan
                </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-4">
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <CheckCircle className="w-5 h-5 text-primary" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Aktive Pläne</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{activePlans.length}</p>
                    <p className="text-sm text-success mt-2">{formatCurrency(totalValue)} Gesamtwert</p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-success/10">
                            <Euro className="w-5 h-5 text-success" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Eingezogen</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{formatCurrency(totalCollected)}</p>
                    <p className="text-sm text-muted-foreground mt-2">Über alle Pläne</p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Calendar className="w-5 h-5 text-primary" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Ø Laufzeit</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{avgInstallments.toFixed(0)} Monate</p>
                    <p className="text-sm text-muted-foreground mt-2">Durchschnitt</p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-success/10">
                            <CheckCircle className="w-5 h-5 text-success" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Erfolgsquote</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{successRate.toFixed(0)}%</p>
                    <p className="text-sm text-success mt-2">{completedPlans.length} abgeschlossen</p>
                </Card>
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
                                    <TableHead className="font-semibold">Betrag</TableHead>
                                    <TableHead className="font-semibold">Raten</TableHead>
                                    <TableHead className="font-semibold">Fortschritt</TableHead>
                                    <TableHead className="font-semibold">Status</TableHead>
                                    <TableHead className="font-semibold">Nächste Rate</TableHead>
                                    <TableHead className="text-right font-semibold">Aktionen</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {plans.map((plan) => (
                                    <TableRow key={plan.id} className="hover:bg-muted/30 transition-colors">
                                        <TableCell className="font-semibold">{formatCurrency(plan.total_amount)}</TableCell>
                                        <TableCell>{plan.installment_amount && formatCurrency(plan.installment_amount)}/Monat</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${plan.status === 'completed' ? 'bg-success' : 'bg-primary'}`}
                                                        style={{ width: `${(plan.installments_completed / plan.installments) * 100}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs text-muted-foreground">
                                                    {plan.installments_completed}/{plan.installments} Raten
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={getStatusClass(plan.status)}>
                                                {getStatusLabel(plan.status)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {formatDate(plan.next_payment_date)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" onClick={() => navigate(`/cases/${plan.debt_id}`)}>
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
