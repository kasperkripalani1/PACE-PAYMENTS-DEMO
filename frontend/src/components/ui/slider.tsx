import * as React from "react";
import { cn } from "@/lib/utils";

export interface SliderProps
    extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
    value?: number;
    min?: number;
    max?: number;
    step?: number;
    onChange?: (value: number) => void;
    showValue?: boolean;
    formatValue?: (value: number) => string;
    label?: string;
}

const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
    (
        {
            className,
            value = 0,
            min = 0,
            max = 100,
            step = 1,
            onChange,
            showValue = false,
            formatValue,
            label,
            disabled,
            ...props
        },
        ref
    ) => {
        const percentage = ((value - min) / (max - min)) * 100;

        const displayValue = formatValue ? formatValue(value) : value;

        return (
            <div className={cn("w-full", className)}>
                {(label || showValue) && (
                    <div className="flex justify-between mb-2">
                        {label && (
                            <span className="text-sm font-medium text-foreground">
                                {label}
                            </span>
                        )}
                        {showValue && (
                            <span className="text-sm font-semibold text-primary">
                                {displayValue}
                            </span>
                        )}
                    </div>
                )}
                <div className="relative">
                    <input
                        ref={ref}
                        type="range"
                        min={min}
                        max={max}
                        step={step}
                        value={value}
                        disabled={disabled}
                        onChange={(e) => onChange?.(Number(e.target.value))}
                        className={cn(
                            "w-full h-2 appearance-none cursor-pointer rounded-full bg-muted",
                            "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                            "[&::-webkit-slider-thumb]:appearance-none",
                            "[&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4",
                            "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary",
                            "[&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer",
                            "[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110",
                            "[&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4",
                            "[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary",
                            "[&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer",
                            disabled && "opacity-50 cursor-not-allowed"
                        )}
                        style={{
                            background: `linear-gradient(to right, hsl(var(--primary)) 0%, hsl(var(--primary)) ${percentage}%, hsl(var(--muted)) ${percentage}%, hsl(var(--muted)) 100%)`,
                        }}
                        {...props}
                    />
                </div>
                {min !== undefined && max !== undefined && (
                    <div className="flex justify-between mt-1">
                        <span className="text-xs text-muted-foreground">{min}</span>
                        <span className="text-xs text-muted-foreground">{max}</span>
                    </div>
                )}
            </div>
        );
    }
);
Slider.displayName = "Slider";

export { Slider };
