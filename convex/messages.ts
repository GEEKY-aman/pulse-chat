import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getMessages = query({
    args: {
        conversationId: v.id("conversations"),
        currentTokenIdentifier: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        // Find current user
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

        const messages = await ctx.db
            .query("messages")
            .withIndex("by_conversationId", (q) =>
                q.eq("conversationId", args.conversationId)
            )
            .collect();

        // Enrich messages with sender info and reactions
        return await Promise.all(
            messages.map(async (msg) => {
                const sender = await ctx.db.get(msg.senderId);
                const reactions = await ctx.db
                    .query("reactions")
                    .withIndex("by_messageId", (q) => q.eq("messageId", msg._id))
                    .collect();

                return {
                    ...msg,
                    senderName: sender?.name || "Unknown",
                    senderImage: sender?.image || "",
                    isMyMessage: myId ? msg.senderId === myId : false,
                    reactions,
                };
            })
        );
    },
});

export const send = mutation({
    args: {
        conversationId: v.id("conversations"),
        content: v.string(),
        currentTokenIdentifier: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        // Try Convex auth first, fall back to passed tokenIdentifier
        let sender = null;
        const identity = await ctx.auth.getUserIdentity();
        if (identity) {
            sender = await ctx.db
                .query("users")
                .withIndex("by_tokenIdentifier", (q) =>
                    q.eq("tokenIdentifier", identity.tokenIdentifier)
                )
                .unique();
        } else if (args.currentTokenIdentifier) {
            sender = await ctx.db
                .query("users")
                .withIndex("by_tokenIdentifier", (q) =>
                    q.eq("tokenIdentifier", args.currentTokenIdentifier!)
                )
                .unique();
        }

        if (!sender) {
            throw new Error("User not found");
        }

        // Verify user is a member of the conversation
        const isMember = await ctx.db
            .query("conversationMembers")
            .withIndex("by_conversationId_userId", (q) =>
                q.eq("conversationId", args.conversationId).eq("userId", sender._id)
            )
            .unique();

        if (!isMember) {
            throw new Error("User is not a member of this conversation");
        }

        const messageId = await ctx.db.insert("messages", {
            conversationId: args.conversationId,
            senderId: sender._id,
            content: args.content,
            isDeleted: false,
        });

        // Update conversation last message id
        await ctx.db.patch(args.conversationId, {
            lastMessageId: messageId,
        });

        // Mark sender as having read this message
        await ctx.db.patch(isMember._id, {
            lastReadMessageId: messageId,
        });

        return messageId;
    },
});

export const remove = mutation({
    args: {
        messageId: v.id("messages"),
        currentTokenIdentifier: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        let sender = null;
        const identity = await ctx.auth.getUserIdentity();
        if (identity) {
            sender = await ctx.db
                .query("users")
                .withIndex("by_tokenIdentifier", (q) =>
                    q.eq("tokenIdentifier", identity.tokenIdentifier)
                )
                .unique();
        } else if (args.currentTokenIdentifier) {
            sender = await ctx.db
                .query("users")
                .withIndex("by_tokenIdentifier", (q) =>
                    q.eq("tokenIdentifier", args.currentTokenIdentifier!)
                )
                .unique();
        }

        if (!sender) {
            throw new Error("User not found");
        }

        const message = await ctx.db.get(args.messageId);
        if (!message) {
            throw new Error("Message not found");
        }

        if (message.senderId !== sender._id) {
            throw new Error("Unauthorized: can only delete your own messages");
        }

        // Soft delete
        await ctx.db.patch(args.messageId, {
            isDeleted: true,
            content: "This message was deleted.",
        });
    },
});
