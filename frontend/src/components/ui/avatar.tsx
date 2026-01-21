import * as React from "react";
import { cn } from "@/lib/utils";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
    src?: string;
    alt?: string;
    fallback?: string;
    size?: "xs" | "sm" | "md" | "lg" | "xl";
}

const sizeClasses = {
    xs: "w-6 h-6 text-xs",
    sm: "w-8 h-8 text-sm",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
    xl: "w-16 h-16 text-lg",
};

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
    ({ className, src, alt, fallback, size = "md", ...props }, ref) => {
        const [imageError, setImageError] = React.useState(false);

        const initials = React.useMemo(() => {
            if (fallback) return fallback;
            if (alt) {
                return alt
                    .split(" ")
                    .map((word) => word[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2);
            }
            return "?";
        }, [fallback, alt]);

        return (
            <div
                ref={ref}
                className={cn(
                    "relative inline-flex items-center justify-center rounded-full bg-muted overflow-hidden",
                    sizeClasses[size],
                    className
                )}
                {...props}
            >
                {src && !imageError ? (
                    <img
                        src={src}
                        alt={alt || "Avatar"}
                        className="w-full h-full object-cover"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <span className="font-medium text-muted-foreground">{initials}</span>
                )}
            </div>
        );
    }
);
Avatar.displayName = "Avatar";

export interface AvatarStackProps extends React.HTMLAttributes<HTMLDivElement> {
    avatars: Array<{ src?: string; alt?: string; fallback?: string }>;
    max?: number;
    size?: "xs" | "sm" | "md" | "lg";
}

const AvatarStack = React.forwardRef<HTMLDivElement, AvatarStackProps>(
    ({ className, avatars, max = 4, size = "sm", ...props }, ref) => {
        const visibleAvatars = avatars.slice(0, max);
        const remaining = avatars.length - max;

        return (
            <div ref={ref} className={cn("flex -space-x-2", className)} {...props}>
                {visibleAvatars.map((avatar, index) => (
                    <Avatar
                        key={index}
                        src={avatar.src}
                        alt={avatar.alt}
                        fallback={avatar.fallback}
                        size={size}
                        className="ring-2 ring-background"
                    />
                ))}
                {remaining > 0 && (
                    <div
                        className={cn(
                            "inline-flex items-center justify-center rounded-full bg-muted ring-2 ring-background",
                            sizeClasses[size]
                        )}
                    >
                        <span className="text-xs font-medium text-muted-foreground">
                            +{remaining}
                        </span>
                    </div>
                )}
            </div>
        );
    }
);
AvatarStack.displayName = "AvatarStack";

export { Avatar, AvatarStack };
