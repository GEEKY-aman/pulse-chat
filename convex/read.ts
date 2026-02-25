import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const markAsRead = mutation({
    args: {
        conversationId: v.id("conversations"),
        currentTokenIdentifier: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        // Find current user
        let me = null;
        const identity = await ctx.auth.getUserIdentity();
        if (identity) {
            me = await ctx.db
                .query("users")
                .withIndex("by_tokenIdentifier", (q) =>
                    q.eq("tokenIdentifier", identity.tokenIdentifier)
                )
                .unique();
        } else if (args.currentTokenIdentifier) {
            me = await ctx.db
                .query("users")
                .withIndex("by_tokenIdentifier", (q) =>
                    q.eq("tokenIdentifier", args.currentTokenIdentifier!)
                )
                .unique();
        }

        if (!me) return;

        // Get the latest message in this conversation
        const lastMessages = await ctx.db
            .query("messages")
            .withIndex("by_conversationId", (q) =>
                q.eq("conversationId", args.conversationId)
            )
            .order("desc")
            .take(1);

        if (lastMessages.length === 0) return;

        const latestMessage = lastMessages[0];

        // Update the membership's lastReadMessageId
        const membership = await ctx.db
            .query("conversationMembers")
            .withIndex("by_conversationId_userId", (q) =>
                q.eq("conversationId", args.conversationId).eq("userId", me._id)
            )
            .unique();

        if (membership) {
            await ctx.db.patch(membership._id, {
                lastReadMessageId: latestMessage._id,
            });
        }
    },
});
