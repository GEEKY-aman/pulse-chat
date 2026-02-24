"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Input } from "../ui/input";
import { ScrollArea } from "../ui/scroll-area";
import { Search, Users as UsersIcon } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";

import { Id } from "../../../convex/_generated/dataModel";
import { useTokenIdentifier } from "@/app/SyncUser";

interface SidebarProps {
    onSelectConversation: (conversationId: string) => void;
    selectedConversationId?: string;
}

export function Sidebar({ onSelectConversation, selectedConversationId }: SidebarProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
    const [groupName, setGroupName] = useState("");
    const [selectedUsers, setSelectedUsers] = useState<Id<"users">[]>([]);

    const tokenIdentifier = useTokenIdentifier();
    const users = useQuery(api.users.list, { currentTokenIdentifier: tokenIdentifier || undefined });
    const conversations = useQuery(api.conversations.list, { currentTokenIdentifier: tokenIdentifier || undefined });
    const createOrGetConversation = useMutation(api.conversations.createOrGetConversation);
    const createGroup = useMutation(api.conversations.createGroup);
    const markAsRead = useMutation(api.read.markAsRead);
    const unreadCounts = useQuery(api.unread.getUnreadCounts, { currentTokenIdentifier: tokenIdentifier || undefined }) || {};

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filteredUsers = users?.filter((user: any) =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelectConversation = (conversationId: string) => {
        onSelectConversation(conversationId);
        markAsRead({
            conversationId: conversationId as Id<"conversations">,
            currentTokenIdentifier: tokenIdentifier || undefined,
        }).catch(console.error);
    };

    const startConversation = async (userId: Id<"users">) => {
        try {
            const conversationId = await createOrGetConversation({ otherUserId: userId, currentTokenIdentifier: tokenIdentifier || undefined });
            setSearchQuery("");
            handleSelectConversation(conversationId);
        } catch (error) {
            console.error("Failed to start conversation:", error);
        }
    };

    const handleCreateGroup = async () => {
        if (!groupName.trim() || selectedUsers.length === 0) return;
        try {
            const conversationId = await createGroup({
                name: groupName,
                memberIds: selectedUsers,
                currentTokenIdentifier: tokenIdentifier || undefined,
            });
            setIsGroupModalOpen(false);
            setGroupName("");
            setSelectedUsers([]);
            handleSelectConversation(conversationId);
        } catch (error) {
            console.error("Failed to create group:", error);
        }
    };

    const toggleUserForGroup = (userId: Id<"users">) => {
        if (selectedUsers.includes(userId)) {
            setSelectedUsers(selectedUsers.filter(id => id !== userId));
        } else {
            setSelectedUsers([...selectedUsers, userId]);
        }
    };

    const formatPreviewTime = (timestamp: number | null) => {
        if (!timestamp) return "";
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        if (diffMins < 1) return "now";
        if (diffMins < 60) return `${diffMins}m`;
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h`;
        const diffDays = Math.floor(diffHours / 24);
        if (diffDays < 7) return `${diffDays}d`;
        return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    };

    return (
        <div className="w-full h-full flex flex-col border-r bg-card relative">
            {/* Header & Search */}
            <div className="p-4 border-b">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-foreground">Messages</h2>
                    <Dialog open={isGroupModalOpen} onOpenChange={setIsGroupModalOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" title="New Group">
                                <UsersIcon className="h-4 w-4" />
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Create Group Chat</DialogTitle>
                            </DialogHeader>
                            <div className="flex flex-col gap-4 mt-4">
                                <Input placeholder="Group Name" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
                                <div className="text-sm font-medium">Select Members</div>
                                <ScrollArea className="h-[200px] border rounded-md p-2">
                                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                    {users?.map((user: any) => (
                                        <div key={user._id} className="flex items-center gap-3 p-2 hover:bg-muted cursor-pointer rounded-md" onClick={() => toggleUserForGroup(user._id)}>
                                            <input type="checkbox" checked={selectedUsers.includes(user._id)} readOnly className="rounded border-gray-300" />
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage src={user.image} />
                                                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <span className="text-sm">{user.name}</span>
                                        </div>
                                    ))}
                                </ScrollArea>
                                <Button onClick={handleCreateGroup} disabled={!groupName.trim() || selectedUsers.length === 0}>Create Group</Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search users to chat..." className="pl-9 bg-muted/50" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
            </div>

            {/* List Area */}
            <ScrollArea className="flex-1 w-full">
                <div className="p-3">
                    {searchQuery.length > 0 ? (
                        <div className="mb-4">
                            <h3 className="text-xs font-semibold text-muted-foreground mb-2 px-2 uppercase">Users</h3>
                            {filteredUsers?.length === 0 ? (
                                <div className="text-center p-4 text-muted-foreground text-sm">No users found</div>
                            ) : (
                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                filteredUsers?.map((user: any) => (
                                    <div key={user._id} onClick={() => startConversation(user._id)} className="flex items-center gap-3 p-3 mb-1 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                                        <div className="relative">
                                            <Avatar><AvatarImage src={user.image} alt={user.name} /><AvatarFallback>{user.name.charAt(0)}</AvatarFallback></Avatar>
                                            {user.isOnline && <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full"></span>}
                                        </div>
                                        <div className="flex flex-col overflow-hidden flex-1">
                                            <span className="font-medium truncate">{user.name}</span>
                                            <span className="text-xs text-muted-foreground truncate">Click to chat</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    ) : (
                        <div className="mb-4">
                            <h3 className="text-xs font-semibold text-muted-foreground mb-2 px-2 uppercase">Recent</h3>
                            {conversations === undefined ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <div key={i} className="flex items-center gap-3 p-3 mb-2">
                                        <Skeleton className="h-10 w-10 rounded-full" />
                                        <div className="space-y-2"><Skeleton className="h-4 w-[150px]" /><Skeleton className="h-3 w-[100px]" /></div>
                                    </div>
                                ))
                            ) : conversations.length === 0 ? (
                                <div className="text-center p-8 text-muted-foreground">
                                    <p className="mb-2">No active chats</p>
                                    <p className="text-sm">Search users above to start</p>
                                </div>
                            ) : (
                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                conversations.map((conv: any) => {
                                    const isGroup = conv.isGroup;
                                    const name = isGroup ? conv.name : conv.otherUser?.name || "Unknown User";
                                    const image = isGroup ? "" : conv.otherUser?.image;
                                    const isOnline = isGroup ? false : conv.otherUser?.isOnline;
                                    const unreadCount = unreadCounts[conv._id] || 0;
                                    const isActive = selectedConversationId === conv._id;

                                    return (
                                        <div key={conv._id} onClick={() => handleSelectConversation(conv._id)}
                                            className={`flex items-center gap-3 p-3 mb-1 rounded-lg cursor-pointer transition-colors ${isActive ? "bg-muted" : "hover:bg-muted/50"}`}
                                        >
                                            <div className="relative">
                                                <Avatar><AvatarImage src={image} alt={name} /><AvatarFallback>{isGroup ? <UsersIcon className="h-4 w-4" /> : name.charAt(0)}</AvatarFallback></Avatar>
                                                {!isGroup && isOnline && <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full"></span>}
                                            </div>
                                            <div className="flex flex-col overflow-hidden flex-1">
                                                <div className="flex justify-between items-center">
                                                    <span className={`font-medium truncate ${unreadCount > 0 ? "text-foreground" : ""}`}>{name}</span>
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        {conv.lastMessageTime && (
                                                            <span className="text-[10px] text-muted-foreground">{formatPreviewTime(conv.lastMessageTime)}</span>
                                                        )}
                                                        {unreadCount > 0 && (
                                                            <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className={`text-xs truncate ${unreadCount > 0 ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                                                    {conv.lastMessagePreview
                                                        ? conv.lastMessagePreview
                                                        : isGroup
                                                            ? `${conv.memberCount} members`
                                                            : "Start a conversation"}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
}
