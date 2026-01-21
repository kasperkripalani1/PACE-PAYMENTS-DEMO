import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Plus, X } from "lucide-react";

export interface PlanCalculatorProps extends React.HTMLAttributes<HTMLDivElement> {
    totalDue: number;
    onInsertOffer?: (plan: { downPayment: number; termMonths: number; monthlyPayment: number }) => void;
}

const PlanCalculator = React.forwardRef<HTMLDivElement, PlanCalculatorProps>(
    ({ className, totalDue, onInsertOffer, ...props }, ref) => {
        const [downPayment, setDownPayment] = React.useState(0);
        const [termMonths, setTermMonths] = React.useState(12);

        const remainingBalance = totalDue - downPayment;
        const monthlyPayment = termMonths > 0 ? remainingBalance / termMonths : 0;
        const totalRepayment = downPayment + monthlyPayment * termMonths;

        const handleInsertOffer = () => {
            onInsertOffer?.({
                downPayment,
                termMonths,
                monthlyPayment,
            });
        };

        return (
            <Card ref={ref} className={cn("p-5", className)} {...props}>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        💳 Plan Calculator
                    </h3>
                    <div className="flex gap-1">
                        <button className="p-1.5 hover:bg-muted rounded-lg transition-colors">
                            <X className="w-4 h-4 text-muted-foreground" />
                        </button>
                    </div>
                </div>

                {/* Down Payment */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-sm text-muted-foreground">Down Payment</label>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setDownPayment(Math.max(0, downPayment - 50))}
                                className="w-6 h-6 rounded bg-muted flex items-center justify-center text-muted-foreground hover:bg-muted/80"
                            >
                                -
                            </button>
                            <div className="flex items-center bg-muted rounded px-2 py-1">
                                <span className="text-sm text-muted-foreground">$</span>
                                <input
                                    type="number"
                                    value={downPayment.toFixed(2)}
                                    onChange={(e) => setDownPayment(Math.max(0, Math.min(totalDue, parseFloat(e.target.value) || 0)))}
                                    className="w-16 bg-transparent text-sm font-medium text-foreground text-right focus:outline-none"
                                />
                            </div>
                            <button
                                onClick={() => setDownPayment(Math.min(totalDue, downPayment + 50))}
                                className="w-6 h-6 rounded bg-primary flex items-center justify-center text-primary-foreground hover:bg-primary/90"
                            >
                                <Plus className="w-3 h-3" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Term Length Slider */}
                <div className="mb-6">
                    <Slider
                        label="Term Length"
                        value={termMonths}
                        min={1}
                        max={24}
                        step={1}
                        onChange={setTermMonths}
                        showValue
                        formatValue={(v) => `${v} Months`}
                    />
                    <div className="flex justify-between mt-1">
                        <span className="text-xs text-muted-foreground">1mo</span>
                        <span className="text-xs text-muted-foreground">12mo</span>
                        <span className="text-xs text-muted-foreground">24mo</span>
                    </div>
                </div>

                {/* Monthly Installment Result */}
                <div className="text-center p-4 bg-muted/50 rounded-lg mb-4">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                        Monthly Installment
                    </p>
                    <p className="text-3xl font-bold text-foreground">
                        ${monthlyPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                        Total repayment: ${totalRepayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                </div>

                {/* Insert Offer Button */}
                <Button
                    onClick={handleInsertOffer}
                    className="w-full gap-2"
                    variant="default"
                >
                    <Plus className="w-4 h-4" />
                    Insert Offer into Draft
                </Button>
            </Card>
        );
    }
);
PlanCalculator.displayName = "PlanCalculator";

export { PlanCalculator };
