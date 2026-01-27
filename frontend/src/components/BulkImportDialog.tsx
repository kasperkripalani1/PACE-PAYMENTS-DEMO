import { useState, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, X, AlertTriangle, CheckCircle } from "lucide-react";

interface BulkImportDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

interface PreviewRow {
    schuldnerName: string;
    aktenzeichen: string;
    glaeubiger: string;
    forderung: number;
    status: "valid" | "duplicate" | "error";
    fehler?: string;
}

export function BulkImportDialog({ isOpen, onClose }: BulkImportDialogProps) {
    const queryClient = useQueryClient();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<PreviewRow[]>([]);
    const [importing, setImporting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            // Demo preview data
            setPreview([
                { schuldnerName: "Max Müller", aktenzeichen: "INK-2024-100", glaeubiger: "Sparkasse", forderung: 1200, status: "valid" },
                { schuldnerName: "Anna Schmidt", aktenzeichen: "INK-2024-101", glaeubiger: "Vodafone", forderung: 450, status: "valid" },
                { schuldnerName: "Maximilian Berger", aktenzeichen: "INK-2024-001", glaeubiger: "Sparkasse", forderung: 1102, status: "duplicate", fehler: "Aktenzeichen bereits vorhanden" },
                { schuldnerName: "Jonas Weber", aktenzeichen: "INK-2024-102", glaeubiger: "1&1", forderung: 320, status: "valid" },
                { schuldnerName: "", aktenzeichen: "INK-2024-103", glaeubiger: "Telekom", forderung: 890, status: "error", fehler: "Schuldnername fehlt" },
            ]);
        }
    };

    const handleImport = async () => {
        setImporting(true);
        setError(null);

        try {
            // Filter valid rows only
            const validRows = preview.filter(r => r.status === "valid");

            // In a real implementation, you would:
            // 1. Parse CSV to extract debtor and debt data
            // 2. Create debtors via API
            // 3. Create debts for each debtor
            // For now, we'll log the data
            console.log("Importing", validRows.length, "cases");

            // Placeholder: Call bulk import API
            // await api.bulkCreateDebts(validRows);

            // Invalidate queries to refetch data
            queryClient.invalidateQueries({ queryKey: ['debts'] });
            queryClient.invalidateQueries({ queryKey: ['debtors'] });

            // Success - close dialog
            onClose();
        } catch (err) {
            console.error("Bulk import failed:", err);
            setError(err instanceof Error ? err.message : "Fehler beim Importieren");
        } finally {
            setImporting(false);
        }
    };

    const validCount = preview.filter(r => r.status === "valid").length;
    const duplicateCount = preview.filter(r => r.status === "duplicate").length;
    const errorCount = preview.filter(r => r.status === "error").length;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />

            <div className="relative bg-card border border-border rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <h2 className="text-xl font-semibold text-foreground">CSV-Import</h2>
                    <Button variant="ghost" size="sm" onClick={onClose}>
                        <X className="w-4 h-4" />
                    </Button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Upload Zone */}
                    {!file ? (
                        <div
                            className="border-2 border-dashed border-border rounded-lg p-12 text-center cursor-pointer hover:border-primary/50 transition-colors"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-lg font-medium text-foreground mb-2">CSV-Datei hier ablegen</p>
                            <p className="text-sm text-muted-foreground mb-4">oder klicken zum Auswählen</p>
                            <Button variant="secondary">Datei auswählen</Button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".csv"
                                className="hidden"
                                onChange={handleFileSelect}
                            />
                        </div>
                    ) : (
                        <>
                            {/* File Info */}
                            <Card className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <FileText className="w-8 h-8 text-primary" />
                                    <div>
                                        <p className="font-medium text-foreground">{file.name}</p>
                                        <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                                    </div>
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => { setFile(null); setPreview([]); }}>
                                    <X className="w-4 h-4" />
                                </Button>
                            </Card>

                            {/* Stats */}
                            <div className="grid grid-cols-3 gap-4">
                                <Card className="p-4 bg-success/10 border-success/20">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle className="w-5 h-5 text-success" />
                                        <span className="font-medium text-success">{validCount} gültig</span>
                                    </div>
                                </Card>
                                <Card className="p-4 bg-warning/10 border-warning/20">
                                    <div className="flex items-center gap-2">
                                        <AlertTriangle className="w-5 h-5 text-warning" />
                                        <span className="font-medium text-warning">{duplicateCount} Duplikate</span>
                                    </div>
                                </Card>
                                <Card className="p-4 bg-destructive/10 border-destructive/20">
                                    <div className="flex items-center gap-2">
                                        <X className="w-5 h-5 text-destructive" />
                                        <span className="font-medium text-destructive">{errorCount} Fehler</span>
                                    </div>
                                </Card>
                            </div>

                            {/* Preview Table */}
                            <div className="border border-border rounded-lg overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50">
                                        <tr>
                                            <th className="text-left p-3 font-medium">Status</th>
                                            <th className="text-left p-3 font-medium">Schuldner</th>
                                            <th className="text-left p-3 font-medium">Aktenzeichen</th>
                                            <th className="text-left p-3 font-medium">Gläubiger</th>
                                            <th className="text-right p-3 font-medium">Forderung</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {preview.map((row, i) => (
                                            <tr key={i} className={`border-t border-border ${row.status === 'error' ? 'bg-destructive/5' : ''}`}>
                                                <td className="p-3">
                                                    <Badge className={
                                                        row.status === 'valid' ? 'bg-success/10 text-success' :
                                                            row.status === 'duplicate' ? 'bg-warning/10 text-warning' :
                                                                'bg-destructive/10 text-destructive'
                                                    }>
                                                        {row.status === 'valid' ? '✓' : row.status === 'duplicate' ? '⚠' : '✕'}
                                                    </Badge>
                                                </td>
                                                <td className="p-3">
                                                    <div>
                                                        <span className="text-foreground">{row.schuldnerName || '-'}</span>
                                                        {row.fehler && <p className="text-xs text-destructive">{row.fehler}</p>}
                                                    </div>
                                                </td>
                                                <td className="p-3 font-mono text-muted-foreground">{row.aktenzeichen}</td>
                                                <td className="p-3 text-muted-foreground">{row.glaeubiger}</td>
                                                <td className="p-3 text-right font-medium">€{row.forderung.toLocaleString('de-DE')}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {error && (
                        <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4" />
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-border">
                        <Button variant="secondary" onClick={onClose}>
                            Abbrechen
                        </Button>
                        <Button
                            onClick={handleImport}
                            disabled={!file || validCount === 0 || importing}
                        >
                            {importing ? "Importiere..." : `${validCount} Fälle importieren`}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
