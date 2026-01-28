import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, User, Mail, Phone, Building2, Euro, FileText, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { api } from "@/api/client";
import { logger } from "@/lib/logger";

export function NewCase() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        creditor: "",
        amount: "",
        invoiceRef: "",
        notes: "",
    });

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const showToast = (type: 'success' | 'error', message: string) => {
        setToast({ type, message });
        setTimeout(() => setToast(null), 4000);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Step 1: Create the debtor
            const debtor = await api.createDebtor({
                first_name: formData.firstName,
                last_name: formData.lastName,
                email: formData.email || undefined,
                phone: formData.phone || undefined,
                country: "DE",
                preferred_contact: formData.email ? "email" : "phone",
                notes: formData.notes || undefined,
            });

            // Step 2: Create the debt linked to the debtor
            await api.createDebt({
                debtor_id: debtor.id,
                creditor_reference: formData.creditor || formData.invoiceRef || "Unknown",
                original_amount: parseFloat(formData.amount) || 0,
                currency: "EUR",
                debt_date: new Date().toISOString().split("T")[0],
                description: formData.invoiceRef ? `Invoice: ${formData.invoiceRef}` : undefined,
            });

            showToast('success', `Case for ${formData.firstName} ${formData.lastName} created successfully!`);

            // Navigate after showing success message
            setTimeout(() => navigate("/cases"), 1500);
        } catch (error) {
            logger.error("Failed to create case", error);
            showToast('error', error instanceof Error ? error.message : "Failed to create case. Please try again.");
            setIsSubmitting(false);
        }
    };

    const isFormValid =
        formData.firstName &&
        formData.lastName &&
        formData.email &&
        formData.creditor &&
        formData.amount;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Toast Notification */}
            {toast && (
                <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg transition-all ${toast.type === 'success'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                    : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200'
                    }`} role="alert">
                    {toast.type === 'success' ? (
                        <CheckCircle className="w-5 h-5" aria-hidden="true" />
                    ) : (
                        <XCircle className="w-5 h-5" aria-hidden="true" />
                    )}
                    <span className="font-medium">{toast.message}</span>
                </div>
            )}

            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Go back">
                    <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Create New Case</h1>
                    <p className="text-muted-foreground">
                        Enter the debtor and claim details
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                {/* Debtor Information */}
                <Card className="p-6 mb-6">
                    <div className="flex items-center gap-2 mb-6">
                        <User className="w-5 h-5 text-primary" aria-hidden="true" />
                        <h2 className="text-lg font-semibold">Debtor Information</h2>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="firstName">First Name *</Label>
                            <Input
                                id="firstName"
                                placeholder="John"
                                value={formData.firstName}
                                onChange={(e) => handleChange("firstName", e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name *</Label>
                            <Input
                                id="lastName"
                                placeholder="Doe"
                                value={formData.lastName}
                                onChange={(e) => handleChange("lastName", e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address *</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="john.doe@email.com"
                                    className="pl-10"
                                    value={formData.email}
                                    onChange={(e) => handleChange("email", e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                <Input
                                    id="phone"
                                    type="tel"
                                    placeholder="+1 555 123 4567"
                                    className="pl-10"
                                    value={formData.phone}
                                    onChange={(e) => handleChange("phone", e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Debt Information */}
                <Card className="p-6 mb-6">
                    <div className="flex items-center gap-2 mb-6">
                        <Euro className="w-5 h-5 text-primary" aria-hidden="true" />
                        <h2 className="text-lg font-semibold">Claim Details</h2>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="creditor">Creditor *</Label>
                            <Select
                                value={formData.creditor}
                                onValueChange={(value) => handleChange("creditor", value)}
                            >
                                <SelectTrigger aria-label="Select creditor">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                        <SelectValue placeholder="Select creditor" />
                                    </div>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="acme-corp">Acme Corporation</SelectItem>
                                    <SelectItem value="global-services">Global Services Inc.</SelectItem>
                                    <SelectItem value="tech-solutions">Tech Solutions Ltd.</SelectItem>
                                    <SelectItem value="finance-group">Finance Group LLC</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="amount">Claim Amount (€) *</Label>
                            <div className="relative">
                                <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                <Input
                                    id="amount"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="0.00"
                                    className="pl-10"
                                    value={formData.amount}
                                    onChange={(e) => handleChange("amount", e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2 col-span-2">
                            <Label htmlFor="invoiceRef">Invoice Reference</Label>
                            <div className="relative">
                                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                                <Input
                                    id="invoiceRef"
                                    placeholder="INV-2024-001"
                                    className="pl-10"
                                    value={formData.invoiceRef}
                                    onChange={(e) => handleChange("invoiceRef", e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Notes */}
                <Card className="p-6 mb-6">
                    <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <textarea
                            id="notes"
                            placeholder="Additional information about this case..."
                            className="w-full h-24 px-3 py-2 text-sm rounded-md border border-input bg-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
                            value={formData.notes}
                            onChange={(e) => handleChange("notes", e.target.value)}
                        />
                    </div>
                </Card>

                {/* Actions */}
                <div className="flex justify-end gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => navigate(-1)}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={!isFormValid || isSubmitting}
                        className="min-w-32"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                                Creating...
                            </>
                        ) : (
                            "Create Case"
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}
