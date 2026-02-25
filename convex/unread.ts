import { query } from "./_generated/server";
import { v } from "convex/values";

export const getUnreadCounts = query({
    args: {
        currentTokenIdentifier: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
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

        if (!me) return {};

        const myMemberships = await ctx.db
            .query("conversationMembers")
            .withIndex("by_userId", (q) => q.eq("userId", me._id))
            .collect();

        const counts: Record<string, number> = {};

        for (const membership of myMemberships) {
            if (!membership.lastReadMessageId) {
                const allMessagesCount = (await ctx.db
                    .query("messages")
                    .withIndex("by_conversationId", (q) =>
                        q.eq("conversationId", membership.conversationId)
                    )
                    .collect()).length;

                counts[membership.conversationId] = allMessagesCount;
            } else {
                const lastReadMsg = await ctx.db.get(membership.lastReadMessageId);
                if (lastReadMsg) {
                    const unreadCount = (await ctx.db
                        .query("messages")
                        .withIndex("by_conversationId", (q) =>
                            q.eq("conversationId", membership.conversationId)
                        )
                        .filter((q) => q.gt(q.field("_creationTime"), lastReadMsg._creationTime))
                        .collect()).length;

                    counts[membership.conversationId] = unreadCount;
                }
            }
        }

        return counts;
    },
});
