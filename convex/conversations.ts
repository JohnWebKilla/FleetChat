import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";

// Get all conversations for the current user
export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) return [];

    // Get all participations
    const participations = await ctx.db
      .query("conversationParticipants")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("leftAt"), undefined))
      .collect();

    // Get conversation details for each participation
    const conversations = await Promise.all(
      participations.map(async (participation) => {
        const conversation = await ctx.db.get(participation.conversationId);
        if (!conversation) return null;

        // For direct messages, get the other user's info
        let displayInfo = {
          name: conversation.name,
          avatarUrl: conversation.avatarUrl,
        };

        if (conversation.type === "direct") {
          // Get other participant
          const otherParticipant = await ctx.db
            .query("conversationParticipants")
            .withIndex("by_conversation", (q) =>
              q.eq("conversationId", conversation._id)
            )
            .filter((q) => q.neq(q.field("userId"), user._id))
            .first();

          if (otherParticipant) {
            const otherUser = await ctx.db.get(otherParticipant.userId);
            if (otherUser) {
              displayInfo = {
                name: otherUser.displayName,
                avatarUrl: otherUser.avatarUrl,
              };
            }
          }
        }

        // Get last message sender name
        let lastMessageSenderName: string | undefined;
        if (conversation.lastMessageSenderId) {
          const sender = await ctx.db.get(conversation.lastMessageSenderId);
          lastMessageSenderName = sender?.displayName;
        }

        return {
          ...conversation,
          ...displayInfo,
          participation: {
            isMuted: participation.isMuted,
            isPinned: participation.isPinned,
            isArchived: participation.isArchived,
            unreadCount: participation.unreadCount,
            role: participation.role,
          },
          lastMessageSenderName,
        };
      })
    );

    // Filter out nulls and sort by pinned first, then last message time
    return conversations
      .filter((c): c is NonNullable<typeof c> => c !== null)
      .sort((a, b) => {
        // Pinned first
        if (a.participation.isPinned && !b.participation.isPinned) return -1;
        if (!a.participation.isPinned && b.participation.isPinned) return 1;
        // Then by last message time
        return (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0);
      });
  },
});

// Get a single conversation
export const get = query({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    // Check if user is participant
    const participation = await ctx.db
      .query("conversationParticipants")
      .withIndex("by_user_and_conversation", (q) =>
        q.eq("userId", user._id).eq("conversationId", args.conversationId)
      )
      .first();

    if (!participation || participation.leftAt) {
      throw new Error("Not a participant");
    }

    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation) throw new Error("Conversation not found");

    // Get all participants
    const participantRecords = await ctx.db
      .query("conversationParticipants")
      .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
      .filter((q) => q.eq(q.field("leftAt"), undefined))
      .collect();

    const participants = await Promise.all(
      participantRecords.map(async (p) => {
        const u = await ctx.db.get(p.userId);
        return u
          ? {
              id: u._id,
              displayName: u.displayName,
              avatarUrl: u.avatarUrl,
              role: p.role,
              isOnline: u.isOnline,
            }
          : null;
      })
    );

    return {
      ...conversation,
      participants: participants.filter((p): p is NonNullable<typeof p> => p !== null),
      myRole: participation.role,
    };
  },
});

// Create or get direct message conversation
export const getOrCreateDirect = mutation({
  args: {
    otherUserId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    if (user._id === args.otherUserId) {
      throw new Error("Cannot start conversation with yourself");
    }

    // Check if other user exists and is verified
    const otherUser = await ctx.db.get(args.otherUserId);
    if (!otherUser) throw new Error("User not found");

    // Check if blocked
    const blocked = await ctx.db
      .query("blockedUsers")
      .withIndex("by_user_and_blocked", (q) =>
        q.eq("userId", args.otherUserId).eq("blockedUserId", user._id)
      )
      .first();

    if (blocked) throw new Error("Cannot message this user");

    // Create sorted user ID pair for lookup
    const userIdPair =
      user._id < args.otherUserId
        ? `${user._id}_${args.otherUserId}`
        : `${args.otherUserId}_${user._id}`;

    // Check if conversation already exists
    const existing = await ctx.db
      .query("directConversationLookup")
      .withIndex("by_user_pair", (q) => q.eq("userIdPair", userIdPair))
      .first();

    if (existing) {
      return existing.conversationId;
    }

    const now = Date.now();

    // Create new conversation
    const conversationId = await ctx.db.insert("conversations", {
      type: "direct",
      createdBy: user._id,
      isEncrypted: true,
      createdAt: now,
      updatedAt: now,
    });

    // Add participants
    await ctx.db.insert("conversationParticipants", {
      conversationId,
      userId: user._id,
      role: "member",
      isMuted: false,
      isPinned: false,
      isArchived: false,
      unreadCount: 0,
      joinedAt: now,
    });

    await ctx.db.insert("conversationParticipants", {
      conversationId,
      userId: args.otherUserId,
      role: "member",
      isMuted: false,
      isPinned: false,
      isArchived: false,
      unreadCount: 0,
      joinedAt: now,
    });

    // Create lookup entry
    await ctx.db.insert("directConversationLookup", {
      userIdPair,
      conversationId,
    });

    return conversationId;
  },
});

// Create a group conversation
export const createGroup = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    memberIds: v.array(v.id("users")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    if (user.verificationStatus !== "verified") {
      throw new Error("You must be verified to create groups");
    }

    const now = Date.now();

    // Create conversation
    const conversationId = await ctx.db.insert("conversations", {
      type: "group",
      name: args.name,
      description: args.description,
      createdBy: user._id,
      isEncrypted: true,
      createdAt: now,
      updatedAt: now,
    });

    // Add creator as owner
    await ctx.db.insert("conversationParticipants", {
      conversationId,
      userId: user._id,
      role: "owner",
      isMuted: false,
      isPinned: false,
      isArchived: false,
      unreadCount: 0,
      joinedAt: now,
    });

    // Add other members
    for (const memberId of args.memberIds) {
      if (memberId !== user._id) {
        await ctx.db.insert("conversationParticipants", {
          conversationId,
          userId: memberId,
          role: "member",
          isMuted: false,
          isPinned: false,
          isArchived: false,
          unreadCount: 0,
          joinedAt: now,
        });
      }
    }

    // Add system message
    await ctx.db.insert("messages", {
      conversationId,
      senderId: user._id,
      content: `${user.displayName} created the group "${args.name}"`,
      contentType: "system",
      isEdited: false,
      isDeleted: false,
      createdAt: now,
    });

    return conversationId;
  },
});

// Update conversation settings
export const updateSettings = mutation({
  args: {
    conversationId: v.id("conversations"),
    isMuted: v.optional(v.boolean()),
    isPinned: v.optional(v.boolean()),
    isArchived: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    const participation = await ctx.db
      .query("conversationParticipants")
      .withIndex("by_user_and_conversation", (q) =>
        q.eq("userId", user._id).eq("conversationId", args.conversationId)
      )
      .first();

    if (!participation) throw new Error("Not a participant");

    const updates: Partial<{
      isMuted: boolean;
      isPinned: boolean;
      isArchived: boolean;
    }> = {};

    if (args.isMuted !== undefined) updates.isMuted = args.isMuted;
    if (args.isPinned !== undefined) updates.isPinned = args.isPinned;
    if (args.isArchived !== undefined) updates.isArchived = args.isArchived;

    await ctx.db.patch(participation._id, updates);
  },
});

