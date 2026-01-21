import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    ArrowLeft, Edit, Phone, Mail, MapPin, Plus, AlertTriangle,
    User, Calendar, FileText, Ban, Clock, Euro, MessageSquare,
    PhoneCall, MailOpen, Send
} from "lucide-react";

// Demo debtor data
const debtorData = {
    id: "1",
    vorname: "Maximilian",
    nachname: "Berger",
    geburtsdatum: "15.03.1985",
    risikoScore: 75,
    status: {
        verstorben: false,
        insolvent: false,
        gesperrt: false,
        nichtKontaktieren: false,
    },
    kontaktpraeferenzen: {
        email: true,
        telefon: true,
        sms: false,
        brief: true,
        bevorzugteZeit: "Nachmittags (14-18 Uhr)",
    },
    kontakte: [
        { id: "1", typ: "email", wert: "m.berger@email.de", label: "Privat", primaer: true, verifiziert: true },
        { id: "2", typ: "email", wert: "berger@firma.de", label: "Geschäftlich", primaer: false, verifiziert: false },
        { id: "3", typ: "telefon", wert: "+49 171 1234567", label: "Mobil", primaer: true, verifiziert: true },
        { id: "4", typ: "telefon", wert: "+49 89 9876543", label: "Festnetz", primaer: false, verifiziert: false },
    ],
    adressen: [
        { id: "1", typ: "Hauptadresse", strasse: "Hauptstraße 42", plz: "80331", ort: "München", land: "DE", aktuell: true, verifiziert: true },
        { id: "2", typ: "Frühere Adresse", strasse: "Bahnhofstr. 15", plz: "80335", ort: "München", land: "DE", aktuell: false, verifiziert: false },
    ],
    faelle: [
        { id: "1", aktenzeichen: "INK-2024-001", glaeubiger: "Sparkasse München", forderung: 1102, status: "inkasso" },
        { id: "2", aktenzeichen: "INK-2024-015", glaeubiger: "Vodafone GmbH", forderung: 340, status: "mahnung" },
    ],
    kontaktHistorie: [
        { id: "1", typ: "telefon", richtung: "ausgehend", status: "erreicht", betreff: "Zahlungserinnerung", datum: "28.12.2024 14:30", dauer: "5 Min", user: "Maria Schmidt" },
        { id: "2", typ: "email", richtung: "ausgehend", status: "zugestellt", betreff: "2. Mahnung", datum: "27.12.2024 10:15", user: "System (KI)" },
        { id: "3", typ: "telefon", richtung: "ausgehend", status: "nicht_erreicht", betreff: "Nachfass-Anruf", datum: "26.12.2024 16:00", user: "Maria Schmidt" },
        { id: "4", typ: "brief", richtung: "ausgehend", status: "versendet", betreff: "1. Mahnung", datum: "20.12.2024", user: "System" },
        { id: "5", typ: "email", richtung: "eingehend", status: "empfangen", betreff: "Re: Zahlungsaufforderung", datum: "18.12.2024 09:45", user: "-" },
    ],
};

const statusConfig: Record<string, { label: string; className: string }> = {
    inkasso: { label: "Inkasso", className: "bg-orange-500/10 text-orange-400" },
    mahnung: { label: "Mahnung", className: "bg-blue-500/10 text-blue-400" },
    gerichtlich: { label: "Gerichtlich", className: "bg-red-500/10 text-red-400" },
    abgeschlossen: { label: "Abgeschlossen", className: "bg-success/10 text-success" },
};

const kontaktStatusConfig: Record<string, { label: string; className: string }> = {
    erreicht: { label: "Erreicht", className: "bg-success/10 text-success" },
    nicht_erreicht: { label: "Nicht erreicht", className: "bg-warning/10 text-warning" },
    zugestellt: { label: "Zugestellt", className: "bg-success/10 text-success" },
    versendet: { label: "Versendet", className: "bg-primary/10 text-primary" },
    empfangen: { label: "Empfangen", className: "bg-primary/10 text-primary" },
};

export function DebtorDetail() {
    useParams();
    const [activeTab, setActiveTab] = useState("kontakte");

    const gesamtForderung = debtorData.faelle.reduce((sum, f) => sum + f.forderung, 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/debtors">
                        <Button variant="ghost" size="sm">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Zurück
                        </Button>
                    </Link>
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                                <User className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">
                                    {debtorData.vorname} {debtorData.nachname}
                                </h1>
                                <p className="text-muted-foreground">Geb. {debtorData.geburtsdatum} • {debtorData.faelle.length} aktive Fälle</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="secondary">
                        <Edit className="w-4 h-4 mr-2" />
                        Bearbeiten
                    </Button>
                    {!debtorData.status.gesperrt && (
                        <Button variant="secondary" className="text-destructive">
                            <Ban className="w-4 h-4 mr-2" />
                            Sperren
                        </Button>
                    )}
                </div>
            </div>

            {/* Status Warnings */}
            {(debtorData.status.gesperrt || debtorData.status.verstorben || debtorData.status.insolvent) && (
                <Card className="p-4 bg-destructive/10 border-destructive/20">
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-destructive" />
                        <div>
                            {debtorData.status.verstorben && <span className="text-destructive font-medium">Verstorben</span>}
                            {debtorData.status.insolvent && <span className="text-destructive font-medium">Insolvenzverfahren</span>}
                            {debtorData.status.gesperrt && <span className="text-destructive font-medium">Gesperrt - Kein Kontakt</span>}
                        </div>
                    </div>
                </Card>
            )}

            {/* Quick Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="p-4 bg-gradient-card">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Euro className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Gesamtforderung</p>
                            <p className="text-xl font-bold">€{gesamtForderung.toLocaleString('de-DE')}</p>
                        </div>
                    </div>
                </Card>
                <Card className="p-4 bg-gradient-card">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-warning/10">
                            <AlertTriangle className="w-5 h-5 text-warning" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Risiko-Score</p>
                            <p className="text-xl font-bold">{debtorData.risikoScore}/100</p>
                        </div>
                    </div>
                </Card>
                <Card className="p-4 bg-gradient-card">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Aktive Fälle</p>
                            <p className="text-xl font-bold">{debtorData.faelle.length}</p>
                        </div>
                    </div>
                </Card>
                <Card className="p-4 bg-gradient-card">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <MessageSquare className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Letzte Kontaktversuche</p>
                            <p className="text-xl font-bold">{debtorData.kontaktHistorie.length}</p>
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="kontakte">
                                <Phone className="w-4 h-4 mr-2" />
                                Kontakte
                            </TabsTrigger>
                            <TabsTrigger value="adressen">
                                <MapPin className="w-4 h-4 mr-2" />
                                Adressen
                            </TabsTrigger>
                            <TabsTrigger value="faelle">
                                <FileText className="w-4 h-4 mr-2" />
                                Fälle
                            </TabsTrigger>
                            <TabsTrigger value="historie">
                                <Clock className="w-4 h-4 mr-2" />
                                Historie
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="kontakte" className="mt-4">
                            <Card className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold">Kontaktmethoden</h3>
                                    <Button size="sm">
                                        <Plus className="w-4 h-4 mr-2" />
                                        Hinzufügen
                                    </Button>
                                </div>
                                <div className="space-y-3">
                                    {debtorData.kontakte.map((kontakt) => (
                                        <div key={kontakt.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 rounded-lg bg-muted">
                                                    {kontakt.typ === 'email' ? <Mail className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium">{kontakt.wert}</span>
                                                        {kontakt.primaer && <Badge className="bg-primary/10 text-primary text-xs">Primär</Badge>}
                                                        {kontakt.verifiziert && <Badge className="bg-success/10 text-success text-xs">✓</Badge>}
                                                    </div>
                                                    <span className="text-sm text-muted-foreground">{kontakt.label}</span>
                                                </div>
                                            </div>
                                            <Button variant="ghost" size="sm">
                                                {kontakt.typ === 'email' ? <Send className="w-4 h-4" /> : <PhoneCall className="w-4 h-4" />}
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </TabsContent>

                        <TabsContent value="adressen" className="mt-4">
                            <Card className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold">Adressen</h3>
                                    <Button size="sm">
                                        <Plus className="w-4 h-4 mr-2" />
                                        Hinzufügen
                                    </Button>
                                </div>
                                <div className="space-y-3">
                                    {debtorData.adressen.map((adresse) => (
                                        <div key={adresse.id} className="p-4 rounded-lg border border-border">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="font-medium">{adresse.typ}</span>
                                                        {adresse.aktuell && <Badge className="bg-primary/10 text-primary text-xs">Aktuell</Badge>}
                                                        {adresse.verifiziert && <Badge className="bg-success/10 text-success text-xs">Verifiziert</Badge>}
                                                    </div>
                                                    <p className="text-muted-foreground">{adresse.strasse}</p>
                                                    <p className="text-muted-foreground">{adresse.plz} {adresse.ort}</p>
                                                </div>
                                                <Button variant="ghost" size="sm">
                                                    <MapPin className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </TabsContent>

                        <TabsContent value="faelle" className="mt-4">
                            <Card className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold">Verknüpfte Fälle</h3>
                                </div>
                                <div className="space-y-3">
                                    {debtorData.faelle.map((fall) => (
                                        <Link key={fall.id} to={`/cases/${fall.id}`}>
                                            <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/30 transition-colors">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono text-sm">{fall.aktenzeichen}</span>
                                                        <Badge className={statusConfig[fall.status]?.className}>
                                                            {statusConfig[fall.status]?.label}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground mt-1">{fall.glaeubiger}</p>
                                                </div>
                                                <span className="font-bold">€{fall.forderung.toLocaleString('de-DE')}</span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </Card>
                        </TabsContent>

                        <TabsContent value="historie" className="mt-4">
                            <Card className="p-6">
                                <h3 className="text-lg font-semibold mb-4">Kontakthistorie</h3>
                                <div className="space-y-4">
                                    {debtorData.kontaktHistorie.map((eintrag) => (
                                        <div key={eintrag.id} className="flex items-start gap-4 p-3 rounded-lg border border-border">
                                            <div className={`p-2 rounded-full ${eintrag.typ === 'telefon' ? 'bg-primary/10' :
                                                    eintrag.typ === 'email' ? 'bg-success/10' : 'bg-muted'
                                                }`}>
                                                {eintrag.typ === 'telefon' && <Phone className="w-4 h-4 text-primary" />}
                                                {eintrag.typ === 'email' && <MailOpen className="w-4 h-4 text-success" />}
                                                {eintrag.typ === 'brief' && <FileText className="w-4 h-4 text-muted-foreground" />}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">{eintrag.betreff}</span>
                                                    <Badge className={kontaktStatusConfig[eintrag.status]?.className || 'bg-muted'}>
                                                        {kontaktStatusConfig[eintrag.status]?.label || eintrag.status}
                                                    </Badge>
                                                    <Badge variant="outline" className="text-xs">
                                                        {eintrag.richtung === 'ausgehend' ? '→ Ausgehend' : '← Eingehend'}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-muted-foreground mt-1">
                                                    {eintrag.datum} • {eintrag.user}
                                                    {eintrag.dauer && ` • ${eintrag.dauer}`}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Preferences */}
                    <Card className="p-6">
                        <h3 className="text-lg font-semibold mb-4">Kontaktpräferenzen</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">E-Mail</span>
                                <Badge className={debtorData.kontaktpraeferenzen.email ? 'bg-success/10 text-success' : 'bg-muted'}>
                                    {debtorData.kontaktpraeferenzen.email ? 'Erlaubt' : 'Gesperrt'}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Telefon</span>
                                <Badge className={debtorData.kontaktpraeferenzen.telefon ? 'bg-success/10 text-success' : 'bg-muted'}>
                                    {debtorData.kontaktpraeferenzen.telefon ? 'Erlaubt' : 'Gesperrt'}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">SMS</span>
                                <Badge className={debtorData.kontaktpraeferenzen.sms ? 'bg-success/10 text-success' : 'bg-muted'}>
                                    {debtorData.kontaktpraeferenzen.sms ? 'Erlaubt' : 'Gesperrt'}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Brief</span>
                                <Badge className={debtorData.kontaktpraeferenzen.brief ? 'bg-success/10 text-success' : 'bg-muted'}>
                                    {debtorData.kontaktpraeferenzen.brief ? 'Erlaubt' : 'Gesperrt'}
                                </Badge>
                            </div>
                            <div className="pt-2 border-t border-border">
                                <p className="text-sm text-muted-foreground">Bevorzugte Zeit</p>
                                <p className="font-medium">{debtorData.kontaktpraeferenzen.bevorzugteZeit}</p>
                            </div>
                        </div>
                    </Card>

                    {/* Quick Actions */}
                    <Card className="p-6">
                        <h3 className="text-lg font-semibold mb-4">Aktionen</h3>
                        <div className="space-y-2">
                            <Button variant="secondary" className="w-full justify-start">
                                <Phone className="w-4 h-4 mr-2" />
                                Anruf protokollieren
                            </Button>
                            <Button variant="secondary" className="w-full justify-start">
                                <Mail className="w-4 h-4 mr-2" />
                                E-Mail senden
                            </Button>
                            <Button variant="secondary" className="w-full justify-start">
                                <FileText className="w-4 h-4 mr-2" />
                                Neuen Fall anlegen
                            </Button>
                            <Button variant="secondary" className="w-full justify-start">
                                <Calendar className="w-4 h-4 mr-2" />
                                Wiedervorlage erstellen
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
