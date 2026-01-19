import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";

// Get current user
export const me = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    return user;
  },
});

// Get user by ID
export const get = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) return null;

    // Return public profile info only
    return {
      id: user._id,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      userType: user.userType,
      verificationStatus: user.verificationStatus,
      isOnline: user.isOnline,
      lastSeenAt: user.lastSeenAt,
    };
  },
});

// Create or update user after Clerk authentication
export const createOrUpdate = mutation({
  args: {
    clerkId: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    displayName: v.string(),
    avatarUrl: v.optional(v.string()),
    userType: v.union(
      v.literal("driver"),
      v.literal("company"),
      v.literal("broker"),
      v.literal("shipper")
    ),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Check if user already exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (existingUser) {
      // Update existing user
      await ctx.db.patch(existingUser._id, {
        phone: args.phone,
        email: args.email,
        displayName: args.displayName,
        avatarUrl: args.avatarUrl,
        updatedAt: now,
      });
      return existingUser._id;
    }

    // Create new user
    const userId = await ctx.db.insert("users", {
      clerkId: args.clerkId,
      phone: args.phone,
      email: args.email,
      displayName: args.displayName,
      avatarUrl: args.avatarUrl,
      userType: args.userType,
      verificationStatus: "pending",
      isOnline: true,
      lastSeenAt: now,
      createdAt: now,
      updatedAt: now,
    });

    return userId;
  },
});

// Update user profile
export const updateProfile = mutation({
  args: {
    displayName: v.optional(v.string()),
    bio: v.optional(v.string()),
    avatarStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    const updates: Record<string, unknown> = {
      updatedAt: Date.now(),
    };

    if (args.displayName !== undefined) updates.displayName = args.displayName;
    if (args.bio !== undefined) updates.bio = args.bio;
    if (args.avatarStorageId !== undefined) {
      updates.avatarStorageId = args.avatarStorageId;
      // Get URL for the storage
      const url = await ctx.storage.getUrl(args.avatarStorageId);
      updates.avatarUrl = url;
    }

    await ctx.db.patch(user._id, updates);
  },
});

// Update online status
export const updatePresence = mutation({
  args: {
    isOnline: v.boolean(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) return;

    await ctx.db.patch(user._id, {
      isOnline: args.isOnline,
      lastSeenAt: Date.now(),
    });
  },
});

// Search users
export const search = query({
  args: {
    query: v.string(),
    userType: v.optional(
      v.union(
        v.literal("driver"),
        v.literal("company"),
        v.literal("broker"),
        v.literal("shipper")
      )
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    let searchQuery = ctx.db
      .query("users")
      .withSearchIndex("search_users", (q) => {
        let search = q.search("displayName", args.query);
        if (args.userType) {
          search = search.eq("userType", args.userType);
        }
        return search.eq("verificationStatus", "verified");
      });

    const users = await searchQuery.take(20);

    return users.map((user) => ({
      id: user._id,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      userType: user.userType,
      verificationStatus: user.verificationStatus,
    }));
  },
});

// Get contacts
export const getContacts = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    const contacts = await ctx.db
      .query("contacts")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const contactsWithDetails = await Promise.all(
      contacts.map(async (contact) => {
        const contactUser = await ctx.db.get(contact.contactUserId);
        return contactUser
          ? {
              id: contact._id,
              userId: contactUser._id,
              displayName: contact.nickname || contactUser.displayName,
              avatarUrl: contactUser.avatarUrl,
              userType: contactUser.userType,
              verificationStatus: contactUser.verificationStatus,
              isOnline: contactUser.isOnline,
              isFavorite: contact.isFavorite,
            }
          : null;
      })
    );

    return contactsWithDetails.filter((c): c is NonNullable<typeof c> => c !== null);
  },
});

// Add contact
export const addContact = mutation({
  args: {
    contactUserId: v.id("users"),
    nickname: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    // Check if already a contact
    const existing = await ctx.db
      .query("contacts")
      .withIndex("by_user_and_contact", (q) =>
        q.eq("userId", user._id).eq("contactUserId", args.contactUserId)
      )
      .first();

    if (existing) throw new Error("Already a contact");

    await ctx.db.insert("contacts", {
      userId: user._id,
      contactUserId: args.contactUserId,
      nickname: args.nickname,
      isFavorite: false,
      createdAt: Date.now(),
    });
  },
});

// Block user
export const blockUser = mutation({
  args: {
    blockedUserId: v.id("users"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    // Check if already blocked
    const existing = await ctx.db
      .query("blockedUsers")
      .withIndex("by_user_and_blocked", (q) =>
        q.eq("userId", user._id).eq("blockedUserId", args.blockedUserId)
      )
      .first();

    if (existing) return;

    await ctx.db.insert("blockedUsers", {
      userId: user._id,
      blockedUserId: args.blockedUserId,
      reason: args.reason,
      createdAt: Date.now(),
    });

    // Remove from contacts if exists
    const contact = await ctx.db
      .query("contacts")
      .withIndex("by_user_and_contact", (q) =>
        q.eq("userId", user._id).eq("contactUserId", args.blockedUserId)
      )
      .first();

    if (contact) {
      await ctx.db.delete(contact._id);
    }
  },
});

