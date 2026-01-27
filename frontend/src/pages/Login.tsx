import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Lock, Mail, Loader2 } from "lucide-react";
import { ApiError } from "@/api/client";
import { logger } from "@/lib/logger";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";

export function Login() {
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            await login(email, password);
            logger.info('User logged in successfully');
            navigate("/");
        } catch (err) {
            let errorMessage = "Ungültige E-Mail oder Passwort";

            if (err instanceof ApiError) {
                // Ideally mapped from error codes, but for now using the message
                // If the message is "Invalid email or password", we keep our German one.
                if (err.message !== "Invalid email or password") {
                     errorMessage = err.message;
                }
            }

            setError(errorMessage);
            logger.error('Login failed', err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30">
            <Card className="w-full max-w-md p-8">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mx-auto mb-4">
                        <Lock className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <h1 className="text-2xl font-bold text-foreground">Willkommen zurück</h1>
                    <p className="text-sm text-muted-foreground mt-2">
                        Melden Sie sich an, um auf Ihren PACE-Arbeitsbereich zuzugreifen
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                            <Input
                                type="email"
                                placeholder="E-Mail-Adresse"
                                aria-label="E-Mail-Adresse"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                            <Input
                                type="password"
                                placeholder="Passwort"
                                aria-label="Passwort"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="text-sm text-red-500 text-center bg-red-50 dark:bg-red-900/10 py-2 rounded-lg" role="alert">
                            {error}
                        </div>
                    )}

                    <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                                Anmelden...
                            </>
                        ) : (
                            "Anmelden"
                        )}
                    </Button>

                    <div className="text-center text-xs text-muted-foreground mt-4">
                        <button
                            type="button"
                            className="hover:text-primary transition-colors"
                            onClick={() => toast.info('Bitte wenden Sie sich an Ihren Administrator, um Ihr Passwort zurückzusetzen.')}
                        >
                            Passwort vergessen?
                        </button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
