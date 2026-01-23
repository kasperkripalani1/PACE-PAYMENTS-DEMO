import { useState } from "react";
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
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Play,
    Pause,
    RefreshCw,
    Filter,
    Bell,
    AlertTriangle,
    TriangleAlert,
    FileText,
    Mail,
    Edit,
    Check,
    Clock,
    MoreVertical,
    Plus,
    Trash2,
    Copy,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Types
interface DunningStage {
    id: string;
    name: string;
    stageNumber: number;
    trigger: string;
    fees: string;
    template: {
        name: string;
        channel: string;
    };
    icon: "bell" | "warning" | "alert";
    iconColor: string;
}

interface BatchRun {
    id: string;
    name: string;
    description: string;
    scheduled: string;
    volume: number;
    estimatedValue: number;
    riskLevel: "low" | "high";
    status: "awaiting_approval" | "queued" | "running" | "completed";
}

// Mock Data
const initialDunningStages: DunningStage[] = [
    {
        id: "1",
        name: "Payment Reminder",
        stageNumber: 1,
        trigger: "T+3 Days",
        fees: "No Fees",
        template: { name: "Friendly_Nudge_v2", channel: "Email + SMS" },
        icon: "bell",
        iconColor: "bg-blue-100 text-blue-600",
    },
    {
        id: "2",
        name: "1st Mahnung",
        stageNumber: 2,
        trigger: "T+14 Days",
        fees: "€2.50 Fixed",
        template: { name: "Formal_Notice_DE", channel: "PDF Attachment" },
        icon: "warning",
        iconColor: "bg-amber-100 text-amber-600",
    },
    {
        id: "3",
        name: "2nd Mahnung",
        stageNumber: 3,
        trigger: "T+28 Days",
        fees: "5%",
        template: { name: "Warning_Letter_DE", channel: "Registered Mail" },
        icon: "alert",
        iconColor: "bg-red-100 text-red-600",
    },
];

const initialBatchRuns: BatchRun[] = [
    {
        id: "1",
        name: "Weekly SMB Batch",
        description: "Standard Dunning Cycle",
        scheduled: "Today, 14:00",
        volume: 142,
        estimatedValue: 45200.00,
        riskLevel: "low",
        status: "awaiting_approval",
    },
    {
        id: "2",
        name: "High Value Overdue",
        description: "Key Accounts > €10k",
        scheduled: "Tomorrow, 09:00",
        volume: 12,
        estimatedValue: 120500.00,
        riskLevel: "high",
        status: "queued",
    },
];

const stageIcons = {
    bell: Bell,
    warning: TriangleAlert,
    alert: AlertTriangle,
};

export function Dunning() {
    const [engineActive, setEngineActive] = useState(true);
    const [dunningStages, setDunningStages] = useState(initialDunningStages);
    const [batchRuns, setBatchRuns] = useState(initialBatchRuns);

    // Modal states
    const [editStageId, setEditStageId] = useState<string | null>(null);
    const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
    const [filterStatus, setFilterStatus] = useState<string>("all");
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Edit form state
    const [editFormData, setEditFormData] = useState<{ trigger: string; fees: string; templateName: string } | null>(null);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("de-DE", {
            style: "currency",
            currency: "EUR",
            minimumFractionDigits: 2,
        }).format(amount);
    };

    // Handlers
    const handleApprove = (batchId: string) => {
        setBatchRuns(prev => prev.map(b =>
            b.id === batchId ? { ...b, status: "queued" as const } : b
        ));
    };

    const handleRefresh = () => {
        setIsRefreshing(true);
        setTimeout(() => setIsRefreshing(false), 1000);
    };

    const handleDeleteStage = (stageId: string) => {
        setDunningStages(prev => prev.filter(s => s.id !== stageId));
    };

    const handleDuplicateStage = (stage: DunningStage) => {
        const newStage = {
            ...stage,
            id: Date.now().toString(),
            name: `${stage.name} (Copy)`,
            stageNumber: dunningStages.length + 1,
        };
        setDunningStages(prev => [...prev, newStage]);
    };

    const handleAddStage = () => {
        const newStage: DunningStage = {
            id: Date.now().toString(),
            name: `Stage ${dunningStages.length + 1}`,
            stageNumber: dunningStages.length + 1,
            trigger: "T+7 Days",
            fees: "€5.00",
            template: { name: "New_Template", channel: "Email" },
            icon: "bell",
            iconColor: "bg-blue-100 text-blue-600",
        };
        setDunningStages(prev => [...prev, newStage]);
    };

    const filteredBatches = filterStatus === "all"
        ? batchRuns
        : batchRuns.filter(b => b.status === filterStatus);

    const selectedStage = editStageId ? dunningStages.find(s => s.id === editStageId) : null;

    // Initialize edit form when stage selected
    const openEditModal = (stageId: string) => {
        const stage = dunningStages.find(s => s.id === stageId);
        if (stage) {
            setEditFormData({ trigger: stage.trigger, fees: stage.fees, templateName: stage.template.name });
            setEditStageId(stageId);
        }
    };

    const handleSaveStage = () => {
        if (editStageId && editFormData) {
            setDunningStages(prev => prev.map(s =>
                s.id === editStageId
                    ? { ...s, trigger: editFormData.trigger, fees: editFormData.fees, template: { ...s.template, name: editFormData.templateName } }
                    : s
            ));
        }
        setEditStageId(null);
        setEditFormData(null);
    };

    const handleToggleEngine = () => {
        const action = engineActive ? 'pausieren' : 'aktivieren';
        if (confirm(`Möchten Sie die Dunning Engine wirklich ${action}?`)) {
            setEngineActive(!engineActive);
        }
    };

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Settings</span>
                <span>/</span>
                <span>Automation</span>
                <span>/</span>
                <span className="text-foreground font-medium">Dunning Engine</span>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Dunning Ladder Visualizer</h1>
                    <p className="text-muted-foreground mt-1">
                        Configure escalation stages, late fee logic, and template triggers visually.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Badge
                        className={cn(
                            "gap-2 px-3 py-1.5",
                            engineActive
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                : "bg-muted text-muted-foreground"
                        )}
                    >
                        <span className={cn(
                            "w-2 h-2 rounded-full",
                            engineActive ? "bg-emerald-500" : "bg-muted-foreground"
                        )} />
                        ENGINE {engineActive ? "ACTIVE" : "PAUSED"}
                    </Badge>
                    <Button variant="ghost" size="icon">
                        <RefreshCw className="w-4 h-4" />
                    </Button>
                    <Button
                        variant="outline"
                        className={cn(
                            "gap-2",
                            !engineActive && "text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                        )}
                        onClick={handleToggleEngine}
                    >
                        {engineActive ? (
                            <>
                                <Pause className="w-4 h-4" />
                                Pause
                            </>
                        ) : (
                            <>
                                <Play className="w-4 h-4" />
                                Resume
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* Dunning Stage Pipeline */}
            <Card className="p-6">
                <div className="flex items-start gap-4 overflow-x-auto pb-4">
                    {dunningStages.map((stage, index) => {
                        const IconComponent = stageIcons[stage.icon];
                        return (
                            <div key={stage.id} className="flex items-start gap-4">
                                {/* Stage Card */}
                                <div className="w-72 flex-shrink-0">
                                    {/* Stage indicator */}
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className={cn(
                                            "w-3 h-3 rounded-full",
                                            stage.stageNumber === 1 && "bg-blue-500",
                                            stage.stageNumber === 2 && "bg-amber-500",
                                            stage.stageNumber === 3 && "bg-red-500",
                                        )} />
                                    </div>

                                    <Card className="p-4 border-2 hover:border-primary/30 transition-colors">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className={cn("p-2 rounded-lg", stage.iconColor)}>
                                                    <IconComponent className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-foreground">{stage.name}</h3>
                                                    <p className="text-xs text-muted-foreground">STAGE {stage.stageNumber}</p>
                                                </div>
                                            </div>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <button className="p-1 hover:bg-muted rounded transition-colors">
                                                        <MoreVertical className="w-4 h-4 text-muted-foreground" />
                                                    </button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => openEditModal(stage.id)}>
                                                        <Edit className="w-4 h-4 mr-2" />
                                                        Edit Stage
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleDuplicateStage(stage)}>
                                                        <Copy className="w-4 h-4 mr-2" />
                                                        Duplicate
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        className="text-destructive"
                                                        onClick={() => handleDeleteStage(stage.id)}
                                                    >
                                                        <Trash2 className="w-4 h-4 mr-2" />
                                                        Delete Stage
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 mb-4">
                                            <div>
                                                <p className="text-xs text-muted-foreground uppercase tracking-wide">Trigger</p>
                                                <p className="text-sm font-medium text-foreground flex items-center gap-1">
                                                    <Clock className="w-3 h-3 text-muted-foreground" />
                                                    {stage.trigger}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-muted-foreground uppercase tracking-wide">Fees</p>
                                                <p className="text-sm font-medium text-foreground">
                                                    💰 {stage.fees}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="p-3 bg-muted/50 rounded-lg flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <FileText className="w-4 h-4 text-muted-foreground" />
                                                <div>
                                                    <p className="text-sm font-medium text-foreground">{stage.template.name}</p>
                                                    <p className="text-xs text-muted-foreground">{stage.template.channel}</p>
                                                </div>
                                            </div>
                                            <button
                                                className="p-1.5 hover:bg-background rounded transition-colors"
                                                onClick={() => openEditModal(stage.id)}
                                            >
                                                <Edit className="w-3 h-3 text-muted-foreground" />
                                            </button>
                                        </div>
                                    </Card>
                                </div>

                                {/* Connector */}
                                {index < dunningStages.length - 1 && (
                                    <div className="flex items-center h-full pt-16">
                                        <div className="w-8 h-0.5 bg-border relative">
                                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-border" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    {/* Add Stage Button */}
                    <div className="w-48 flex-shrink-0 pt-8">
                        <button
                            className="w-full h-40 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors"
                            onClick={handleAddStage}
                        >
                            <Plus className="w-6 h-6" />
                            <span className="text-sm font-medium">Add Stage</span>
                        </button>
                    </div>
                </div>
            </Card>

            {/* Edit Stage Modal */}
            <Dialog open={!!editStageId} onOpenChange={() => setEditStageId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Stage: {selectedStage?.name}</DialogTitle>
                        <DialogDescription>
                            Configure trigger timing, fees, and template for this dunning stage.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium">Trigger</label>
                                <input
                                    type="text"
                                    value={editFormData?.trigger || ''}
                                    onChange={(e) => setEditFormData(prev => prev ? { ...prev, trigger: e.target.value } : null)}
                                    className="w-full mt-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Fees</label>
                                <input
                                    type="text"
                                    value={editFormData?.fees || ''}
                                    onChange={(e) => setEditFormData(prev => prev ? { ...prev, fees: e.target.value } : null)}
                                    className="w-full mt-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Template</label>
                            <input
                                type="text"
                                value={editFormData?.templateName || ''}
                                onChange={(e) => setEditFormData(prev => prev ? { ...prev, templateName: e.target.value } : null)}
                                className="w-full mt-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setEditStageId(null); setEditFormData(null); }}>Cancel</Button>
                        <Button onClick={handleSaveStage}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Batch Run Queue */}
            <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-foreground flex items-center gap-2">
                            📋 BATCH RUN QUEUE
                        </h3>
                        <Badge variant="outline">{filteredBatches.length} Pending</Badge>
                    </div>
                    <div className="flex gap-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="gap-2">
                                    <Filter className="w-4 h-4" />
                                    Filter
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem onClick={() => setFilterStatus("all")}>All</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setFilterStatus("awaiting_approval")}>Awaiting Approval</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setFilterStatus("queued")}>Queued</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setFilterStatus("running")}>Running</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setFilterStatus("completed")}>Completed</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <Button
                            variant="ghost"
                            size="sm"
                            className={cn("gap-2", isRefreshing && "animate-spin")}
                            onClick={handleRefresh}
                        >
                            <RefreshCw className="w-4 h-4" />
                            Refresh
                        </Button>
                    </div>
                </div>

                <div className="rounded-lg border border-border overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50">
                                <TableHead className="font-semibold">BATCH NAME</TableHead>
                                <TableHead className="font-semibold">SCHEDULED</TableHead>
                                <TableHead className="font-semibold">VOLUME</TableHead>
                                <TableHead className="font-semibold">EST. VALUE</TableHead>
                                <TableHead className="font-semibold">RISK LEVEL</TableHead>
                                <TableHead className="font-semibold">STATUS</TableHead>
                                <TableHead className="font-semibold text-right">ACTIONS</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredBatches.map((batch) => (
                                <TableRow
                                    key={batch.id}
                                    className="hover:bg-muted/30 cursor-pointer"
                                    onClick={() => setSelectedBatchId(batch.id === selectedBatchId ? null : batch.id)}
                                >
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "p-2 rounded-lg",
                                                batch.riskLevel === "high" ? "bg-red-100" : "bg-blue-100"
                                            )}>
                                                <Mail className={cn(
                                                    "w-4 h-4",
                                                    batch.riskLevel === "high" ? "text-red-600" : "text-blue-600"
                                                )} />
                                            </div>
                                            <div>
                                                <p className="font-medium text-foreground">{batch.name}</p>
                                                <p className="text-xs text-muted-foreground">{batch.description}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">{batch.scheduled}</TableCell>
                                    <TableCell>
                                        <span className="font-medium text-foreground">{batch.volume}</span>
                                        <span className="text-muted-foreground ml-1">Invoices</span>
                                    </TableCell>
                                    <TableCell className="font-semibold text-foreground">
                                        {formatCurrency(batch.estimatedValue)}
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={cn(
                                            "text-xs",
                                            batch.riskLevel === "high"
                                                ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                        )}>
                                            {batch.riskLevel.toUpperCase()} RISK
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className={cn(
                                                "w-2 h-2 rounded-full",
                                                batch.status === "awaiting_approval" && "bg-amber-500",
                                                batch.status === "queued" && "bg-muted-foreground",
                                                batch.status === "running" && "bg-blue-500",
                                                batch.status === "completed" && "bg-emerald-500",
                                            )} />
                                            <span className="text-sm text-muted-foreground capitalize">
                                                {batch.status.replace("_", " ")}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1">
                                            {batch.status === "awaiting_approval" && (
                                                <Button
                                                    size="sm"
                                                    className="gap-1"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleApprove(batch.id);
                                                    }}
                                                >
                                                    <Check className="w-3 h-3" />
                                                    Approve
                                                </Button>
                                            )}
                                            <Button variant="ghost" size="sm" onClick={(e) => {
                                                e.stopPropagation();
                                                alert(`Batch "${batch.name}" bearbeiten: Diese Funktion ist in Entwicklung`);
                                            }}>
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </Card >
        </div >
    );
}
