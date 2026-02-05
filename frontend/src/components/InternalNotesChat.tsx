import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Send } from "lucide-react";

export interface NoteMessage {
    id: string;
    content: string;
    author: {
        name: string;
        avatar?: string;
        isCurrentUser?: boolean;
    };
    timestamp: string;
}

export interface InternalNotesChatProps extends React.HTMLAttributes<HTMLDivElement> {
    messages: NoteMessage[];
    onSendMessage?: (message: string) => void;
    title?: string;
}

const InternalNotesChat = React.forwardRef<HTMLDivElement, InternalNotesChatProps>(
    ({ className, messages, onSendMessage, title = "Internal Notes", ...props }, ref) => {
        const [newMessage, setNewMessage] = React.useState("");
        const messagesEndRef = React.useRef<HTMLDivElement>(null);

        const scrollToBottom = () => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        };

        React.useEffect(() => {
            scrollToBottom();
        }, [messages]);

        const formatTimestamp = (timestamp: string) => {
            const date = new Date(timestamp);
            const now = new Date();
            const diffMs = now.getTime() - date.getTime();
            const diffDays = Math.floor(diffMs / 86400000);

            if (diffDays === 0) {
                return date.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                });
            } else if (diffDays === 1) {
                return "Yesterday";
            } else if (diffDays < 7) {
                return `${diffDays} days ago`;
            } else {
                return date.toLocaleDateString();
            }
        };

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            if (newMessage.trim()) {
                onSendMessage?.(newMessage.trim());
                setNewMessage("");
            }
        };

        return (
            <Card ref={ref} className={cn("flex flex-col h-full", className)} {...props}>
                {/* Header */}
                <div className="p-4 border-b border-border">
                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <span className="text-muted-foreground" role="img" aria-hidden="true">💬</span>
                        {title}
                    </h3>
                </div>

                {/* Messages */}
                <div
                    className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin"
                    role="log"
                    aria-label="Notes history"
                >
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={cn(
                                "flex gap-2",
                                message.author.isCurrentUser && "flex-row-reverse"
                            )}
                        >
                            {!message.author.isCurrentUser && (
                                <Avatar
                                    src={message.author.avatar}
                                    alt={message.author.name}
                                    size="sm"
                                    className="flex-shrink-0"
                                />
                            )}
                            <div
                                className={cn(
                                    "max-w-[80%]",
                                    message.author.isCurrentUser && "text-right"
                                )}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    {!message.author.isCurrentUser && (
                                        <span className="text-xs font-medium text-foreground">
                                            {message.author.name}
                                        </span>
                                    )}
                                    {message.author.isCurrentUser && (
                                        <span className="text-xs font-medium text-primary ml-auto">
                                            You
                                        </span>
                                    )}
                                </div>
                                <div
                                    className={cn(
                                        "rounded-lg px-3 py-2 text-sm",
                                        message.author.isCurrentUser
                                            ? "bg-primary text-primary-foreground ml-auto"
                                            : "bg-muted text-foreground"
                                    )}
                                >
                                    {message.content}
                                </div>
                                <span className="text-xs text-muted-foreground mt-1 block">
                                    {formatTimestamp(message.timestamp)}
                                </span>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />

                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-32 text-center">
                            <span className="text-3xl mb-2" role="img" aria-label="Chat bubble">💬</span>
                            <p className="text-sm text-muted-foreground">
                                No notes yet. Start the conversation!
                            </p>
                        </div>
                    )}
                </div>

                {/* Input */}
                <form onSubmit={handleSubmit} className="p-4 border-t border-border">
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a note... @mention"
                            aria-label="Type a new note"
                            className="flex-1 bg-muted/50 border-0 rounded-lg px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                        <button
                            type="submit"
                            disabled={!newMessage.trim()}
                            aria-label="Send note"
                            className="p-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </form>
            </Card>
        );
    }
);
InternalNotesChat.displayName = "InternalNotesChat";

export { InternalNotesChat };
