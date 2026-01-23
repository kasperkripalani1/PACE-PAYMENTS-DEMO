import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    ArrowLeft, Edit, Building2, Euro, FileText, TrendingUp,
    Clock, Upload, Settings, Mail, Palette, BarChart3
} from "lucide-react";

const clientData = {
    id: "1",
    name: "Sparkasse München",
    displayName: "Sparkasse München",
    kontaktperson: "Dr. Hans Weber",
    email: "inkasso@sparkasse-muenchen.de",
    telefon: "+49 89 2167-0",
    adresse: "Sparkassenstraße 2, 80331 München",
    status: "active",
    portalAktiv: true,
    branding: {
        primaryColor: "#E30613",
        logoUrl: null,
        emailFooter: "Mit freundlichen Grüßen\nIhr Sparkassen-Inkasso-Team",
    },
    gebuehren: {
        typ: "percentage",
        rate: 15,
        minGebuehr: 25,
        maxGebuehr: 500,
        erfolgsprovision: 5,
    },
    sla: {
        erstKontakt: 24,
        statusUpdate: 48,
        eskalation: 72,
        zielquote: 85,
        berichtsfrequenz: "Wöchentlich",
    },
    stats: {
        aktiveFaelle: 127,
        offeneForderungen: 245000,
        einnahmenMonat: 18500,
        einnahmenGesamt: 156000,
        beitreibungsquote: 78,
        slaCompliance: 98,
    },
    letzteSubmissions: [
        { id: "1", datei: "forderungen_dez_2024.csv", datum: "28.12.2024", anzahl: 45, betrag: 67500, status: "completed" },
        { id: "2", datei: "forderungen_nov_2024.csv", datum: "01.12.2024", anzahl: 38, betrag: 52300, status: "completed" },
        { id: "3", datei: "forderungen_okt_2024.csv", datum: "02.11.2024", anzahl: 52, betrag: 81200, status: "completed" },
    ],
    letzteReports: [
        { id: "1", typ: "Wochenbericht", zeitraum: "23.-29.12.2024", erstellt: "30.12.2024", status: "sent" },
        { id: "2", typ: "Wochenbericht", zeitraum: "16.-22.12.2024", erstellt: "23.12.2024", status: "sent" },
        { id: "3", typ: "Monatsbericht", zeitraum: "November 2024", erstellt: "01.12.2024", status: "sent" },
    ],
};

export function ClientDetail() {
    useParams();
    const [activeTab, setActiveTab] = useState("uebersicht");
    const [toast, setToast] = useState<{ message: string } | null>(null);

    const showToast = (message: string) => {
        setToast({ message });
        setTimeout(() => setToast(null), 3000);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/clients">
                        <Button variant="ghost" size="sm">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Zurück
                        </Button>
                    </Link>
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                                <Building2 className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">{clientData.name}</h1>
                                <p className="text-muted-foreground">{clientData.kontaktperson} • {clientData.email}</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => showToast('Forderungsimport: Öffnen Sie die CSV-Import-Funktion unter Schuldner → CSV Import')}>
                        <Upload className="w-4 h-4 mr-2" />
                        Forderungen importieren
                    </Button>
                    <Button variant="secondary" onClick={() => showToast('Mandanten-Bearbeitung: Diese Funktion ist in Entwicklung')}>
                        <Edit className="w-4 h-4 mr-2" />
                        Bearbeiten
                    </Button>
                </div>

                {/* Toast */}
                {toast && (
                    <div className="fixed top-4 right-4 z-50 bg-primary text-primary-foreground px-4 py-3 rounded-lg shadow-lg">
                        {toast.message}
                    </div>
                )}
            </div>

            {/* Quick Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="p-4 bg-gradient-card">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Aktive Fälle</p>
                            <p className="text-xl font-bold">{clientData.stats.aktiveFaelle}</p>
                        </div>
                    </div>
                </Card>
                <Card className="p-4 bg-gradient-card">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-warning/10">
                            <Euro className="w-5 h-5 text-warning" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Offene Forderungen</p>
                            <p className="text-xl font-bold">€{clientData.stats.offeneForderungen.toLocaleString('de-DE')}</p>
                        </div>
                    </div>
                </Card>
                <Card className="p-4 bg-gradient-card">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-success/10">
                            <TrendingUp className="w-5 h-5 text-success" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Beitreibungsquote</p>
                            <p className="text-xl font-bold">{clientData.stats.beitreibungsquote}%</p>
                        </div>
                    </div>
                </Card>
                <Card className="p-4 bg-gradient-card">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Clock className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">SLA-Einhaltung</p>
                            <p className="text-xl font-bold">{clientData.stats.slaCompliance}%</p>
                        </div>
                    </div>
                </Card>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="uebersicht">
                        <BarChart3 className="w-4 h-4 mr-2" />
                        Übersicht
                    </TabsTrigger>
                    <TabsTrigger value="gebuehren">
                        <Euro className="w-4 h-4 mr-2" />
                        Gebühren
                    </TabsTrigger>
                    <TabsTrigger value="sla">
                        <Clock className="w-4 h-4 mr-2" />
                        SLA
                    </TabsTrigger>
                    <TabsTrigger value="branding">
                        <Palette className="w-4 h-4 mr-2" />
                        Branding
                    </TabsTrigger>
                    <TabsTrigger value="berichte">
                        <Mail className="w-4 h-4 mr-2" />
                        Berichte
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="uebersicht" className="mt-6 space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="p-6">
                            <h3 className="text-lg font-semibold mb-4">Letzte Forderungsimporte</h3>
                            <div className="space-y-3">
                                {clientData.letzteSubmissions.map((sub) => (
                                    <div key={sub.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                                        <div>
                                            <p className="font-medium">{sub.datei}</p>
                                            <p className="text-sm text-muted-foreground">{sub.datum} • {sub.anzahl} Fälle</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold">€{sub.betrag.toLocaleString('de-DE')}</p>
                                            <Badge className="bg-success/10 text-success">Abgeschlossen</Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h3 className="text-lg font-semibold mb-4">Letzte Berichte</h3>
                            <div className="space-y-3">
                                {clientData.letzteReports.map((report) => (
                                    <div key={report.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                                        <div>
                                            <p className="font-medium">{report.typ}</p>
                                            <p className="text-sm text-muted-foreground">{report.zeitraum}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-muted-foreground">{report.erstellt}</p>
                                            <Badge className="bg-success/10 text-success">Versendet</Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>

                    <Card className="p-6">
                        <h3 className="text-lg font-semibold mb-4">Einnahmenübersicht</h3>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="p-4 rounded-lg bg-muted/30">
                                <p className="text-sm text-muted-foreground">Dieser Monat</p>
                                <p className="text-2xl font-bold text-success">€{clientData.stats.einnahmenMonat.toLocaleString('de-DE')}</p>
                            </div>
                            <div className="p-4 rounded-lg bg-muted/30">
                                <p className="text-sm text-muted-foreground">Gesamt (YTD)</p>
                                <p className="text-2xl font-bold">€{clientData.stats.einnahmenGesamt.toLocaleString('de-DE')}</p>
                            </div>
                            <div className="p-4 rounded-lg bg-muted/30">
                                <p className="text-sm text-muted-foreground">Ø pro Fall</p>
                                <p className="text-2xl font-bold">€{Math.round(clientData.stats.einnahmenGesamt / clientData.stats.aktiveFaelle)}</p>
                            </div>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="gebuehren" className="mt-6">
                    <Card className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold">Gebührenstruktur</h3>
                            <Button variant="secondary" size="sm" onClick={() => showToast('Gebühren-Bearbeitung: Diese Funktion ist in Entwicklung')}>
                                <Settings className="w-4 h-4 mr-2" />
                                Bearbeiten
                            </Button>
                        </div>
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-4">
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-1">Gebührenmodell</p>
                                    <p className="text-xl font-bold">Prozentual</p>
                                </div>
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-1">Inkassogebühr</p>
                                    <p className="text-xl font-bold">{clientData.gebuehren.rate}%</p>
                                </div>
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-1">Erfolgsprovision</p>
                                    <p className="text-xl font-bold">{clientData.gebuehren.erfolgsprovision}%</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-1">Mindestgebühr</p>
                                    <p className="text-xl font-bold">€{clientData.gebuehren.minGebuehr}</p>
                                </div>
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-1">Maximalgebühr</p>
                                    <p className="text-xl font-bold">€{clientData.gebuehren.maxGebuehr}</p>
                                </div>
                            </div>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="sla" className="mt-6">
                    <Card className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold">Service Level Agreement</h3>
                            <Badge className={clientData.stats.slaCompliance >= 95 ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}>
                                {clientData.stats.slaCompliance}% Einhaltung
                            </Badge>
                        </div>
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-4">
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-1">Erstkontakt</p>
                                    <p className="text-xl font-bold">{clientData.sla.erstKontakt} Stunden</p>
                                </div>
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-1">Status-Update</p>
                                    <p className="text-xl font-bold">{clientData.sla.statusUpdate} Stunden</p>
                                </div>
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-1">Eskalation</p>
                                    <p className="text-xl font-bold">{clientData.sla.eskalation} Stunden</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-1">Ziel-Beitreibungsquote</p>
                                    <p className="text-xl font-bold">{clientData.sla.zielquote}%</p>
                                </div>
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-1">Berichtsfrequenz</p>
                                    <p className="text-xl font-bold">{clientData.sla.berichtsfrequenz}</p>
                                </div>
                            </div>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="branding" className="mt-6">
                    <Card className="p-6">
                        <h3 className="text-lg font-semibold mb-6">Mandanten-Branding</h3>
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-4">
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-2">Primärfarbe</p>
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-10 h-10 rounded-lg border border-border"
                                            style={{ backgroundColor: clientData.branding.primaryColor }}
                                        />
                                        <span className="font-mono">{clientData.branding.primaryColor}</span>
                                    </div>
                                </div>
                                <div className="p-4 rounded-lg border border-border">
                                    <p className="text-sm text-muted-foreground mb-2">Logo</p>
                                    {clientData.branding.logoUrl ? (
                                        <img src={clientData.branding.logoUrl} alt="Logo" className="h-12" />
                                    ) : (
                                        <p className="text-muted-foreground italic">Kein Logo hochgeladen</p>
                                    )}
                                </div>
                            </div>
                            <div>
                                <div className="p-4 rounded-lg border border-border h-full">
                                    <p className="text-sm text-muted-foreground mb-2">E-Mail-Fußzeile</p>
                                    <pre className="text-sm whitespace-pre-wrap font-sans">{clientData.branding.emailFooter}</pre>
                                </div>
                            </div>
                        </div>
                    </Card>
                </TabsContent>

                <TabsContent value="berichte" className="mt-6">
                    <Card className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold">Automatische Berichte</h3>
                            <Button size="sm" onClick={() => showToast('Bericht wird generiert und gesendet...')}>
                                <Mail className="w-4 h-4 mr-2" />
                                Bericht jetzt senden
                            </Button>
                        </div>
                        <div className="space-y-4">
                            {clientData.letzteReports.map((report) => (
                                <div key={report.id} className="flex items-center justify-between p-4 rounded-lg border border-border">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 rounded-lg bg-primary/10">
                                            <FileText className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-medium">{report.typ}</p>
                                            <p className="text-sm text-muted-foreground">Zeitraum: {report.zeitraum}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-muted-foreground">Erstellt: {report.erstellt}</p>
                                        <Badge className="bg-success/10 text-success">Versendet</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
