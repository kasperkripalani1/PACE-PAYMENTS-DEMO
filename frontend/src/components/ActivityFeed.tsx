import * as React from "react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import {
    DollarSign,
    Mail,
    FileText,
    Gavel,
    MessageSquare,
    RefreshCw,
    User,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface ActivityItem {
    id: string;
    type:
    | "payment"
    | "dunning"
    | "case_new"
    | "case_assigned"
    | "legal"
    | "note"
    | "sync"
    | "email";
    title: string;
    description?: string;
    timestamp: string;
    metadata?: {
        amount?: number;
        caseId?: string;
        agentName?: string;
        source?: string;
    };
}

const activityConfig: Record<
    ActivityItem["type"],
    { icon: LucideIcon; bgColor: string; iconColor: string }
> = {
    payment: {
        icon: DollarSign,
        bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
        iconColor: "text-emerald-600 dark:text-emerald-400",
    },
    dunning: {
        icon: Mail,
        bgColor: "bg-amber-100 dark:bg-amber-900/30",
        iconColor: "text-amber-600 dark:text-amber-400",
    },
    case_new: {
        icon: FileText,
        bgColor: "bg-blue-100 dark:bg-blue-900/30",
        iconColor: "text-blue-600 dark:text-blue-400",
    },
    case_assigned: {
        icon: User,
        bgColor: "bg-purple-100 dark:bg-purple-900/30",
        iconColor: "text-purple-600 dark:text-purple-400",
    },
    legal: {
        icon: Gavel,
        bgColor: "bg-red-100 dark:bg-red-900/30",
        iconColor: "text-red-600 dark:text-red-400",
    },
    note: {
        icon: MessageSquare,
        bgColor: "bg-slate-100 dark:bg-slate-900/30",
        iconColor: "text-slate-600 dark:text-slate-400",
    },
    sync: {
        icon: RefreshCw,
        bgColor: "bg-cyan-100 dark:bg-cyan-900/30",
        iconColor: "text-cyan-600 dark:text-cyan-400",
    },
    email: {
        icon: Mail,
        bgColor: "bg-indigo-100 dark:bg-indigo-900/30",
        iconColor: "text-indigo-600 dark:text-indigo-400",
    },
};

export interface ActivityFeedProps extends React.HTMLAttributes<HTMLDivElement> {
    items: ActivityItem[];
    title?: string;
    showViewAll?: boolean;
    onViewAll?: () => void;
    maxItems?: number;
}

const ActivityFeed = React.memo(
    React.forwardRef<HTMLDivElement, ActivityFeedProps>(
        (
            {
                className,
                items,
                title = "Activity Feed",
                showViewAll = true,
                onViewAll,
                maxItems = 6,
                ...props
            },
            ref
        ) => {
            // Memoize displayItems to avoid recalculation on every render
            const displayItems = useMemo(() => items.slice(0, maxItems), [items, maxItems]);

        const formatTimestamp = (timestamp: string) => {
            const date = new Date(timestamp);
            const now = new Date();
            const diffMs = now.getTime() - date.getTime();
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMs / 3600000);
            const diffDays = Math.floor(diffMs / 86400000);

            if (diffMins < 1) return "Just now";
            if (diffMins < 60) return `${diffMins}m ago`;
            if (diffHours < 24) return `${diffHours}h ago`;
            if (diffDays < 7) return `${diffDays}d ago`;
            return date.toLocaleDateString();
        };

        return (
            <Card ref={ref} className={cn("p-6", className)} {...props}>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">{title}</h3>
                    {showViewAll && (
                        <button
                            onClick={onViewAll}
                            className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                        >
                            View All
                        </button>
                    )}
                </div>
                <div className="space-y-4">
                    {displayItems.map((item) => {
                        const config = activityConfig[item.type];
                        const Icon = config.icon;

                        return (
                            <div key={item.id} className="flex items-start gap-3">
                                <div
                                    className={cn(
                                        "flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center",
                                        config.bgColor
                                    )}
                                >
                                    <Icon className={cn("w-4 h-4", config.iconColor)} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-foreground leading-tight">
                                        {item.title}
                                    </p>
                                    {item.description && (
                                        <p className="text-sm text-muted-foreground mt-0.5 truncate">
                                            {item.description}
                                        </p>
                                    )}
                                    {item.metadata?.amount && (
                                        <p className="text-sm font-medium text-emerald-600 mt-0.5">
                                            Amount: ${item.metadata.amount.toLocaleString()}
                                        </p>
                                    )}
                                </div>
                                <span className="text-xs text-muted-foreground whitespace-nowrap">
                                    {formatTimestamp(item.timestamp)}
                                </span>
                            </div>
                        );
                    })}

                    {items.length === 0 && (
                        <div className="py-8 text-center">
                            <p className="text-sm text-muted-foreground">No recent activity</p>
                        </div>
                    )}
                </div>
            </Card>
        );
    })
);
ActivityFeed.displayName = "ActivityFeed";

export { ActivityFeed };
