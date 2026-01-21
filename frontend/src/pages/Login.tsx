import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Lock, Mail } from "lucide-react";
import { api } from "@/api/client";

export function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [infoMessage, setInfoMessage] = useState("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        setInfoMessage("");

        try {
            // Retrieve the access token from the response
            const response = await api.login(email, password);
            localStorage.setItem("access_token", response.access_token);
            navigate("/");
        } catch (err) {
            setError("Invalid email or password");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30">
            <Card className="w-full max-w-md p-8">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mx-auto mb-4">
                        <Lock className="w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-bold text-foreground">Willkommen zurück</h1>
                    <p className="text-sm text-muted-foreground mt-2">
                        Melden Sie sich an, um auf Ihren PACE-Workspace zuzugreifen
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                id="email"
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Passwort</Label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="text-sm text-red-500 text-center bg-red-50 dark:bg-red-900/10 py-2 rounded-lg">
                            {error}
                        </div>
                    )}

                    {infoMessage && (
                        <div className="text-sm text-blue-500 text-center bg-blue-50 dark:bg-blue-900/10 py-2 rounded-lg">
                            {infoMessage}
                        </div>
                    )}

                    <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? "Anmeldung..." : "Anmelden"}
                    </Button>

                    <div className="text-center text-xs text-muted-foreground mt-4">
                        <button
                            type="button"
                            className="hover:text-primary transition-colors"
                            onClick={() => setInfoMessage('Bitte kontaktieren Sie Ihren Administrator, um Ihr Passwort zurückzusetzen.')}
                        >
                            Passwort vergessen?
                        </button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
