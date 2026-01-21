import * as React from "react";
import { cn } from "@/lib/utils";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
    value?: number;
    max?: number;
    showLabel?: boolean;
    size?: "sm" | "md" | "lg";
    variant?: "default" | "success" | "warning" | "destructive";
}

const sizeClasses = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-4",
};

const variantClasses = {
    default: "bg-primary",
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    destructive: "bg-red-500",
};

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
    (
        {
            className,
            value = 0,
            max = 100,
            showLabel = false,
            size = "md",
            variant = "default",
            ...props
        },
        ref
    ) => {
        const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

        return (
            <div ref={ref} className={cn("w-full", className)} {...props}>
                {showLabel && (
                    <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-foreground">
                            Progress
                        </span>
                        <span className="text-sm font-medium text-muted-foreground">
                            {Math.round(percentage)}%
                        </span>
                    </div>
                )}
                <div
                    className={cn(
                        "w-full overflow-hidden rounded-full bg-muted",
                        sizeClasses[size]
                    )}
                >
                    <div
                        className={cn(
                            "h-full transition-all duration-300 ease-out rounded-full",
                            variantClasses[variant]
                        )}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            </div>
        );
    }
);
Progress.displayName = "Progress";

export { Progress };
