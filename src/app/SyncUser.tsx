"use client";

import { useStoreUserEffect } from "@/hooks/useStoreUserEffect";
import { createContext, useContext } from "react";

// Share the tokenIdentifier with child components via context
export const TokenContext = createContext<string | null>(null);

export function useTokenIdentifier() {
    return useContext(TokenContext);
}

export function SyncUser({ children }: { children?: React.ReactNode }) {
    const { tokenIdentifier } = useStoreUserEffect();
    return (
        <TokenContext.Provider value={tokenIdentifier}>
            {children}
        </TokenContext.Provider>
    );
}
