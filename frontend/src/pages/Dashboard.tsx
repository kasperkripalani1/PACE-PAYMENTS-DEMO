import { useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    DollarSign,
    Play,
    Download,
    Target,
    Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { KPICard } from "@/components/KPICard";
import { ActivityFeed, type ActivityItem } from "@/components/ActivityFeed";
import { AvatarStack } from "@/components/ui/avatar";
import { api } from "@/api/client";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
} from "recharts";
import { DASHBOARD_CONFIG, formatCurrency, formatDate } from "@/lib/config";
import { generateCSV, downloadCSV, generateFilenameWithDate } from "@/lib/csvExport";


// Import mock data from config
const { revenueData, caseStatusData } = DASHBOARD_CONFIG;

const mockActivityItems: ActivityItem[] = [
    {
        id: "1",
        type: "payment",
        title: "Payment Received",
        description: "for Case #4092",
        timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
        metadata: { amount: 500, caseId: "4092" },
    },
    {
        id: "2",
        type: "dunning",
        title: "Dunning Level 2 sent",
        description: "to Case #3321",
        timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
        metadata: { caseId: "3321" },
    },
    {
        id: "3",
        type: "case_assigned",
        title: "New Case #4100",
        description: "assigned to Alex Morgan",
        timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
        metadata: { agentName: "Alex Morgan", source: "API Integration" },
    },
    {
        id: "4",
        type: "legal",
        title: "Legal Action Initiated",
        description: "for Case #2201",
        timestamp: new Date(Date.now() - 3 * 60 * 60000).toISOString(),
        metadata: { caseId: "2201" },
    },
    {
        id: "5",
        type: "note",
        title: "Note added to Case",
        description: "#3922 - Debtor promised payment by Friday",
        timestamp: new Date(Date.now() - 4 * 60 * 60000).toISOString(),
        metadata: { caseId: "3922" },
    },
    {
        id: "6",
        type: "sync",
        title: "System Sync Completed",
        description: "1,240 records updated",
        timestamp: new Date(Date.now() - 5 * 60 * 60000).toISOString(),
    },
];

const assignedAgents = [
    {
        src: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
        alt: "Alex Morgan",
    },
    {
        src: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face",
        alt: "Sarah Smith",
    },
    {
        src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
        alt: "John Doe",
    },
    { fallback: "MK", alt: "Maria K" },
    { fallback: "TW", alt: "Tom W" },
    { fallback: "LJ", alt: "Lisa J" },
    { fallback: "PB", alt: "Peter B" },
    { fallback: "AN", alt: "Anna N" },
];

// formatCurrency moved to lib/config.ts

export function Dashboard() {
    const navigate = useNavigate();
    const [isExporting, setIsExporting] = useState(false);

    // Fetch real data from APIs
    const { data: debts } = useQuery({
        queryKey: ["debts"],
        queryFn: () => api.listDebts(),
        staleTime: 60000,
        retry: 1,
    });

    // Calculate metrics from API data or use defaults from config
    const hasApiData = debts && debts.length > 0;

    const totalOutstanding = hasApiData
        ? debts.reduce((sum, d) => sum + d.current_amount, 0)
        : DASHBOARD_CONFIG.defaultMetrics.totalOutstanding;

    const totalOriginal = hasApiData
        ? debts.reduce((sum, d) => sum + d.original_amount, 0)
        : DASHBOARD_CONFIG.defaultMetrics.totalOriginal;

    const collectionRate = totalOriginal > 0
        ? Math.round(((totalOriginal - totalOutstanding) / totalOriginal) * 100)
        : 68;

    const activeCases = hasApiData
        ? debts.filter((d) => !["paid_in_full", "written_off"].includes(d.status)).length
        : DASHBOARD_CONFIG.defaultMetrics.activeCases;

    const totalCases = hasApiData ? debts.length : DASHBOARD_CONFIG.defaultMetrics.totalCases;

    // Export Monthly Report handler with useCallback for performance
    const handleExportMonthlyReport = useCallback(() => {
        setIsExporting(true);

        // Simulate loading state for better UX
        setTimeout(() => {
            try {
                // Generate CSV content
                const headers = ["Metric", "Value"];
                const rows: (string | number)[][] = [
                    ["Report Date", formatDate(new Date())],
                    ["Collection Rate", `${collectionRate}%`],
                    ["Total Outstanding", formatCurrency(totalOutstanding)],
                    ["Active Cases", activeCases.toString()],
                    ["Total Cases", totalCases.toString()],
                ];

                // Add debt details if available
                if (hasApiData && debts) {
                    rows.push(["", ""]); // Empty row
                    rows.push(["--- Debt Details ---", ""]);
                    debts.forEach((d, i) => {
                        rows.push([`Case ${i + 1}`, `${d.creditor_reference}: ${formatCurrency(d.current_amount)}`]);
                    });
                }

                const csvContent = generateCSV(headers, rows);
                const filename = generateFilenameWithDate("monthly_report");
                downloadCSV(csvContent, filename);

                toast.success("Monthly report exported successfully");
            } catch (error) {
                console.error("Export failed:", error);
                toast.error("Failed to export report");
            } finally {
                setIsExporting(false);
            }
        }, 500);
    }, [collectionRate, totalOutstanding, activeCases, totalCases, hasApiData, debts]);

    return (
        <div className="space-y-6">
            {/* KPI Cards Row */}
            <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
                <KPICard
                    title="Collection Rate"
                    value={`${collectionRate}%`}
                    trend={{ value: 12, label: DASHBOARD_CONFIG.collectionRateTargetLabel }}
                    icon={Target}
                    variant="default"
                />
                <KPICard
                    title="Total Outstanding"
                    value={formatCurrency(totalOutstanding)}
                    trend={{ value: 2.4, direction: "up", label: "High Priority: $420k" }}
                    icon={DollarSign}
                    variant="success"
                />
                <div className="relative">
                    <KPICard
                        title="Active Cases"
                        value={activeCases.toString()}
                        trend={{ value: -5, direction: "down", label: "42 assigned today" }}
                        icon={Users}
                    />
                    <div className="absolute top-6 right-6">
                        <AvatarStack avatars={assignedAgents} max={4} size="sm" />
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
                {/* Left Column - Charts */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Revenue Trends Chart */}
                    <Card className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-lg font-semibold text-foreground">
                                    Revenue Trends
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Collections over last 30 days
                                </p>
                            </div>
                            <select
                                aria-label="Select revenue time period"
                                className="text-sm bg-muted border-0 rounded-lg px-3 py-1.5 text-muted-foreground"
                            >
                                <option>Last 30 Days</option>
                                <option>Last 90 Days</option>
                                <option>This Year</option>
                            </select>
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={revenueData}>
                                    <defs>
                                        <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="hsl(210, 100%, 45%)" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="hsl(210, 100%, 45%)" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                                        tickFormatter={(value) => `$${value / 1000}k`}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            background: "hsl(var(--popover))",
                                            border: "1px solid hsl(var(--border))",
                                            borderRadius: "8px",
                                            boxShadow: "var(--shadow-md)",
                                        }}
                                        labelStyle={{ color: "hsl(var(--foreground))" }}
                                        formatter={(value) => value !== undefined ? [formatCurrency(value as number), "Collected"] : ["", ""]}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="collected"
                                        stroke="hsl(210, 100%, 45%)"
                                        strokeWidth={2}
                                        fillOpacity={1}
                                        fill="url(#colorCollected)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* Bottom Row - Case Status + Quick Actions */}
                    <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
                        {/* Case Status Donut */}
                        <Card className="p-6">
                            <h3 className="text-lg font-semibold text-foreground mb-4">
                                Case Status
                            </h3>
                            <div className="h-52 flex items-center justify-center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={caseStatusData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={50}
                                            outerRadius={70}
                                            paddingAngle={4}
                                            dataKey="value"
                                        >
                                            {caseStatusData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Legend
                                            layout="vertical"
                                            align="right"
                                            verticalAlign="middle"
                                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                            formatter={(value, entry: any) => (
                                                <span className="text-sm text-foreground">
                                                    {value} <span className="text-muted-foreground">{entry.payload.value}%</span>
                                                </span>
                                            )}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="text-center -mt-4">
                                <p className="text-3xl font-bold text-foreground">{totalCases}</p>
                                <p className="text-sm text-muted-foreground">TOTAL</p>
                            </div>
                        </Card>

                        {/* Quick Automation Actions */}
                        <Card className="p-6">
                            <h3 className="text-lg font-semibold text-foreground mb-4">
                                Quick Automation
                            </h3>
                            <div className="space-y-3">
                                <button
                                    className="w-full flex items-center gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-left"
                                    onClick={() => navigate('/dunning')}
                                    disabled={isExporting}
                                >
                                    <div className="p-2 rounded-lg bg-primary/10">
                                        <Play className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-foreground">Send Bulk Dunning</p>
                                        <p className="text-sm text-muted-foreground">
                                            42 cases eligible for Level 2
                                        </p>
                                    </div>
                                </button>
                                <button
                                    className="w-full flex items-center gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                                    onClick={handleExportMonthlyReport}
                                    disabled={isExporting}
                                >
                                    <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                                        {isExporting ? (
                                            <Loader2 className="w-5 h-5 animate-spin text-emerald-600 dark:text-emerald-400" />
                                        ) : (
                                            <Download className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-medium text-foreground">
                                            {isExporting ? "Exporting Report..." : "Export Monthly Report"}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            CSV and PDF formats
                                        </p>
                                    </div>
                                </button>
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Right Column - Activity Feed */}
                <div className="lg:col-span-1">
                    <ActivityFeed
                        items={mockActivityItems}
                        title="Activity Feed"
                        showViewAll
                        onViewAll={() => navigate('/communications')}
                    />
                </div>
            </div>
        </div>
    );
}
