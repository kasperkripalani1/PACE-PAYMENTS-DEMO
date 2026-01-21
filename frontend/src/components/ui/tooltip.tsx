import * as React from "react";
import { cn } from "@/lib/utils";

interface TooltipContextValue {
    open: boolean;
    setOpen: (open: boolean) => void;
}

const TooltipContext = React.createContext<TooltipContextValue | undefined>(
    undefined
);

export interface TooltipProps {
    children: React.ReactNode;
    delayDuration?: number;
}

const Tooltip = ({ children, delayDuration = 200 }: TooltipProps) => {
    const [open, setOpen] = React.useState(false);
    const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleOpen = React.useCallback(() => {
        timeoutRef.current = setTimeout(() => setOpen(true), delayDuration);
    }, [delayDuration]);

    const handleClose = React.useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        setOpen(false);
    }, []);

    React.useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    return (
        <TooltipContext.Provider value={{ open, setOpen }}>
            <div
                className="relative inline-block"
                onMouseEnter={handleOpen}
                onMouseLeave={handleClose}
                onFocus={handleOpen}
                onBlur={handleClose}
            >
                {children}
            </div>
        </TooltipContext.Provider>
    );
};

export interface TooltipTriggerProps {
    children: React.ReactNode;
    asChild?: boolean;
}

const TooltipTrigger = ({ children }: TooltipTriggerProps) => {
    return <>{children}</>;
};

export interface TooltipContentProps
    extends React.HTMLAttributes<HTMLDivElement> {
    side?: "top" | "right" | "bottom" | "left";
    sideOffset?: number;
}

const TooltipContent = React.forwardRef<HTMLDivElement, TooltipContentProps>(
    ({ className, children, side = "top", sideOffset = 4, ...props }, ref) => {
        const context = React.useContext(TooltipContext);

        if (!context?.open) return null;

        const positionClasses = {
            top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
            right: "left-full top-1/2 -translate-y-1/2 ml-2",
            bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
            left: "right-full top-1/2 -translate-y-1/2 mr-2",
        };

        return (
            <div
                ref={ref}
                role="tooltip"
                className={cn(
                    "absolute z-50 px-3 py-1.5 text-sm text-popover-foreground bg-popover rounded-md shadow-md",
                    "animate-in fade-in-0 zoom-in-95",
                    "border border-border",
                    positionClasses[side],
                    className
                )}
                style={{ marginTop: side === "bottom" ? sideOffset : undefined }}
                {...props}
            >
                {children}
            </div>
        );
    }
);
TooltipContent.displayName = "TooltipContent";

const TooltipProvider = ({ children }: { children: React.ReactNode }) => {
    return <>{children}</>;
};

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
