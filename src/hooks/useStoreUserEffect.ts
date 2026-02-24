"use client";

import { useConvexAuth, useMutation } from "convex/react";
import { useUser } from "@clerk/nextjs";
import { useEffect, useMemo } from "react";
import { api } from "../../convex/_generated/api";

// The Clerk issuer domain — must match what Convex auth expects
const CLERK_ISSUER_URL = "https://premium-sculpin-81.clerk.accounts.dev";

export function useStoreUserEffect() {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const { user } = useUser();
    const storeUser = useMutation(api.users.store);
    const setOnlineStatus = useMutation(api.users.setOnlineStatus);

    // Build the correct tokenIdentifier
    const tokenIdentifier = useMemo(() => {
        if (!user?.id) return null;
        return `${CLERK_ISSUER_URL}|${user.id}`;
    }, [user?.id]);

    useEffect(() => {
        // Wait until authenticating completes
        if (isLoading) return;

        // We need the Clerk user object and token identifier
        if (!user?.id || !tokenIdentifier) return;

        const name = user.fullName || user.firstName || "Anonymous";
        const email = user.primaryEmailAddress?.emailAddress || "";
        const image = user.imageUrl || "";

        console.log("[SyncUser] Storing user with tokenIdentifier:", tokenIdentifier);

        // Call the mutation to store user info in Convex
        storeUser({
            tokenIdentifier,
            name,
            email,
            image,
        })
            .then((userId) => {
                console.log("[SyncUser] ✅ User stored successfully! userId:", userId);
            })
            .catch((err) => {
                console.error("[SyncUser] ❌ Failed to store user:", err);
            });

        // Update online status
        setOnlineStatus({ tokenIdentifier, isOnline: true }).catch(console.error);

        const interval = setInterval(() => {
            setOnlineStatus({ tokenIdentifier, isOnline: true }).catch(console.error);
        }, 60000);

        return () => {
            setOnlineStatus({ tokenIdentifier, isOnline: false }).catch(console.error);
            clearInterval(interval);
        };
    }, [isLoading, user?.id, tokenIdentifier, storeUser, setOnlineStatus]);

    return { tokenIdentifier };
}
