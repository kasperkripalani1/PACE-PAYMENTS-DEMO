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
    const [tone, setTone] = useState("formal");
    const [channel, setChannel] = useState("email");
    const [previewMessage, setPreviewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const generatePreview = () => {
        const templates: Record<string, string> = {
            formal: `Dear Mr. Johnson,

We would like to kindly remind you of the outstanding balance of €1,102.00, which has been due since November 20, 2024.

To avoid further action, we kindly request prompt payment of the outstanding amount. We are happy to arrange a payment plan if needed.

Please contact us if you have any questions.

Best regards,
PACE Collections Team`,
            friendly: `Hello Mr. Johnson,

We noticed there's still an open balance of €1,102.00 on your account.

We understand that unexpected situations can arise. That's why we'd like to offer you the opportunity to find a solution together – for example, a flexible payment plan.

Feel free to reach out – we're here to help!

Best wishes,
Your PACE Team`,
            urgent: `IMPORTANT: Payment Request

Dear Mr. Johnson,

Despite previous reminders, the outstanding balance of €1,102.00 remains unpaid.

This is a final request to transfer the amount within 7 days. Otherwise, we will be obligated to take legal action, which will result in significant additional costs for you.

PACE Collections Team`,
        };
        setPreviewMessage(templates[tone] || templates.formal);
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
                <h1 className="text-4xl font-bold text-foreground mb-2">AI Agents</h1>
                <p className="text-muted-foreground">Configure AI-powered collection communications</p>
            </div>

            <div className="grid gap-6 md:grid-cols-4">
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <MessageSquare className="w-5 h-5 text-primary" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Messages Sent</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">892</p>
                    <p className="text-sm text-success mt-2">+23% vs last month</p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-success/10">
                            <TrendingUp className="w-5 h-5 text-success" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Open Rate</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">68%</p>
                    <p className="text-sm text-success mt-2">+5% improvement</p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Users className="w-5 h-5 text-primary" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">Response Rate</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">23%</p>
                    <p className="text-sm text-success mt-2">+8% improvement</p>
                </Card>
                <Card className="p-6 bg-gradient-card border-border">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-success/10">
                            <Euro className="w-5 h-5 text-success" />
                        </div>
                        <h4 className="text-sm font-medium text-muted-foreground">AI Collections</h4>
                    </div>
                    <p className="text-3xl font-bold text-foreground">€45,000</p>
                    <p className="text-sm text-muted-foreground mt-2">This month</p>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="p-6 bg-gradient-card border-border">
                    <h3 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
                        <Bot className="w-5 h-5 text-primary" />
                        Collection Letter Configuration
                    </h3>

                    <div className="space-y-6">
                        <div>
                            <label className="text-sm font-medium text-muted-foreground mb-3 block">Tone</label>
                            <div className="flex gap-2">
                                {[
                                    { key: "formal", label: "Formal" },
                                    { key: "friendly", label: "Friendly" },
                                    { key: "urgent", label: "Urgent" },
                                ].map((t) => (
                                    <Button
                                        key={t.key}
                                        variant={tone === t.key ? "default" : "secondary"}
                                        onClick={() => setTone(t.key)}
                                    >
                                        {t.label}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-muted-foreground mb-3 block">Delivery Channel</label>
                            <Select value={channel} onValueChange={setChannel}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="email">
                                        <div className="flex items-center gap-2">
                                            <Mail className="w-4 h-4" /> Email
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="sms">
                                        <div className="flex items-center gap-2">
                                            <MessageSquare className="w-4 h-4" /> SMS
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="letter">
                                        <div className="flex items-center gap-2">
                                            <FileText className="w-4 h-4" /> Letter
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center gap-2">
                            <input type="checkbox" id="paymentPlan" defaultChecked className="rounded" />
                            <label htmlFor="paymentPlan" className="text-sm text-foreground">
                                Include payment plan offer
                            </label>
                        </div>

                        <Button onClick={generatePreview} className="w-full">
                            <Sparkles className="w-4 h-4 mr-2" />
                            Generate Preview
                        </Button>
                    </div>
                </Card>

                <Card className="p-6 bg-gradient-card border-border">
                    <h3 className="text-xl font-semibold text-foreground mb-6">Message Preview</h3>

                    {previewMessage ? (
                        <>
                            <div className="bg-background/50 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap leading-relaxed border border-border max-h-80 overflow-y-auto">
                                {previewMessage}
                            </div>
                            <div className="flex gap-2 mt-6">
                                <Button className="flex-1" onClick={handleSend} disabled={isSending}>
                                    {isSending ? (
                                        <><span className="animate-spin mr-2">⏳</span> Sending...</>
                                    ) : (
                                        <><Send className="w-4 h-4 mr-2" /> Send to Selected</>
                                    )}
                                </Button>
                                <Button variant="secondary" onClick={() => {
                                    const newText = prompt('Edit message:', previewMessage);
                                    if (newText) setPreviewMessage(newText);
                                }}>Edit</Button>
                            </div>
                            {showSuccess && (
                                <div className="mt-4 p-3 bg-success/10 text-success rounded-lg flex items-center gap-2">
                                    <span>✓</span> Message sent successfully!
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-48 bg-background/30 rounded-lg border border-dashed border-border">
                            <p className="text-muted-foreground text-center px-4">
                                Click "Generate Preview" to see an AI-generated collection letter
                            </p>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
