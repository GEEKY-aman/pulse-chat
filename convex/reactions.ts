import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const toggle = mutation({
    args: {
        messageId: v.id("messages"),
        emoji: v.string(),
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

        // Check if reaction already exists
        const existing = await ctx.db
            .query("reactions")
            .withIndex("by_messageId", (q) => q.eq("messageId", args.messageId))
            .filter((q) => q.eq(q.field("userId"), user._id))
            .filter((q) => q.eq(q.field("emoji"), args.emoji))
            .first();

        if (existing) {
            await ctx.db.delete(existing._id);
        } else {
            await ctx.db.insert("reactions", {
                messageId: args.messageId,
                userId: user._id,
                emoji: args.emoji,
            });
        }
    },
});
