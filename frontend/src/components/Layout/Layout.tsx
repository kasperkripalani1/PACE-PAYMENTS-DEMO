import { useState, useRef, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Search, Bell, Plus, Settings, User, ArrowRight, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { useTheme } from "@/lib/theme";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

// Mock search data - same as Debtors.tsx for consistency
const searchableDebtors = [
    { id: "d1", name: "Maximilian Berger", email: "m.berger@email.de", amount: 5420.50, status: "in_progress" },
    { id: "d2", name: "Elena Petrova", email: "e.petrova@mail.com", amount: 3200.00, status: "payment_plan" },
    { id: "d3", name: "Thomas Weber", email: "t.weber@web.de", amount: 8750.00, status: "disputed" },
    { id: "d4", name: "Anna Schmidt", email: "anna.schmidt@gmail.com", amount: 1102.00, status: "new" },
    { id: "d5", name: "Michael Hoffmann", email: "m.hoffmann@outlook.de", amount: 2890.75, status: "partial" },
];

export function Layout() {
    const navigate = useNavigate();
    const { setTheme, resolvedTheme } = useTheme();
    const [searchQuery, setSearchQuery] = useState("");
    const [showResults, setShowResults] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    // Filter debtors based on search query
    const searchResults = searchQuery.length >= 2
        ? searchableDebtors.filter(d =>
            d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.id.includes(searchQuery.toLowerCase())
        )
        : [];

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
                setShowResults(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleResultClick = (id: string) => {
        setSearchQuery("");
        setShowResults(false);
        navigate(`/cases/${id}`);
    };

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(amount);

    return (
        <div className="min-h-screen bg-background">
            <Sidebar />

            {/* Main Content Area */}
            <div className="ml-60">
                {/* Top Header Bar */}
                <header className="sticky top-0 z-40 h-16 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                    <div className="flex items-center justify-between h-full px-6">
                        {/* Global Search */}
                        <div className="flex-1 max-w-xl" ref={searchRef}>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search cases, debtors, or invoice IDs..."
                                    className="pl-10 w-full bg-muted/50 border-transparent focus:border-border focus:bg-background"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setShowResults(e.target.value.length >= 2);
                                    }}
                                    onFocus={() => searchQuery.length >= 2 && setShowResults(true)}
                                />
                                {/* Search Results Dropdown */}
                                {showResults && searchResults.length > 0 && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-lg shadow-lg overflow-hidden z-50">
                                        <div className="p-2 text-xs text-muted-foreground border-b border-border">
                                            {searchResults.length} result{searchResults.length !== 1 ? "s" : ""} found
                                        </div>
                                        {searchResults.slice(0, 5).map((result) => (
                                            <button
                                                key={result.id}
                                                className="w-full flex items-center justify-between p-3 hover:bg-muted transition-colors text-left"
                                                onClick={() => handleResultClick(result.id)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                                        <User className="w-4 h-4 text-primary" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium">{result.name}</p>
                                                        <p className="text-xs text-muted-foreground">{result.email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-foreground">
                                                        {formatCurrency(result.amount)}
                                                    </span>
                                                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                                                </div>
                                            </button>
                                        ))}
                                        {searchResults.length > 5 && (
                                            <button
                                                className="w-full p-2 text-sm text-primary hover:bg-muted transition-colors"
                                                onClick={() => {
                                                    setShowResults(false);
                                                    navigate("/cases");
                                                }}
                                            >
                                                View all {searchResults.length} results
                                            </button>
                                        )}
                                    </div>
                                )}
                                {showResults && searchQuery.length >= 2 && searchResults.length === 0 && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-lg shadow-lg p-4 text-center text-sm text-muted-foreground z-50">
                                        No results found for "{searchQuery}"
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Actions */}
                        <div className="flex items-center gap-3">
                            {/* Notifications */}
                            <button
                                className="relative p-2 rounded-lg hover:bg-muted transition-colors"
                                aria-label="Notifications (1 unread)"
                            >
                                <Bell className="w-5 h-5 text-muted-foreground" />
                                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" aria-hidden="true" />
                            </button>

                            {/* Theme Toggle */}
                            <button
                                className="p-2 rounded-lg hover:bg-muted transition-colors"
                                onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                                aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
                            >
                                {resolvedTheme === 'dark' ? (
                                    <Sun className="w-5 h-5 text-muted-foreground" />
                                ) : (
                                    <Moon className="w-5 h-5 text-muted-foreground" />
                                )}
                            </button>

                            {/* Settings */}
                            <button
                                className="p-2 rounded-lg hover:bg-muted transition-colors"
                                onClick={() => navigate("/settings")}
                                aria-label="Settings"
                            >
                                <Settings className="w-5 h-5 text-muted-foreground" />
                            </button>

                            {/* Create Case CTA */}
                            <Button onClick={() => navigate("/cases/new")} className="gap-2">
                                <Plus className="w-4 h-4" />
                                Create Case
                            </Button>

                            {/* User Menu */}
                            <DropdownMenu>
                                <DropdownMenuTrigger className="focus:outline-none">
                                    <Avatar
                                        src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face"
                                        alt="Alex Morgan"
                                        size="sm"
                                        className="ring-2 ring-background cursor-pointer hover:ring-primary/20 transition-all"
                                    />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel>
                                        <div className="flex flex-col">
                                            <span className="font-medium">Alex Morgan</span>
                                            <span className="text-xs text-muted-foreground font-normal">
                                                alex.morgan@pacepace.com
                                            </span>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => navigate("/settings/profile")}>
                                        Profile Settings
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => navigate("/settings/team")}>
                                        Team Management
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => navigate("/settings/billing")}>
                                        Billing & Plans
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem className="text-destructive">
                                        Sign Out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-6">
                    <div className="max-w-[1600px] mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
