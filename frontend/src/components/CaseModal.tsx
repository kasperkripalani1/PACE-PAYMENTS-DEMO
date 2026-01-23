import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";
import { api } from "@/api/client";

interface CaseModalProps {
    isOpen: boolean;
    onClose: () => void;
    caseData?: {
        id: string;
        aktenzeichen: string;
        schuldnerName: string;
        schuldnerEmail: string;
        schuldnerTelefon: string;
        schuldnerAdresse: string;
        glaeubiger: string;
        forderung: number;
        status: string;
    } | null;
}

export function CaseModal({ isOpen, onClose, caseData }: CaseModalProps) {
    const isEdit = !!caseData;
    const queryClient = useQueryClient();

    const [formData, setFormData] = useState({
        aktenzeichen: caseData?.aktenzeichen || "",
        schuldnerName: caseData?.schuldnerName || "",
        schuldnerEmail: caseData?.schuldnerEmail || "",
        schuldnerTelefon: caseData?.schuldnerTelefon || "",
        schuldnerAdresse: caseData?.schuldnerAdresse || "",
        glaeubiger: caseData?.glaeubiger || "",
        forderung: caseData?.forderung?.toString() || "",
        status: caseData?.status || "offen",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Handle Escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener("keydown", handleEscape);
        }

        return () => {
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            if (isEdit && caseData?.id) {
                // Update existing case
                await api.updateDebt(caseData.id, {
                    creditor_reference: formData.aktenzeichen,
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    status: formData.status as any,
                    current_amount: parseFloat(formData.forderung) || 0,
                });
            } else {
                // Create new case - Note: This needs proper debtor creation
                console.log("Create case:", formData);
                // Placeholder: In real implementation, create debtor first, then debt
            }

            // Invalidate queries to refetch data
            queryClient.invalidateQueries({ queryKey: ['debts'] });
            queryClient.invalidateQueries({ queryKey: ['debtors'] });

            onClose();
        } catch (err) {
            console.error("Failed to save case:", err);
            setError(err instanceof Error ? err.message : "Fehler beim Speichern des Falls");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-modal-title"
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative bg-card border border-border rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <h2 id="case-modal-title" className="text-xl font-semibold text-foreground">
                        {isEdit ? "Fall bearbeiten" : "Neuer Fall"}
                    </h2>
                    <Button variant="ghost" size="sm" onClick={onClose} aria-label="Schließen">
                        <X className="w-4 h-4" />
                    </Button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Case Info */}
                    <div>
                        <h3 className="text-sm font-medium text-muted-foreground mb-3">Falldaten</h3>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <label htmlFor="case-aktenzeichen" className="text-sm font-medium text-foreground mb-1 block">Aktenzeichen</label>
                                <Input
                                    id="case-aktenzeichen"
                                    value={formData.aktenzeichen}
                                    onChange={(e) => setFormData({ ...formData, aktenzeichen: e.target.value })}
                                    placeholder="INK-2024-XXX"
                                />
                            </div>
                            <div>
                                <label htmlFor="case-status" className="text-sm font-medium text-foreground mb-1 block">Status</label>
                                <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                                    <SelectTrigger id="case-status">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="offen">Offen</SelectItem>
                                        <SelectItem value="in_bearbeitung">In Bearbeitung</SelectItem>
                                        <SelectItem value="mahnung">Mahnung</SelectItem>
                                        <SelectItem value="inkasso">Inkasso</SelectItem>
                                        <SelectItem value="gerichtlich">Gerichtlich</SelectItem>
                                        <SelectItem value="abgeschlossen">Abgeschlossen</SelectItem>
                                        <SelectItem value="abgeschrieben">Abgeschrieben</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label htmlFor="case-glaeubiger" className="text-sm font-medium text-foreground mb-1 block">Gläubiger</label>
                                <Input
                                    id="case-glaeubiger"
                                    value={formData.glaeubiger}
                                    onChange={(e) => setFormData({ ...formData, glaeubiger: e.target.value })}
                                    placeholder="Firmenname"
                                />
                            </div>
                            <div>
                                <label htmlFor="case-forderung" className="text-sm font-medium text-foreground mb-1 block">Forderung (€)</label>
                                <Input
                                    id="case-forderung"
                                    type="number"
                                    step="0.01"
                                    value={formData.forderung}
                                    onChange={(e) => setFormData({ ...formData, forderung: e.target.value })}
                                    placeholder="0.00"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Debtor Info */}
                    <div>
                        <h3 className="text-sm font-medium text-muted-foreground mb-3">Schuldnerdaten</h3>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="md:col-span-2">
                                <label htmlFor="case-schuldnerName" className="text-sm font-medium text-foreground mb-1 block">Name</label>
                                <Input
                                    id="case-schuldnerName"
                                    value={formData.schuldnerName}
                                    onChange={(e) => setFormData({ ...formData, schuldnerName: e.target.value })}
                                    placeholder="Vor- und Nachname"
                                />
                            </div>
                            <div>
                                <label htmlFor="case-schuldnerEmail" className="text-sm font-medium text-foreground mb-1 block">E-Mail</label>
                                <Input
                                    id="case-schuldnerEmail"
                                    type="email"
                                    value={formData.schuldnerEmail}
                                    onChange={(e) => setFormData({ ...formData, schuldnerEmail: e.target.value })}
                                    placeholder="email@beispiel.de"
                                />
                            </div>
                            <div>
                                <label htmlFor="case-schuldnerTelefon" className="text-sm font-medium text-foreground mb-1 block">Telefon</label>
                                <Input
                                    id="case-schuldnerTelefon"
                                    value={formData.schuldnerTelefon}
                                    onChange={(e) => setFormData({ ...formData, schuldnerTelefon: e.target.value })}
                                    placeholder="+49 ..."
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label htmlFor="case-schuldnerAdresse" className="text-sm font-medium text-foreground mb-1 block">Adresse</label>
                                <Input
                                    id="case-schuldnerAdresse"
                                    value={formData.schuldnerAdresse}
                                    onChange={(e) => setFormData({ ...formData, schuldnerAdresse: e.target.value })}
                                    placeholder="Straße, PLZ Ort"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-border">
                        <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
                            Abbrechen
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Speichern..." : isEdit ? "Speichern" : "Fall erstellen"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
