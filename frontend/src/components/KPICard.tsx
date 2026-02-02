import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface KPICardProps extends React.HTMLAttributes<HTMLDivElement> {
    title: string;
    value: string | number;
    subtitle?: string;
    icon?: LucideIcon;
    trend?: {
        value: number;
        label?: string;
        direction?: "up" | "down" | "neutral";
    };
    variant?: "default" | "success" | "warning" | "destructive";
}

const variantStyles = {
    default: {
        iconBg: "bg-primary/10",
        iconColor: "text-primary",
        trendUp: "text-emerald-600",
        trendDown: "text-red-600",
    },
    success: {
        iconBg: "bg-emerald-100 dark:bg-emerald-900/30",
        iconColor: "text-emerald-600 dark:text-emerald-400",
        trendUp: "text-emerald-600",
        trendDown: "text-red-600",
    },
    warning: {
        iconBg: "bg-amber-100 dark:bg-amber-900/30",
        iconColor: "text-amber-600 dark:text-amber-400",
        trendUp: "text-emerald-600",
        trendDown: "text-red-600",
    },
    destructive: {
        iconBg: "bg-red-100 dark:bg-red-900/30",
        iconColor: "text-red-600 dark:text-red-400",
        trendUp: "text-emerald-600",
        trendDown: "text-red-600",
    },
};

const KPICard = React.forwardRef<HTMLDivElement, KPICardProps>(
    (
        {
            className,
            title,
            value,
            subtitle,
            icon: Icon,
            trend,
            variant = "default",
            ...props
        },
        ref
    ) => {
        const styles = variantStyles[variant];
        const trendDirection =
            trend?.direction || (trend?.value && trend.value > 0 ? "up" : trend?.value && trend.value < 0 ? "down" : "neutral");

        const TrendIcon =
            trendDirection === "up"
                ? TrendingUp
                : trendDirection === "down"
                    ? TrendingDown
                    : Minus;

        return (
            <Card
                ref={ref}
                className={cn(
                    "p-6 shadow-card hover:shadow-md transition-shadow",
                    className
                )}
                {...props}
            >
                <div className="flex items-start justify-between">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground">{title}</p>
                        <div className="flex items-baseline gap-2">
                            <h3 className="text-3xl font-bold tracking-tight text-foreground">
                                {value}
                            </h3>
                            {trend && (
                                <span
                                    className={cn(
                                        "flex items-center gap-0.5 text-sm font-medium",
                                        trendDirection === "up" && styles.trendUp,
                                        trendDirection === "down" && styles.trendDown,
                                        trendDirection === "neutral" && "text-muted-foreground"
                                    )}
                                >
                                    <TrendIcon className="w-3.5 h-3.5" aria-hidden="true" />
                                    {trend.value > 0 && "+"}
                                    {trend.value}%
                                </span>
                            )}
                        </div>
                        {(subtitle || trend?.label) && (
                            <p className="text-sm text-muted-foreground">
                                {trend?.label || subtitle}
                            </p>
                        )}
                    </div>
                    {Icon && (
                        <div className={cn("p-3 rounded-xl", styles.iconBg)}>
                            <Icon className={cn("w-6 h-6", styles.iconColor)} aria-hidden="true" />
                        </div>
                    )}
                </div>
            </Card>
        );
    }
);
KPICard.displayName = "KPICard";

export { KPICard };
