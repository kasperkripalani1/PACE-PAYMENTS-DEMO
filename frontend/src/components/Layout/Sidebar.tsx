import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    FileText,
    Zap,
    BarChart3,
    Settings,
    Building2,
    MessageSquare,
    Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";

interface NavItem {
    icon: React.ElementType;
    label: string;
    path: string;
    badge?: number;
}

const mainNavItems: NavItem[] = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/" },
    { icon: FileText, label: "Cases", path: "/cases" },
    { icon: Zap, label: "Automation", path: "/automation" },
    { icon: BarChart3, label: "Analytics", path: "/analytics" },
];

const configNavItems: NavItem[] = [
    { icon: MessageSquare, label: "Negotiations", path: "/negotiations", badge: 3 },
    { icon: Wallet, label: "Finance", path: "/finance" },
    { icon: Building2, label: "Clients", path: "/clients" },
    { icon: Settings, label: "Settings", path: "/settings" },
];

export function Sidebar() {
    return (
        <aside className="fixed left-0 top-0 h-screen w-60 border-r border-sidebar-border bg-sidebar-background flex flex-col">
            {/* Logo */}
            <div className="p-5 border-b border-sidebar-border">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-sm">
                        <span className="text-lg font-bold text-white">P</span>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-sidebar-foreground">
                            Pace Pace
                        </h1>
                        <p className="text-xs text-sidebar-muted">Payments Intelligence</p>
                    </div>
                </div>
            </div>

            {/* Main Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {mainNavItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 text-sm font-medium",
                                "text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent/10",
                                isActive &&
                                "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                            )
                        }
                    >
                        <item.icon className="w-5 h-5" />
                        <span>{item.label}</span>
                        {item.badge && (
                            <span className="ml-auto px-2 py-0.5 text-xs font-medium bg-primary text-primary-foreground rounded-full">
                                {item.badge}
                            </span>
                        )}
                    </NavLink>
                ))}

                {/* Divider */}
                <div className="pt-4 pb-2">
                    <div className="h-px bg-sidebar-border" />
                </div>

                {/* Configuration Navigation */}
                {configNavItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 text-sm font-medium",
                                "text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent/10",
                                isActive &&
                                "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                            )
                        }
                    >
                        <item.icon className="w-5 h-5" />
                        <span>{item.label}</span>
                        {item.badge && (
                            <span className="ml-auto px-2 py-0.5 text-xs font-medium bg-red-500 text-white rounded-full">
                                {item.badge}
                            </span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-sidebar-border">
                <div className="flex items-center gap-3 px-2 py-2">
                    <Avatar
                        src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face"
                        alt="Alex Morgan"
                        size="md"
                    />
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-sidebar-foreground truncate">
                            Alex Morgan
                        </p>
                        <p className="text-xs text-sidebar-muted truncate">
                            Head of Collections
                        </p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
