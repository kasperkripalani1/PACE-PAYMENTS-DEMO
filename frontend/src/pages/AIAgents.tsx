import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Bot, Send, Sparkles, Mail, MessageSquare, FileText, Euro, Users, TrendingUp } from "lucide-react";

export function AIAgents() {
    const [tonfall, setTonfall] = useState("sachlich");
    const [kanal, setKanal] = useState("email");
    const [vorschauNachricht, setVorschauNachricht] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const generiereVorschau = () => {
        const vorlagen: Record<string, string> = {
            sachlich: `Sehr geehrter Herr Berger,

wir möchten Sie höflich an die ausstehende Forderung in Höhe von €1.102,00 erinnern, die seit dem 20.11.2024 fällig ist.

Zur Vermeidung weiterer Maßnahmen bitten wir um zeitnahe Begleichung des offenen Betrags. Gerne stehen wir Ihnen für die Vereinbarung einer Ratenzahlung zur Verfügung.

Bitte setzen Sie sich bei Fragen mit uns in Verbindung.

Mit freundlichen Grüßen
PACE Inkasso GmbH`,
            freundlich: `Guten Tag Herr Berger,

wir haben festgestellt, dass auf Ihrem Konto noch ein offener Betrag von €1.102,00 besteht.

Wir verstehen, dass unvorhergesehene Situationen auftreten können. Daher möchten wir Ihnen anbieten, gemeinsam eine passende Lösung zu finden – zum Beispiel eine flexible Ratenzahlung.

Melden Sie sich gerne bei uns – wir helfen Ihnen weiter!

Beste Grüße
Ihr PACE Team`,
            dringend: `WICHTIG: Zahlungsaufforderung

Sehr geehrter Herr Berger,

trotz vorheriger Mahnung ist die Forderung über €1.102,00 weiterhin nicht beglichen.

Wir fordern Sie hiermit letztmalig auf, den Betrag innerhalb von 7 Tagen zu überweisen. Andernfalls sind wir gezwungen, rechtliche Schritte einzuleiten, die mit erheblichen Mehrkosten für Sie verbunden sind.

PACE Inkasso GmbH`,
        };
        setVorschauNachricht(vorlagen[tonfall] || vorlagen.sachlich);
    };

    const handleSend = () => {
        setIsSending(true);
        setTimeout(() => {
            setIsSending(false);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        }, 1500);
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-4xl font-bold text-foreground mb-2">KI-Agenten</h1>
                <p className="text-muted-foreground">Konfigurieren Sie KI-gestützte Mahnkommunikation</p>
            </div>

            <div className="grid gap-6 md:grid-cols-4">
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <MessageSquare className="w-5 h-5 text-primary" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Versandte Nachrichten</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">892</p>
                    <p className="text-sm text-success mt-2">+23% ggü. Vormonat</p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-success/10">
                            <TrendingUp className="w-5 h-5 text-success" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Öffnungsrate</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">68%</p>
                    <p className="text-sm text-success mt-2">+5% Verbesserung</p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Users className="w-5 h-5 text-primary" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Rücklaufquote</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">23%</p>
                    <p className="text-sm text-success mt-2">+8% Verbesserung</p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-success/10">
                            <Euro className="w-5 h-5 text-success" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">KI-Beitreibung</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">€45.000</p>
                    <p className="text-sm text-muted-foreground mt-2">Dieser Monat</p>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="p-6 bg-gradient-card border-border">
                    <h3 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
                        <Bot className="w-5 h-5 text-primary" />
                        Mahnschreiben-Konfiguration
                    </h3>

                    <div className="space-y-6">
                        <div>
                            <label className="text-sm font-medium text-muted-foreground mb-3 block">Tonfall</label>
                            <div className="flex gap-2">
                                {[
                                    { key: "sachlich", label: "Sachlich" },
                                    { key: "freundlich", label: "Freundlich" },
                                    { key: "dringend", label: "Dringend" },
                                ].map((ton) => (
                                    <Button
                                        key={ton.key}
                                        variant={tonfall === ton.key ? "default" : "secondary"}
                                        onClick={() => setTonfall(ton.key)}
                                    >
                                        {ton.label}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-muted-foreground mb-3 block">Versandkanal</label>
                            <Select value={kanal} onValueChange={setKanal}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="email">
                                        <div className="flex items-center gap-2">
                                            <Mail className="w-4 h-4" /> E-Mail
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="sms">
                                        <div className="flex items-center gap-2">
                                            <MessageSquare className="w-4 h-4" /> SMS
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="brief">
                                        <div className="flex items-center gap-2">
                                            <FileText className="w-4 h-4" /> Brief
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center gap-2">
                            <input type="checkbox" id="ratenplan" defaultChecked className="rounded" />
                            <label htmlFor="ratenplan" className="text-sm text-foreground">
                                Ratenzahlungsangebot einschließen
                            </label>
                        </div>

                        <Button onClick={generiereVorschau} className="w-full">
                            <Sparkles className="w-4 h-4 mr-2" />
                            Vorschau generieren
                        </Button>
                    </div>
                </Card>

                <Card className="p-6 bg-gradient-card border-border">
                    <h3 className="text-xl font-semibold text-foreground mb-6">Nachrichtenvorschau</h3>

                    {vorschauNachricht ? (
                        <>
                            <div className="bg-background/50 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap leading-relaxed border border-border max-h-80 overflow-y-auto">
                                {vorschauNachricht}
                            </div>
                            <div className="flex gap-2 mt-6">
                                <Button className="flex-1" onClick={handleSend} disabled={isSending}>
                                    {isSending ? (
                                        <><span className="animate-spin mr-2">⏳</span> Sende...</>
                                    ) : (
                                        <><Send className="w-4 h-4 mr-2" /> An Ausgewählte senden</>
                                    )}
                                </Button>
                                <Button variant="secondary" onClick={() => {
                                    const newText = prompt('Nachricht bearbeiten:', vorschauNachricht);
                                    if (newText) setVorschauNachricht(newText);
                                }}>Bearbeiten</Button>
                            </div>
                            {showSuccess && (
                                <div className="mt-4 p-3 bg-success/10 text-success rounded-lg flex items-center gap-2">
                                    <span>✓</span> Nachricht erfolgreich gesendet!
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-48 bg-background/30 rounded-lg border border-dashed border-border">
                            <p className="text-muted-foreground text-center px-4">
                                Klicken Sie auf "Vorschau generieren" um eine KI-generierte Mahnung zu sehen
                            </p>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
