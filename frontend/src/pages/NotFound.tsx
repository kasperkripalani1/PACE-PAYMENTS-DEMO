import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FileQuestion } from "lucide-react";

export function NotFound() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="text-center space-y-6 max-w-md px-6">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                    <FileQuestion className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Page Not Found</h1>
                    <p className="text-muted-foreground mt-2">
                        The page you are looking for doesn't exist or has been moved.
                    </p>
                </div>
                <div className="flex gap-3 justify-center">
                    <Button variant="outline" onClick={() => navigate(-1)}>
                        Go Back
                    </Button>
                    <Button onClick={() => navigate("/")}>
                        Go Home
                    </Button>
                </div>
            </div>
        </div>
    );
}
