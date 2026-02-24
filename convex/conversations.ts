import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Helper: find user by tokenIdentifier
async function findUserByToken(ctx: any, tokenIdentifier?: string) {
    // Try Convex auth first
    const identity = await ctx.auth.getUserIdentity();
    if (identity) {
        return await ctx.db
            .query("users")
            .withIndex("by_tokenIdentifier", (q: any) =>
                q.eq("tokenIdentifier", identity.tokenIdentifier)
            )
            .unique();
    }

    // Fall back to passed tokenIdentifier
    if (tokenIdentifier) {
        return await ctx.db
            .query("users")
            .withIndex("by_tokenIdentifier", (q: any) =>
                q.eq("tokenIdentifier", tokenIdentifier)
            )
            .unique();
    }

    return null;
}

export const createOrGetConversation = mutation({
    args: {
        otherUserId: v.id("users"),
        currentTokenIdentifier: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const me = await findUserByToken(ctx, args.currentTokenIdentifier);
        if (!me) throw new Error("User not found in DB");

        // Check if a 1-on-1 conversation already exists between these two users
        const myMemberships = await ctx.db
            .query("conversationMembers")
            .withIndex("by_userId", (q) => q.eq("userId", me._id))
            .collect();

        const myConversationIds = myMemberships.map(m => m.conversationId);

        const otherUserMemberships = await ctx.db
            .query("conversationMembers")
            .withIndex("by_userId", (q) => q.eq("userId", args.otherUserId))
            .collect();

        // Intersect to find common conversations
        for (const membership of otherUserMemberships) {
            if (myConversationIds.includes(membership.conversationId)) {
                const conversation = await ctx.db.get(membership.conversationId);
                if (conversation && !conversation.isGroup) {
                    return conversation._id;
                }
            }
        }

        // If no existing 1-on-1 conversation, create a new one
        const newConversationId = await ctx.db.insert("conversations", {
            isGroup: false,
        });

        await ctx.db.insert("conversationMembers", {
            conversationId: newConversationId,
            userId: me._id,
        });

        await ctx.db.insert("conversationMembers", {
            conversationId: newConversationId,
            userId: args.otherUserId,
        });

        return newConversationId;
    },
});

export const createGroup = mutation({
    args: {
        name: v.string(),
        memberIds: v.array(v.id("users")),
        currentTokenIdentifier: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const me = await findUserByToken(ctx, args.currentTokenIdentifier);
        if (!me) throw new Error("User not found in DB");

        const newConversationId = await ctx.db.insert("conversations", {
            isGroup: true,
            name: args.name,
        });

        await ctx.db.insert("conversationMembers", {
            conversationId: newConversationId,
            userId: me._id,
        });

        for (const memberId of args.memberIds) {
            if (memberId !== me._id) {
                await ctx.db.insert("conversationMembers", {
                    conversationId: newConversationId,
                    userId: memberId,
                });
            }
        }

        return newConversationId;
    },
});

export const list = query({
    args: {
        currentTokenIdentifier: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const me = await findUserByToken(ctx, args.currentTokenIdentifier);
        if (!me) return [];

        const memberships = await ctx.db
            .query("conversationMembers")
            .withIndex("by_userId", (q) => q.eq("userId", me._id))
            .collect();

        const conversations = await Promise.all(
            memberships.map(async (m) => {
                const conv = await ctx.db.get(m.conversationId);
                if (!conv) return null;

                let otherUser = null;
                if (!conv.isGroup) {
                    const otherMembership = await ctx.db
                        .query("conversationMembers")
                        .withIndex("by_conversationId", (q) => q.eq("conversationId", conv._id))
                        .filter((q) => q.neq(q.field("userId"), me._id))
                        .first();

                    if (otherMembership) {
                        otherUser = await ctx.db.get(otherMembership.userId);
                    }
                }

                // Get last message for preview
                const lastMessages = await ctx.db
                    .query("messages")
                    .withIndex("by_conversationId", (q) => q.eq("conversationId", conv._id))
                    .order("desc")
                    .take(1);

                const lastMessage = lastMessages[0] || null;
                let lastMessagePreview = null;
                let lastMessageTime = null;

                if (lastMessage) {
                    const sender = await ctx.db.get(lastMessage.senderId);
                    const isMine = lastMessage.senderId === me._id;
                    lastMessagePreview = lastMessage.isDeleted
                        ? "This message was deleted"
                        : `${isMine ? "You" : sender?.name || "Unknown"}: ${lastMessage.content}`;
                    lastMessageTime = lastMessage._creationTime;
                }

                // Get member count for groups
                let memberCount = 0;
                if (conv.isGroup) {
                    const members = await ctx.db
                        .query("conversationMembers")
                        .withIndex("by_conversationId", (q) => q.eq("conversationId", conv._id))
                        .collect();
                    memberCount = members.length;
                }

                return {
                    ...conv,
                    otherUser,
                    lastMessagePreview,
                    lastMessageTime,
                    memberCount,
                };
            })
        );

        // Sort by last message time (most recent first)
        return conversations
            .filter((c) => c !== null)
            .sort((a, b) => (b.lastMessageTime || 0) - (a.lastMessageTime || 0));
    },
});
