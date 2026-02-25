"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { ScrollArea } from "../ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { SendIcon, Loader2, Trash2, ArrowDown, AlertCircle, RefreshCw } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { format, isToday, isThisYear } from "date-fns";
import { useTokenIdentifier } from "@/app/SyncUser";

const EMOJI_SET = ["👍", "❤️", "😂", "😮", "😢"];

interface ChatAreaProps {
    conversationId: string | null;
}

export function ChatArea({ conversationId }: ChatAreaProps) {
    const [newMessage, setNewMessage] = useState("");
    const [sendError, setSendError] = useState<string | null>(null);
    const [failedMessage, setFailedMessage] = useState<string | null>(null);
    const [isNearBottom, setIsNearBottom] = useState(true);
    const [hasNewMessages, setHasNewMessages] = useState(false);
    const [openEmojiPicker, setOpenEmojiPicker] = useState<string | null>(null);

    const scrollRef = useRef<HTMLDivElement>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const prevMessageCountRef = useRef<number>(0);

    const tokenIdentifier = useTokenIdentifier();
    const validId = conversationId as Id<"conversations"> | undefined;

    const messages = useQuery(
        api.messages.getMessages,
        validId ? { conversationId: validId, currentTokenIdentifier: tokenIdentifier || undefined } : "skip"
    );

    const activeTypers = useQuery(
        api.typing.getActiveTyping,
        validId ? { conversationId: validId, currentTokenIdentifier: tokenIdentifier || undefined } : "skip"
    );

    // Fetch conversation details for the header
    const conversations = useQuery(api.conversations.list, { currentTokenIdentifier: tokenIdentifier || undefined });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const currentConv = conversations?.find((c: any) => c._id === conversationId);

    const sendMessage = useMutation(api.messages.send);
    const setTyping = useMutation(api.typing.setTyping);
    const removeMessage = useMutation(api.messages.remove);
    const toggleReaction = useMutation(api.reactions.toggle);
    const markAsRead = useMutation(api.read.markAsRead);

    const typingTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

    // Smart auto-scroll: track scroll position
    const handleScroll = useCallback(() => {
        const container = scrollContainerRef.current;
        if (!container) return;
        const threshold = 150;
        const nearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
        setIsNearBottom(nearBottom);
        if (nearBottom) {
            setHasNewMessages(false);
        }
    }, []);

    // Auto-scroll to bottom when new messages arrive (only if near bottom)
    useEffect(() => {
        if (!messages) return;
        const newCount = messages.length;
        if (newCount > prevMessageCountRef.current) {
            if (isNearBottom) {
                scrollRef.current?.scrollIntoView({ behavior: "smooth" });
            } else {
                setHasNewMessages(true);
            }
        }
        prevMessageCountRef.current = newCount;
    }, [messages, isNearBottom]);

    // Mark as read when opening conversation or when new messages arrive while viewing
    useEffect(() => {
        if (validId && isNearBottom && messages && messages.length > 0) {
            markAsRead({
                conversationId: validId,
                currentTokenIdentifier: tokenIdentifier || undefined,
            }).catch(console.error);
        }
    }, [validId, messages?.length, isNearBottom, markAsRead, tokenIdentifier]);

    // Scroll to bottom initially
    useEffect(() => {
        if (messages && messages.length > 0 && prevMessageCountRef.current === 0) {
            setTimeout(() => {
                scrollRef.current?.scrollIntoView({ behavior: "instant" });
            }, 100);
        }
    }, [messages]);

    const scrollToBottom = () => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
        setHasNewMessages(false);
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !validId) return;

        const content = newMessage.trim();
        setNewMessage("");
        setSendError(null);
        setFailedMessage(null);

        try {
            await sendMessage({
                conversationId: validId,
                content,
                currentTokenIdentifier: tokenIdentifier || undefined,
            });
        } catch (error) {
            console.error("Failed to send message:", error);
            setSendError("Failed to send message");
            setFailedMessage(content);
        }
    };

    const handleRetry = async () => {
        if (!failedMessage || !validId) return;
        const content = failedMessage;
        setSendError(null);
        setFailedMessage(null);

        try {
            await sendMessage({
                conversationId: validId,
                content,
                currentTokenIdentifier: tokenIdentifier || undefined,
            });
        } catch (error) {
            console.error("Retry failed:", error);
            setSendError("Failed to send message");
            setFailedMessage(content);
        }
    };

    const formatMessageTime = (creationTime: number) => {
        const date = new Date(creationTime);
        if (isToday(date)) {
            return format(date, "h:mm a");
        } else if (isThisYear(date)) {
            return format(date, "MMM d, h:mm a");
        } else {
            return format(date, "MMM d, yyyy, h:mm a");
        }
    };

    // Get header info
    const getHeaderInfo = () => {
        if (!currentConv) return { name: "Chat", subtitle: "", image: "", isOnline: false, isGroup: false };
        const isGroup = currentConv.isGroup;
        const name = isGroup ? (currentConv.name || "Group Chat") : (currentConv.otherUser?.name || "Unknown User");
        const image = isGroup ? "" : currentConv.otherUser?.image || "";
        const isOnline = isGroup ? false : currentConv.otherUser?.isOnline || false;
        const subtitle = isGroup ? `${currentConv.memberCount} members` : isOnline ? "Online" : "Offline";
        return { name, subtitle, image, isOnline, isGroup };
    };

    if (!conversationId) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center bg-muted/10 h-full w-full">
                <div className="text-center max-w-sm p-8 bg-card rounded-2xl border shadow-sm">
                    <h3 className="text-xl font-semibold mb-2">No Chat Selected</h3>
                    <p className="text-muted-foreground">
                        Select a user from the sidebar to start a conversation or continue an existing one.
                    </p>
                </div>
            </div>
        );
    }

    const header = getHeaderInfo();

    return (
        <div className="flex-1 flex flex-col h-full bg-background relative border-l">
            {/* Dynamic Header */}
            <div className="h-16 border-b flex items-center px-6 bg-card sticky top-0 z-10 gap-3">
                {header.image && (
                    <Avatar className="h-9 w-9">
                        <AvatarImage src={header.image} alt={header.name} />
                        <AvatarFallback>{header.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                )}
                {!header.image && header.isGroup && (
                    <span className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                    </span>
                )}
                <div className="flex flex-col">
                    <h3 className="font-semibold text-base leading-tight">{header.name}</h3>
                    <span className={`text-xs ${header.isOnline ? "text-green-500" : "text-muted-foreground"}`}>
                        {header.subtitle}
                    </span>
                </div>
            </div>

            {/* Messages Scroll Area */}
            <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto p-4 bg-muted/20"
            >
                <div className="flex flex-col gap-4 max-w-3xl mx-auto pb-4">
                    {messages === undefined ? (
                        <div className="flex items-center justify-center h-full pt-10">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="text-center text-muted-foreground p-10 bg-background/50 rounded-xl border border-dashed mt-10">
                            <p>No messages yet. Say hi! 👋</p>
                        </div>
                    ) : (
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        messages.map((msg: any, index: number) => {
                            const isMe = msg.isMyMessage;
                            const isFirstInGroup = index === 0 || messages[index - 1].senderId !== msg.senderId;

                            return (
                                <div key={msg._id} className={`flex gap-3 max-w-[85%] ${isMe ? "self-end" : "self-start"}`}>
                                    {!isMe && (
                                        <div className="w-8 shrink-0 flex items-end">
                                            {isFirstInGroup ? (
                                                <Avatar className="w-8 h-8 mb-4">
                                                    <AvatarImage src={msg.senderImage} alt={msg.senderName} />
                                                    <AvatarFallback>{msg.senderName.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                            ) : (
                                                <div className="w-8" />
                                            )}
                                        </div>
                                    )}

                                    <div className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                                        {!isMe && isFirstInGroup && (
                                            <span className="text-xs text-muted-foreground ml-1 mb-1 font-medium">{msg.senderName}</span>
                                        )}

                                        <div className={`group/msg flex items-center gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
                                            <div className={`px-4 py-2.5 rounded-2xl break-words relative ${isMe
                                                ? "bg-blue-600 text-white rounded-br-sm"
                                                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-bl-sm"
                                                } ${msg.isDeleted ? "italic text-opacity-70" : ""}`}>
                                                {msg.content}
                                            </div>

                                            {/* Hover Actions */}
                                            {!msg.isDeleted && (
                                                <div className={`hidden group-hover/msg:flex items-center gap-1 text-muted-foreground ${isMe ? "flex-row-reverse" : "flex-row"}`}>
                                                    {/* Emoji Picker Button */}
                                                    <div className="relative">
                                                        <button
                                                            onClick={() => setOpenEmojiPicker(openEmojiPicker === msg._id ? null : msg._id)}
                                                            className="p-1 hover:bg-muted rounded-full transition-colors"
                                                            title="React"
                                                        >
                                                            😊
                                                        </button>
                                                        {/* Emoji Picker Popup */}
                                                        {openEmojiPicker === msg._id && (
                                                            <div className={`absolute bottom-8 ${isMe ? "right-0" : "left-0"} bg-card border rounded-full shadow-lg px-2 py-1 flex gap-1 z-20`}>
                                                                {EMOJI_SET.map((emoji) => (
                                                                    <button
                                                                        key={emoji}
                                                                        onClick={() => {
                                                                            toggleReaction({ messageId: msg._id, emoji, currentTokenIdentifier: tokenIdentifier || undefined });
                                                                            setOpenEmojiPicker(null);
                                                                        }}
                                                                        className="p-1 hover:bg-muted rounded-full transition-transform hover:scale-125 text-lg"
                                                                    >
                                                                        {emoji}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    {isMe && (
                                                        <button
                                                            onClick={() => removeMessage({ messageId: msg._id, currentTokenIdentifier: tokenIdentifier || undefined })}
                                                            className="p-1 hover:bg-muted hover:text-red-500 rounded-full transition-colors"
                                                            title="Delete Message"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Reactions Display */}
                                        {msg.reactions && msg.reactions.length > 0 && (
                                            <div className={`flex flex-wrap gap-1 mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
                                                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                                {Object.entries(msg.reactions.reduce((acc: any, r: any) => {
                                                    acc[r.emoji] = (acc[r.emoji] || 0) + 1;
                                                    return acc;
                                                }, {})).map(([emoji, count]) => (
                                                    <div
                                                        key={emoji}
                                                        onClick={() => toggleReaction({ messageId: msg._id, emoji, currentTokenIdentifier: tokenIdentifier || undefined })}
                                                        className="flex items-center gap-1 bg-muted px-2 py-0.5 rounded-full text-xs cursor-pointer hover:bg-muted/80 border"
                                                    >
                                                        <span>{emoji}</span>
                                                        <span className="font-medium text-[10px]">{count as number}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <span className={`text-[10px] text-muted-foreground mt-1 ${isMe ? "mr-1" : "ml-1"}`}>
                                            {formatMessageTime(msg._creationTime)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    )}

                    {/* Typing Indicator UI */}
                    {activeTypers && activeTypers.length > 0 && (
                        <div className="flex gap-3 max-w-[85%] self-start animate-in fade-in zoom-in duration-300">
                            <div className="w-8 shrink-0" />
                            <div className="flex flex-col items-start text-xs text-muted-foreground ml-1">
                                {activeTypers.length === 1
                                    ? `${activeTypers[0]} is typing...`
                                    : `${activeTypers.length} people are typing...`
                                }
                                <div className="px-4 py-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800 rounded-bl-sm mt-1 flex gap-1">
                                    <span className="w-1.5 h-1.5 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <span className="w-1.5 h-1.5 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <span className="w-1.5 h-1.5 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={scrollRef} />
                </div>
            </div>

            {/* "New messages" smart scroll button */}
            {hasNewMessages && !isNearBottom && (
                <button
                    onClick={scrollToBottom}
                    className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm font-medium hover:bg-blue-700 transition-colors z-20 animate-in fade-in slide-in-from-bottom-2"
                >
                    <ArrowDown className="h-4 w-4" />
                    New messages
                </button>
            )}

            {/* Send Error Banner */}
            {sendError && (
                <div className="mx-4 mb-2 px-4 py-2 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg flex items-center justify-between gap-2 animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{sendError}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleRetry}
                            className="flex items-center gap-1 text-sm text-red-600 dark:text-red-400 hover:text-red-700 font-medium"
                        >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Retry
                        </button>
                        <button
                            onClick={() => { setSendError(null); setFailedMessage(null); }}
                            className="text-muted-foreground hover:text-foreground text-sm"
                        >
                            Dismiss
                        </button>
                    </div>
                </div>
            )}

            {/* Input Area */}
            <div className="p-4 bg-background border-t">
                <form
                    onSubmit={handleSendMessage}
                    className="max-w-3xl mx-auto relative flex items-center bg-muted/50 rounded-full border border-transparent focus-within:border-ring focus-within:ring-1 focus-within:ring-ring transition-shadow"
                >
                    <Input
                        placeholder="Type a message..."
                        className="flex-1 bg-transparent border-none shadow-none focus-visible:ring-0 pl-6 pr-12 rounded-full min-h-[50px]"
                        value={newMessage}
                        onChange={(e) => {
                            setNewMessage(e.target.value);

                            if (validId) {
                                setTyping({ conversationId: validId, isTyping: true, currentTokenIdentifier: tokenIdentifier || undefined });

                                if (typingTimeoutRef.current) {
                                    clearTimeout(typingTimeoutRef.current);
                                }

                                typingTimeoutRef.current = setTimeout(() => {
                                    setTyping({ conversationId: validId, isTyping: false, currentTokenIdentifier: tokenIdentifier || undefined });
                                }, 2000);
                            }
                        }}
                    />
                    <Button
                        type="submit"
                        size="icon"
                        disabled={!newMessage.trim()}
                        className={`absolute right-1.5 h-10 w-10 rounded-full transition-all ${newMessage.trim() ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-transparent text-muted-foreground hover:bg-transparent"}`}
                    >
                        <SendIcon className="h-5 w-5" />
                    </Button>
                </form>
            </div>
        </div>
    );
}
