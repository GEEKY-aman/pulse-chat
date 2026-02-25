import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const setTyping = mutation({
    args: {
        conversationId: v.id("conversations"),
        isTyping: v.boolean(),
        currentTokenIdentifier: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        let user = null;
        const identity = await ctx.auth.getUserIdentity();
        if (identity) {
            user = await ctx.db
                .query("users")
                .withIndex("by_tokenIdentifier", (q) =>
                    q.eq("tokenIdentifier", identity.tokenIdentifier)
                )
                .unique();
        } else if (args.currentTokenIdentifier) {
            user = await ctx.db
                .query("users")
                .withIndex("by_tokenIdentifier", (q) =>
                    q.eq("tokenIdentifier", args.currentTokenIdentifier!)
                )
                .unique();
        }

        if (!user) throw new Error("User not found");

        const existingIndicator = await ctx.db
            .query("typingIndicators")
            .withIndex("by_conversationId_userId", (q) =>
                q.eq("conversationId", args.conversationId).eq("userId", user._id)
            )
            .unique();

        if (existingIndicator) {
            await ctx.db.patch(existingIndicator._id, {
                isTyping: args.isTyping,
                updatedAt: Date.now(),
            });
        } else {
            await ctx.db.insert("typingIndicators", {
                conversationId: args.conversationId,
                userId: user._id,
                isTyping: args.isTyping,
                updatedAt: Date.now(),
            });
        }
    },
});

export const getActiveTyping = query({
    args: {
        conversationId: v.id("conversations"),
        currentTokenIdentifier: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        let myId = null;
        const identity = await ctx.auth.getUserIdentity();
        if (identity) {
            const me = await ctx.db
                .query("users")
                .withIndex("by_tokenIdentifier", (q) =>
                    q.eq("tokenIdentifier", identity.tokenIdentifier)
                )
                .unique();
            myId = me?._id;
        } else if (args.currentTokenIdentifier) {
            const me = await ctx.db
                .query("users")
                .withIndex("by_tokenIdentifier", (q) =>
                    q.eq("tokenIdentifier", args.currentTokenIdentifier!)
                )
                .unique();
            myId = me?._id;
        }

        if (!myId) return [];

        const activeIndicators = await ctx.db
            .query("typingIndicators")
            .withIndex("by_conversationId", (q) => q.eq("conversationId", args.conversationId))
            .filter((q) => q.eq(q.field("isTyping"), true))
            .collect();

        const now = Date.now();
        const otherActiveTypers = activeIndicators.filter(
            (ind) => ind.userId !== myId && now - ind.updatedAt < 5000
        );

        return await Promise.all(
            otherActiveTypers.map(async (ind) => {
                const user = await ctx.db.get(ind.userId);
                return user?.name || "Someone";
            })
        );
    },
});
