import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Store or update a user profile. Accepts user data as args.
// In local dev, Convex auth may not validate Clerk JWTs,
// so we accept the tokenIdentifier as an argument.
export const store = mutation({
    args: {
        tokenIdentifier: v.string(),
        name: v.string(),
        email: v.string(),
        image: v.string(),
    },
    handler: async (ctx, args) => {
        // Check if we've already stored this identity before.
        const user = await ctx.db
            .query("users")
            .withIndex("by_tokenIdentifier", (q) =>
                q.eq("tokenIdentifier", args.tokenIdentifier)
            )
            .unique();

        if (user !== null) {
            // If we've seen this identity before but the name/email/image has changed, update it.
            if (
                user.name !== args.name ||
                user.email !== args.email ||
                user.image !== args.image
            ) {
                await ctx.db.patch(user._id, {
                    name: args.name,
                    email: args.email,
                    image: args.image,
                });
            }
            return user._id;
        }

        // If it's a new identity, create a new `User`.
        return await ctx.db.insert("users", {
            tokenIdentifier: args.tokenIdentifier,
            name: args.name,
            email: args.email,
            image: args.image,
            isOnline: true,
            lastSeen: Date.now(),
        });
    },
});

export const webhookStore = mutation({
    args: {
        tokenIdentifier: v.string(),
        name: v.string(),
        email: v.string(),
        image: v.string(),
    },
    handler: async (ctx, args) => {
        const user = await ctx.db
            .query("users")
            .withIndex("by_tokenIdentifier", (q) =>
                q.eq("tokenIdentifier", args.tokenIdentifier)
            )
            .unique();

        if (user !== null) {
            await ctx.db.patch(user._id, {
                name: args.name,
                email: args.email,
                image: args.image,
            });
            return user._id;
        }

        return await ctx.db.insert("users", {
            tokenIdentifier: args.tokenIdentifier,
            name: args.name,
            email: args.email,
            image: args.image,
            isOnline: true,
            lastSeen: Date.now(),
        });
    },
});

export const setOnlineStatus = mutation({
    args: {
        tokenIdentifier: v.string(),
        isOnline: v.boolean(),
    },
    handler: async (ctx, args) => {
        const user = await ctx.db
            .query("users")
            .withIndex("by_tokenIdentifier", (q) =>
                q.eq("tokenIdentifier", args.tokenIdentifier)
            )
            .unique();

        if (user !== null) {
            await ctx.db.patch(user._id, {
                isOnline: args.isOnline,
                lastSeen: Date.now(),
            });
        }
    },
});

export const list = query({
    args: {
        currentTokenIdentifier: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        // Try Convex auth first, fall back to passed arg
        let tokenIdentifier = args.currentTokenIdentifier;

        const identity = await ctx.auth.getUserIdentity();
        if (identity) {
            tokenIdentifier = identity.tokenIdentifier;
        }

        if (!tokenIdentifier) {
            return [];
        }

        // Return all users except the current one
        const users = await ctx.db
            .query("users")
            .filter((q) => q.neq(q.field("tokenIdentifier"), tokenIdentifier))
            .collect();

        return users;
    },
});
