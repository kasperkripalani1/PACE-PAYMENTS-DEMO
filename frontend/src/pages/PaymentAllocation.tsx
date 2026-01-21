import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import {
    Upload,
    Sparkles,
    Filter,
    Download,
    ChevronLeft,
    ChevronRight,
    Landmark,
    ArrowRightLeft,
    Plus,
    Check,
    FileText,
    RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/api/client";

// Types
interface UnallocatedPayment {
    id: string;
    amount: number;
    type: "ach" | "wire";
    timestamp: string;
    reference: string;
}

interface AllocationRow {
    id: string;
    date: string;
    account: string;
    accountId: string;
    totalReceived: number;
    principal: number;
    interest: number;
    fees: number;
}

interface Settlement {
    id: string;
    batchNumber: string;
    date: string;
    amount: number;
}

// Fallback mock data for demo/offline use
const mockUnallocatedPayments: UnallocatedPayment[] = [
    {
        id: "1",
        amount: 5000.00,
        type: "ach",
        timestamp: "Today, 10:42 AM",
        reference: "SMITH-182-PAY",
    },
    {
        id: "2",
        amount: 12450.00,
        type: "wire",
        timestamp: "Yesterday, 4:15 PM",
        reference: "UNKNOWN_SENDER",
    },
];

// Mock Data (To be replaced with real endpoints in future phases)
const allocations: AllocationRow[] = [
    {
        id: "1",
        date: "Oct 24",
        account: "J. Doe Enterprises",
        accountId: "88392",
        totalReceived: 2500.00,
        principal: 2000.00,
        interest: 250.00,
        fees: 250.00,
    },
    {
        id: "2",
        date: "Oct 24",
        account: "Smith & Co Logistics",
        accountId: "10293",
        totalReceived: 5000.00,
        principal: 0,
        interest: 0,
        fees: 0,
    },
    {
        id: "3",
        date: "Oct 23",
        account: "Tech Solutions Inc",
        accountId: "44821",
        totalReceived: 12450.00,
        principal: 10000.00,
        interest: 2000.00,
        fees: 0,
    },
];

const recentSettlements: Settlement[] = [
    { id: "1", batchNumber: "#992", date: "Sep 30", amount: 45200 },
    { id: "2", batchNumber: "#991", date: "Sep 15", amount: 32150 },
];

export function PaymentAllocation() {
    const queryClient = useQueryClient();
    const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
    const [isExporting, setIsExporting] = useState(false);
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);

    // Fetch unallocated payments (Holding Area)
    const { data: apiUnallocatedPayments = [], isLoading: isLoadingPayments } = useQuery({
        queryKey: ['unallocated-payments'],
        queryFn: () => api.listUnallocatedPayments(),
    });

    // Use API data if available, otherwise fall back to mock data
    const unallocatedPayments = apiUnallocatedPayments && apiUnallocatedPayments.length > 0
        ? apiUnallocatedPayments
        : mockUnallocatedPayments;

    // Auto-allocate mutation
    const autoAllocateMutation = useMutation({
        mutationFn: () => api.autoAllocatePayments(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['unallocated-payments'] });
        },
    });

    // Settlement calculations
    const grossCollected = 14950.00;
    const commissionRate = 0.20;
    const commission = grossCollected * commissionRate;
    const taxes = 0;
    const netToClient = grossCollected - commission - taxes;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 2,
        }).format(amount);
    };

    // Export allocations to CSV
    const handleExportCSV = async () => {
        setIsExporting(true);
        try {
            // Generate CSV content from allocations data
            const headers = ["Date", "Account", "Account ID", "Total Received", "Principal", "Interest", "Fees"];
            const rows = allocations.map(row => [
                row.date,
                row.account,
                row.accountId,
                row.totalReceived.toFixed(2),
                row.principal.toFixed(2),
                row.interest.toFixed(2),
                row.fees.toFixed(2)
            ]);

            const csvContent = [
                headers.join(","),
                ...rows.map(row => row.join(","))
            ].join("\n");

            // Create and download CSV file
            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `allocations_${new Date().toISOString().split("T")[0]}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Failed to export CSV:", error);
        } finally {
            setIsExporting(false);
        }
    };

    // Generate PDF settlement report
    const handleGenerateReport = async () => {
        setIsGeneratingReport(true);
        try {
            // Generate PDF content as HTML (can be printed to PDF)
            const reportContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Settlement Report</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 40px; }
        h1 { color: #1a1a1a; border-bottom: 2px solid #3b82f6; padding-bottom: 10px; }
        .summary { margin: 20px 0; padding: 20px; background: #f5f5f5; border-radius: 8px; }
        .summary-row { display: flex; justify-content: space-between; margin: 8px 0; }
        .label { color: #666; }
        .value { font-weight: bold; }
        .total { font-size: 1.2em; color: #22c55e; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f5f5f5; font-weight: 600; }
        .amount { text-align: right; }
    </style>
</head>
<body>
    <h1>Settlement Report</h1>
    <p>Generated: ${new Date().toLocaleDateString()}</p>
    
    <div class="summary">
        <div class="summary-row">
            <span class="label">Period</span>
            <span class="value">Oct 1 - Oct 25</span>
        </div>
        <div class="summary-row">
            <span class="label">Gross Collected</span>
            <span class="value">${formatCurrency(grossCollected)}</span>
        </div>
        <div class="summary-row">
            <span class="label">Commission (20%)</span>
            <span class="value">-${formatCurrency(commission)}</span>
        </div>
        <div class="summary-row">
            <span class="label">Taxes</span>
            <span class="value">-${formatCurrency(taxes)}</span>
        </div>
        <div class="summary-row">
            <span class="label">Net to Client</span>
            <span class="value total">${formatCurrency(netToClient)}</span>
        </div>
    </div>
    
    <h2>Allocation Details</h2>
    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th>Account</th>
                <th class="amount">Total Received</th>
                <th class="amount">Principal</th>
                <th class="amount">Interest</th>
                <th class="amount">Fees</th>
            </tr>
        </thead>
        <tbody>
            ${allocations.map(row => `
                <tr>
                    <td>${row.date}</td>
                    <td>${row.account}<br><small style="color:#666">ID: ${row.accountId}</small></td>
                    <td class="amount">${formatCurrency(row.totalReceived)}</td>
                    <td class="amount">${formatCurrency(row.principal)}</td>
                    <td class="amount">${formatCurrency(row.interest)}</td>
                    <td class="amount">${formatCurrency(row.fees)}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>
</body>
</html>`;

            // Open in new window for printing/saving as PDF
            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(reportContent);
                printWindow.document.close();
                printWindow.print();
            }
        } catch (error) {
            console.error("Failed to generate report:", error);
        } finally {
            setIsGeneratingReport(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Financial Operations</span>
                <span>/</span>
                <span className="text-foreground font-medium">Allocation</span>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Payment Allocation</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage unallocated funds and automate creditor settlements.
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="gap-2">
                        <Upload className="w-4 h-4" />
                        Import Bank Feed
                    </Button>
                    <Button
                        className="gap-2"
                        onClick={() => autoAllocateMutation.mutate()}
                        disabled={autoAllocateMutation.isPending || unallocatedPayments.length === 0}
                    >
                        {autoAllocateMutation.isPending ? (
                            <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                            <Sparkles className="w-4 h-4" />
                        )}
                        Auto-Allocate All
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-3">
                <select className="bg-muted border-0 rounded-lg px-3 py-2 text-sm text-foreground">
                    <option>Date Range: Oct 2023</option>
                    <option>Date Range: Sep 2023</option>
                    <option>Date Range: Aug 2023</option>
                </select>
                <select className="bg-muted border-0 rounded-lg px-3 py-2 text-sm text-foreground">
                    <option>Creditor: All Active</option>
                    <option>Creditor: Sparkasse</option>
                    <option>Creditor: Deutsche Bank</option>
                </select>
                <select className="bg-muted border-0 rounded-lg px-3 py-2 text-sm text-foreground">
                    <option>Status: Unallocated</option>
                    <option>Status: All</option>
                    <option>Status: Allocated</option>
                </select>
            </div>

            {/* Main Grid */}
            <div className="grid gap-6 grid-cols-12">
                {/* Left Column - Payments & Allocations */}
                <div className="col-span-8 space-y-6">
                    {/* Holding Area */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                🏦 HOLDING AREA
                            </h3>
                            <span className="text-sm text-amber-600">
                                {unallocatedPayments.length} Items Attention Required
                            </span>
                        </div>
                        <div className="flex gap-4 overflow-x-auto pb-2">
                            {isLoadingPayments ? (
                                <div className="text-sm text-muted-foreground p-4">Loading payments...</div>
                            ) : unallocatedPayments.length === 0 ? (
                                <div className="text-sm text-muted-foreground p-4 border border-dashed rounded-lg w-full text-center">
                                    No unallocated payments found
                                </div>
                            ) : (
                                unallocatedPayments.map((payment: UnallocatedPayment) => (
                                    <Card
                                        key={payment.id}
                                        className={cn(
                                            "p-4 min-w-[200px] cursor-pointer border-2 transition-all",
                                            selectedPayments.includes(payment.id)
                                                ? "border-primary bg-primary/5"
                                                : "border-transparent hover:border-border"
                                        )}
                                        onClick={() => {
                                            setSelectedPayments((prev) =>
                                                prev.includes(payment.id)
                                                    ? prev.filter((id) => id !== payment.id)
                                                    : [...prev, payment.id]
                                            );
                                        }}
                                    >
                                        <div className="flex items-start justify-between mb-3">
                                            <div className={cn(
                                                "p-2 rounded-lg",
                                                payment.type === "ach" ? "bg-amber-100" : "bg-blue-100"
                                            )}>
                                                {payment.type === "ach" ? (
                                                    <Landmark className="w-5 h-5 text-amber-600" />
                                                ) : (
                                                    <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                                                )}
                                            </div>
                                            <Badge variant="outline" className="text-xs uppercase">
                                                {payment.type}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground">{payment.timestamp}</p>
                                        <p className="text-2xl font-bold text-foreground mt-1">
                                            {formatCurrency(payment.amount)}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-2">
                                            Ref: {payment.reference}
                                        </p>
                                    </Card>
                                ))
                            )}
                            {/* Add More Placeholder */}
                            <Card className="p-4 min-w-[100px] border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
                                <Plus className="w-6 h-6 text-muted-foreground" />
                            </Card>
                        </div>
                    </div>

                    {/* Detailed Allocation Table */}
                    <Card className="p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-foreground flex items-center gap-2">
                                📋 Detailed Allocation
                            </h3>
                            <div className="flex gap-2">
                                <Button variant="ghost" size="sm" className="gap-2">
                                    <Filter className="w-4 h-4" />
                                    Filter
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="gap-2"
                                    onClick={handleExportCSV}
                                    disabled={isExporting}
                                >
                                    {isExporting ? (
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Download className="w-4 h-4" />
                                    )}
                                    {isExporting ? 'Exporting...' : 'Export'}
                                </Button>
                            </div>
                        </div>

                        <div className="rounded-lg border border-border overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/50">
                                        <TableHead className="font-semibold">DATE</TableHead>
                                        <TableHead className="font-semibold">ACCOUNT / PAYER</TableHead>
                                        <TableHead className="font-semibold text-right">TOTAL REC'D</TableHead>
                                        <TableHead className="font-semibold text-right text-primary">PRINCIPAL</TableHead>
                                        <TableHead className="font-semibold text-right">INTEREST</TableHead>
                                        <TableHead className="font-semibold text-right">FEES</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {allocations.map((row) => (
                                        <TableRow key={row.id} className="hover:bg-muted/30">
                                            <TableCell className="font-medium">{row.date}</TableCell>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium text-foreground">{row.account}</p>
                                                    <p className="text-xs text-muted-foreground">ID: {row.accountId}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right font-medium">
                                                {formatCurrency(row.totalReceived)}
                                            </TableCell>
                                            <TableCell className="text-right text-primary font-semibold">
                                                {row.principal > 0 ? formatCurrency(row.principal) : "0.00"}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {row.interest > 0 ? formatCurrency(row.interest) : "0.00"}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {row.fees > 0 ? formatCurrency(row.fees) : "0.00"}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                            <p className="text-sm text-muted-foreground">
                                Showing 3 of 145 pending allocations
                            </p>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm">
                                    <ChevronLeft className="w-4 h-4 mr-1" />
                                    Previous
                                </Button>
                                <Button variant="outline" size="sm">
                                    Next
                                    <ChevronRight className="w-4 h-4 ml-1" />
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right Column - Settlement Preview */}
                <div className="col-span-4 space-y-6">
                    {/* Settlement Preview */}
                    <Card className="p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-foreground">Settlement Preview</h3>
                            <Badge className="bg-emerald-100 text-emerald-700 text-xs">LIVE</Badge>
                        </div>

                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Period</span>
                                <span className="text-sm font-medium text-foreground">Oct 1 - Oct 25</span>
                            </div>
                            <div className="h-px bg-border" />
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Gross Collected</span>
                                <span className="text-sm font-semibold text-foreground">
                                    {formatCurrency(grossCollected)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Commission (20%)</span>
                                <span className="text-sm font-medium text-red-600">
                                    -{formatCurrency(commission)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Taxes</span>
                                <span className="text-sm font-medium text-red-600">
                                    -{formatCurrency(taxes)}
                                </span>
                            </div>
                            <div className="h-px bg-border" />
                            <div className="flex justify-between">
                                <span className="text-sm font-semibold text-foreground">Net to Client</span>
                                <span className="text-lg font-bold text-emerald-600">
                                    {formatCurrency(netToClient)}
                                </span>
                            </div>
                        </div>

                        <Button
                            className="w-full gap-2"
                            onClick={handleGenerateReport}
                            disabled={isGeneratingReport}
                        >
                            {isGeneratingReport ? (
                                <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : (
                                <FileText className="w-4 h-4" />
                            )}
                            {isGeneratingReport ? 'Generating...' : 'Generate Report'}
                        </Button>
                    </Card>

                    {/* Recent Settlements */}
                    <Card className="p-5">
                        <h3 className="font-semibold text-foreground mb-4">Recent Settlements</h3>
                        <div className="space-y-3">
                            {recentSettlements.map((settlement) => (
                                <div
                                    key={settlement.id}
                                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer"
                                >
                                    <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                                        <Check className="w-4 h-4 text-emerald-600" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-foreground">
                                            Batch {settlement.batchNumber}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {settlement.date} • {formatCurrency(settlement.amount)}
                                        </p>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
