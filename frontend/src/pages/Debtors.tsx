import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Search, Plus, Upload, AlertCircle, Clock, CheckCircle, FileSearch, Loader2 } from "lucide-react";
import { api } from "@/api/client";
import { BulkImportDialog } from "@/components/BulkImportDialog";
import { ErrorDisplay } from "@/components/ErrorDisplay";
import { mockDebtorData } from "@/lib/mockData";
import { calculateRiskScore, type RiskFactor } from "@/lib/aiAnalysis";
import type { DebtStatus } from "@/types";
import { useDebounce } from "@/hooks/use-debounce";

// Mock data moved to lib/mockData.ts for better organization

// Status configuration
const statusConfig: Record<DebtStatus, { label: string; className: string; icon: React.ReactNode }> = {
    new: { label: "Neu", className: "bg-blue-500/10 text-blue-500", icon: <Clock className="w-3 h-3" /> },
    in_progress: { label: "In Bearbeitung", className: "bg-primary/10 text-primary", icon: <Clock className="w-3 h-3" /> },
    payment_plan_active: { label: "Ratenplan aktiv", className: "bg-success/10 text-success", icon: <CheckCircle className="w-3 h-3" /> },
    partially_paid: { label: "Teilzahlung", className: "bg-warning/10 text-warning", icon: <Clock className="w-3 h-3" /> },
    paid_in_full: { label: "Bezahlt", className: "bg-success/10 text-success", icon: <CheckCircle className="w-3 h-3" /> },
    disputed: { label: "Streitig", className: "bg-destructive/10 text-destructive", icon: <AlertCircle className="w-3 h-3" /> },
    written_off: { label: "Ausgebucht", className: "bg-muted text-muted-foreground", icon: null },
    legal_action: { label: "Rechtlich", className: "bg-destructive/10 text-destructive", icon: <AlertCircle className="w-3 h-3" /> },
};

export function Debtors() {
    const navigate = useNavigate();
    const [suchbegriff, setSuchbegriff] = useState("");
    const debouncedSuchbegriff = useDebounce(suchbegriff, 500);
    const [statusFilter, setStatusFilter] = useState<string>("alle");
    const [showImportDialog, setShowImportDialog] = useState(false);

    const { data: apiDebtors, isLoading, error: debtorsError, refetch: refetchDebtors } = useQuery({
        queryKey: ['debtors', debouncedSuchbegriff],
        queryFn: () => api.listDebtors(1, 100, debouncedSuchbegriff || undefined),
        staleTime: 30000,
        retry: 1,
    });

    const { data: apiDebts } = useQuery({
        queryKey: ['debts'],
        queryFn: () => api.listDebts(),
        staleTime: 30000,
        retry: 1,
    });

    // Transform API data with useMemo for performance
    // Use API data if available, otherwise fall back to mock data
    const debtorDebtsMap = useMemo(() => {
        return (apiDebts || []).reduce((acc, debt) => {
            if (!acc[debt.debtor_id]) {
                acc[debt.debtor_id] = [];
            }
            acc[debt.debtor_id]!.push(debt);
            return acc;
        }, {} as Record<string, NonNullable<typeof apiDebts>>);
    }, [apiDebts]);

    const debtorData = useMemo(() => {
        if (apiDebtors && apiDebtors.length > 0) {
            return apiDebtors.map(debtor => {
                const debtorDebts = debtorDebtsMap[debtor.id] || [];
                const totalAmount = debtorDebts.reduce((sum, d) => sum + d.current_amount, 0);
                const primaryDebt = debtorDebts[0];
                return {
                    id: debtor.id,
                    first_name: debtor.first_name,
                    last_name: debtor.last_name,
                    email: debtor.email || '',
                    phone: debtor.phone || '',
                    risk_score: debtor.risk_score ?? 0,
                    totalAmount,
                    status: (primaryDebt?.status || 'new') as DebtStatus,
                    creditorReference: primaryDebt?.creditor_reference || '-',
                };
            });
        }
        return mockDebtorData;
    }, [apiDebtors, debtorDebtsMap]);

    // Calculate AI risk scores for each debtor
    const debtorDataWithRisk = useMemo(() => {
        return debtorData.map(debtor => {
            // Calculate AI-driven risk score based on available data
            const isOverdue = debtor.status === 'legal_action' || debtor.status === 'disputed';
            const hasPaymentPlan = debtor.status === 'payment_plan_active';
            const riskAnalysis = calculateRiskScore({
                totalDebt: debtor.totalAmount,
                daysPastDue: isOverdue ? 45 : debtor.status === 'in_progress' ? 15 : 0,
                missedPayments: debtor.risk_score && debtor.risk_score > 70 ? 3 : debtor.risk_score && debtor.risk_score > 40 ? 1 : 0,
                communicationsCount: 5,
                responsiveRate: debtor.risk_score ? (100 - debtor.risk_score) / 100 : 0.5,
                hasActivePaymentPlan: hasPaymentPlan,
                paymentPlanCompliance: hasPaymentPlan ? 0.8 : 0,
            });
            return {
                ...debtor,
                aiRiskScore: riskAnalysis.score,
                riskLevel: riskAnalysis.level,
                riskFactors: riskAnalysis.factors,
            };
        });
    }, [debtorData]);

    // Filter by search and status with useMemo for performance
    const gefiltert = useMemo(() => {
        return debtorDataWithRisk.filter((d) => {
            const matchesSearch =
                d.first_name.toLowerCase().includes(suchbegriff.toLowerCase()) ||
                d.last_name.toLowerCase().includes(suchbegriff.toLowerCase()) ||
                (d.email?.toLowerCase().includes(suchbegriff.toLowerCase()));

            const matchesStatus = statusFilter === "alle" || d.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [debtorDataWithRisk, suchbegriff, statusFilter]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('de-DE', {
            style: 'currency',
            currency: 'EUR',
        }).format(amount);
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-4xl font-bold text-foreground mb-2">Schuldner</h1>
                    <p className="text-muted-foreground">
                        {gefiltert.length} {gefiltert.length === 1 ? 'Schuldner' : 'Schuldner'} gefunden
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => setShowImportDialog(true)}>
                        <Upload className="w-4 h-4 mr-2" aria-hidden="true" />
                        CSV Import
                    </Button>
                    <Button onClick={() => navigate("/cases/new")}>
                        <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                        Neuer Fall
                    </Button>
                </div>

                {/* CSV Import Dialog */}
                <BulkImportDialog
                    isOpen={showImportDialog}
                    onClose={() => setShowImportDialog(false)}
                />    </div>

            <Card className="p-6">
                <div className="flex gap-4 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" aria-hidden="true" />
                        <Input
                            placeholder="Schuldner suchen..."
                            aria-label="Schuldner suchen"
                            value={suchbegriff}
                            onChange={(e) => setSuchbegriff(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-48" aria-label="Status filtern">
                            <SelectValue placeholder="Status filtern" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="alle">Alle Status</SelectItem>
                            <SelectItem value="new">Neu</SelectItem>
                            <SelectItem value="in_progress">In Bearbeitung</SelectItem>
                            <SelectItem value="payment_plan_active">Ratenplan aktiv</SelectItem>
                            <SelectItem value="partially_paid">Teilzahlung</SelectItem>
                            <SelectItem value="disputed">Streitig</SelectItem>
                            <SelectItem value="legal_action">Rechtlich</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {debtorsError ? (
                    <ErrorDisplay
                        title="Failed to load debtors"
                        message={debtorsError instanceof Error ? debtorsError.message : "An error occurred while loading debtors"}
                        onRetry={() => refetchDebtors()}
                    />
                ) : isLoading ? (
                    <div className="flex justify-center items-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Lade Schuldner..." />
                    </div>
                ) : gefiltert.length === 0 ? (
                    <div className="text-center py-12">
                        <FileSearch className="w-12 h-12 text-muted-foreground mx-auto mb-4" aria-hidden="true" />
                        <h3 className="text-lg font-medium text-foreground mb-1">Keine Schuldner gefunden</h3>
                        <p className="text-muted-foreground">
                            {suchbegriff
                                ? `Keine Ergebnisse für "${suchbegriff}"`
                                : "Erstellen Sie einen neuen Fall, um zu beginnen."}
                        </p>
                    </div>
                ) : (
                    <div className="rounded-lg border border-border overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/50">
                                    <TableHead className="font-semibold">Name</TableHead>
                                    <TableHead className="font-semibold">Kontakt</TableHead>
                                    <TableHead className="font-semibold">Gläubiger</TableHead>
                                    <TableHead className="font-semibold">Offener Betrag</TableHead>
                                    <TableHead className="font-semibold">Risiko</TableHead>
                                    <TableHead className="font-semibold">Status</TableHead>
                                    <TableHead className="text-right font-semibold">Aktionen</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {gefiltert.map((debtor) => (
                                    <TableRow
                                        key={debtor.id}
                                        className="hover:bg-muted/30 transition-colors cursor-pointer"
                                        onClick={() => navigate(`/cases/${debtor.id}`)}
                                    >
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{debtor.first_name} {debtor.last_name}</p>
                                                <p className="text-sm text-muted-foreground">{debtor.id.slice(0, 8)}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {debtor.email || debtor.phone || '-'}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {debtor.creditorReference}
                                        </TableCell>
                                        <TableCell className="font-semibold">
                                            {formatCurrency(debtor.totalAmount)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Badge className={
                                                    debtor.riskLevel === 'high' ? 'bg-destructive/10 text-destructive' :
                                                        debtor.riskLevel === 'medium' ? 'bg-warning/10 text-warning' :
                                                            'bg-success/10 text-success'
                                                } title={debtor.riskFactors?.map((f: RiskFactor) => f.description).join('\n')}>
                                                    {debtor.aiRiskScore}
                                                </Badge>
                                                <span className={`text-xs ${debtor.riskLevel === 'high' ? 'text-destructive' :
                                                    debtor.riskLevel === 'medium' ? 'text-warning' :
                                                        'text-success'
                                                    }`}>
                                                    {debtor.riskLevel === 'high' ? 'High' :
                                                        debtor.riskLevel === 'medium' ? 'Med' : 'Low'}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={statusConfig[debtor.status]?.className || 'bg-muted'}>
                                                {statusConfig[debtor.status]?.icon}
                                                <span className="ml-1">{statusConfig[debtor.status]?.label || debtor.status}</span>
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={(e) => { e.stopPropagation(); navigate(`/cases/${debtor.id}`); }}
                                            >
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
