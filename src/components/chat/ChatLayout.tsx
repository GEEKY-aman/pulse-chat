"use client";

import { UserButton, useUser } from "@clerk/nextjs";

export function ChatLayout({ children }: { children: React.ReactNode }) {
    const { user } = useUser();

    return (
        <div className="flex h-screen w-full bg-background overflow-hidden relative">
            {/* Main Chat Interface Layout */}
            <div className="flex flex-1 overflow-hidden">
                {children}
            </div>

            {/* Floating profile button */}
            <div className="absolute top-4 right-4 z-50 p-2 bg-background/80 backdrop-blur-sm rounded-full border shadow-sm flex items-center gap-3">
                <span className="text-sm font-medium px-2 hidden md:inline-block">
                    {user?.firstName || user?.username || 'You'}
                </span>
                <UserButton afterSignOutUrl="/" />
            </div>
        </div>
    );
}
