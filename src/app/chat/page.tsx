"use client";

import { ChatLayout } from "@/components/chat/ChatLayout";
import { Sidebar } from "@/components/chat/Sidebar";
import { ChatArea } from "@/components/chat/ChatArea";
import { useState } from "react";

export default function ChatPage() {
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
    const [showSidebarOnMobile, setShowSidebarOnMobile] = useState(true);

    const handleSelectConversation = (id: string) => {
        setSelectedConversationId(id);
        setShowSidebarOnMobile(false);
    };

    const handleBackToSidebar = () => {
        setSelectedConversationId(null);
        setShowSidebarOnMobile(true);
    };

    return (
        <div className="flex h-screen w-full bg-background overflow-hidden relative">
            <ChatLayout>
                <div className="flex-1 flex overflow-hidden w-full relative">
                    <div className={`
            w-full md:w-80 lg:w-96 flex-shrink-0 border-r h-full absolute md:relative z-20 bg-background transition-transform duration-300
            ${showSidebarOnMobile ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          `}>
                        <Sidebar
                            selectedConversationId={selectedConversationId || undefined}
                            onSelectConversation={handleSelectConversation}
                        />
                    </div>

                    <div className={`
            flex-1 h-full w-full absolute md:relative z-10 transition-transform duration-300 bg-background
            ${showSidebarOnMobile ? "translate-x-full md:translate-x-0" : "translate-x-0"}
          `}>
                        {!showSidebarOnMobile && (
                            <button
                                onClick={handleBackToSidebar}
                                className="md:hidden absolute top-4 left-4 z-50 p-2 bg-background/80 backdrop-blur-sm rounded-full border shadow-sm"
                            >
                                ← Back
                            </button>
                        )}
                        <ChatArea conversationId={selectedConversationId} />
                    </div>
                </div>
            </ChatLayout>
        </div>
    );
}
