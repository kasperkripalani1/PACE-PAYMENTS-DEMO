import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import {
    MessageSquare,
    Mail,
    Phone,
    FileText,
    DollarSign,
    AlertTriangle,
    Play,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface AuditTrailEvent {
    id: string;
    type: "note" | "email" | "call" | "payment" | "status" | "document" | "system";
    title: string;
    description?: string;
    timestamp: string;
    user?: {
        name: string;
        avatar?: string;
    };
    metadata?: {
        amount?: number;
        duration?: string;
        emailOpened?: number;
        emailClicked?: boolean;
        audioUrl?: string;
        linkUrl?: string;
        linkLabel?: string;
    };
}

const eventConfig: Record<
    AuditTrailEvent["type"],
    { icon: LucideIcon; bgColor: string; iconColor: string; label: string }
> = {
    note: {
        icon: MessageSquare,
        bgColor: "bg-amber-100 dark:bg-amber-900/30",
        iconColor: "text-amber-600 dark:text-amber-400",
        label: "NOTE",
    },
    email: {
        icon: Mail,
        bgColor: "bg-blue-100 dark:bg-blue-900/30",
        iconColor: "text-blue-600 dark:text-blue-400",
        label: "EMAIL",
    },
    call: {
        icon: Phone,
        bgColor: "bg-green-100 dark:bg-green-900/30",
        iconColor: "text-green-600 dark:text-green-400",
        label: "INBOUND CALL",
    },
    payment: {
        icon: DollarSign,
        bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
        iconColor: "text-emerald-600 dark:text-emerald-400",
        label: "PAYMENT",
    },
    status: {
        icon: AlertTriangle,
        bgColor: "bg-purple-100 dark:bg-purple-900/30",
        iconColor: "text-purple-600 dark:text-purple-400",
        label: "STATUS",
    },
    document: {
        icon: FileText,
        bgColor: "bg-slate-100 dark:bg-slate-900/30",
        iconColor: "text-slate-600 dark:text-slate-400",
        label: "DOCUMENT",
    },
    system: {
        icon: AlertTriangle,
        bgColor: "bg-gray-100 dark:bg-gray-900/30",
        iconColor: "text-gray-600 dark:text-gray-400",
        label: "SYSTEM",
    },
};

export interface AuditTrailProps extends React.HTMLAttributes<HTMLDivElement> {
    events: AuditTrailEvent[];
    title?: string;
    filterOptions?: string[];
    onFilterChange?: (filter: string) => void;
}

// BOLT: Reusable formatter to avoid creating new Intl instances on every render
const timeFormatter = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
});

const formatTimestamp = (timestamp: string) => {
    return timeFormatter.format(new Date(timestamp));
};

const filterMap: Record<string, AuditTrailEvent["type"]> = {
    "Notes": "note",
    "Emails": "email",
    "Calls": "call",
    "Payments": "payment",
    "Documents": "document",
    "System": "system"
};

const AuditTrail = React.forwardRef<HTMLDivElement, AuditTrailProps>(
    (
        {
            className,
            events,
            title = "Audit Trail",
            filterOptions = ["All Activity", "Notes", "Emails", "Calls", "Payments"],
            onFilterChange,
            ...props
        },
        ref
    ) => {
        const [filter, setFilter] = React.useState("All Activity");

        // Group events by date
        // BOLT: Memoize grouping to prevent expensive recalculation on every render (e.g. filter changes)
        // Optimizes O(N) operation where N is number of events
        const groupedEvents = React.useMemo(() => {
            // Create reference dates once per batch instead of for every event
            const today = new Date();
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);

            const todayStr = today.toDateString();
            const yesterdayStr = yesterday.toDateString();

            const getDateFormat = (timestamp: string) => {
                const date = new Date(timestamp);
                const dateStr = date.toDateString();

                if (dateStr === todayStr) {
                    return "TODAY";
                } else if (dateStr === yesterdayStr) {
                    return "YESTERDAY";
                } else {
                    return date.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                    }).toUpperCase();
                }
            };

            return events.reduce((acc, event) => {
                // BOLT: Filter events before grouping to reduce rendered items
                // This makes the filter UI functional and improves performance
                const activeFilterType = filterMap[filter];
                if (filter !== "All Activity" && activeFilterType && event.type !== activeFilterType) {
                    return acc;
                }

                const dateKey = getDateFormat(event.timestamp);
                if (!acc[dateKey]) {
                    acc[dateKey] = [];
                }
                acc[dateKey].push(event);
                return acc;
            }, {} as Record<string, AuditTrailEvent[]>);
        }, [events, filter]);

        return (
            <Card ref={ref} className={cn("p-6", className)} {...props}>
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                        <span className="text-muted-foreground">⏱</span>
                        {title}
                    </h3>
                    <div className="flex items-center gap-2">
                        <select
                            value={filter}
                            onChange={(e) => {
                                setFilter(e.target.value);
                                onFilterChange?.(e.target.value);
                            }}
                            className="text-sm bg-muted border-0 rounded-lg px-3 py-1.5 text-muted-foreground"
                        >
                            {filterOptions.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                        <button className="p-1.5 hover:bg-muted rounded-lg transition-colors">
                            <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="space-y-6 max-h-[500px] overflow-y-auto scrollbar-thin pr-2">
                    {Object.entries(groupedEvents).map(([dateLabel, dateEvents]) => (
                        <div key={dateLabel}>
                            {/* Date Separator */}
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-px flex-1 bg-border" />
                                <span className="text-xs font-medium text-muted-foreground px-2 py-1 bg-muted rounded-full">
                                    {dateLabel}
                                </span>
                                <div className="h-px flex-1 bg-border" />
                            </div>

                            {/* Events for this date */}
                            <div className="space-y-4">
                                {dateEvents.map((event) => {
                                    const config = eventConfig[event.type];
                                    const Icon = config.icon;

                                    return (
                                        <div key={event.id} className="flex gap-3">
                                            {/* Timeline indicator */}
                                            <div className="flex flex-col items-center">
                                                <div
                                                    className={cn(
                                                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                                                        config.bgColor
                                                    )}
                                                >
                                                    <Icon className={cn("w-4 h-4", config.iconColor)} />
                                                </div>
                                                <div className="w-px h-full bg-border mt-2" />
                                            </div>

                                            {/* Event Content */}
                                            <div className="flex-1 pb-4">
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span
                                                                className={cn(
                                                                    "text-xs font-semibold px-2 py-0.5 rounded",
                                                                    config.bgColor,
                                                                    config.iconColor
                                                                )}
                                                            >
                                                                {config.label}
                                                            </span>
                                                            <span className="font-medium text-foreground">
                                                                {event.title}
                                                            </span>
                                                        </div>

                                                        {event.description && (
                                                            <p className="text-sm text-muted-foreground mt-1">
                                                                {event.description}
                                                            </p>
                                                        )}

                                                        {/* Email metadata */}
                                                        {event.type === "email" && event.metadata?.linkUrl && (
                                                            <div className="mt-2 p-3 bg-muted/50 rounded-lg border border-border">
                                                                <p className="text-sm text-muted-foreground truncate">
                                                                    "{event.metadata.linkLabel || event.description}"...{" "}
                                                                    <a
                                                                        href={event.metadata.linkUrl}
                                                                        className="text-primary hover:underline"
                                                                    >
                                                                        View Email
                                                                    </a>
                                                                </p>
                                                                {(event.metadata.emailOpened || event.metadata.emailClicked) && (
                                                                    <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                                                                        {event.metadata.emailOpened && (
                                                                            <span>OPENED {event.metadata.emailOpened}X</span>
                                                                        )}
                                                                        {event.metadata.emailClicked && (
                                                                            <span className="text-primary">CLICKED LINK</span>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* Call recording */}
                                                        {event.type === "call" && event.metadata?.audioUrl && (
                                                            <div className="mt-2 flex items-center gap-3 p-3 bg-muted/50 rounded-lg border border-border">
                                                                <button className="w-10 h-10 rounded-full bg-primary flex items-center justify-center hover:bg-primary/90 transition-colors">
                                                                    <Play className="w-4 h-4 text-primary-foreground ml-0.5" />
                                                                </button>
                                                                <div className="flex-1 h-6 bg-muted rounded-full overflow-hidden">
                                                                    <div className="h-full flex items-center gap-0.5 px-2">
                                                                        {Array.from({ length: 30 }).map((_, i) => (
                                                                            <div
                                                                                key={i}
                                                                                className="w-1 bg-primary/40 rounded-full"
                                                                                style={{ height: `${Math.random() * 100}%` }}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                                <span className="text-sm text-muted-foreground">
                                                                    {event.metadata.duration || "0:00"}
                                                                </span>
                                                            </div>
                                                        )}

                                                        {/* Payment amount */}
                                                        {event.type === "payment" && event.metadata?.amount && (
                                                            <p className="text-lg font-semibold text-emerald-600 mt-1">
                                                                ${event.metadata.amount.toLocaleString()}{" "}
                                                                <span className="text-sm font-normal text-muted-foreground">
                                                                    via ACH ****4492
                                                                </span>
                                                            </p>
                                                        )}

                                                        {/* User attribution */}
                                                        {event.user && (
                                                            <div className="flex items-center gap-2 mt-2">
                                                                <Avatar
                                                                    src={event.user.avatar}
                                                                    alt={event.user.name}
                                                                    size="xs"
                                                                />
                                                                <span className="text-sm text-muted-foreground">
                                                                    Logged by {event.user.name}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                                                        {formatTimestamp(event.timestamp)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Quick Note Input */}
                <div className="mt-4 pt-4 border-t border-border">
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            placeholder="Log a quick note..."
                            className="flex-1 bg-muted/50 border-0 rounded-lg px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                        <button className="p-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        </button>
                    </div>
                </div>
            </Card>
        );
    }
);
AuditTrail.displayName = "AuditTrail";

export { AuditTrail };
