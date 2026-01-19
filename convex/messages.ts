import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";

// Get messages for a conversation
export const list = query({
  args: {
    conversationId: v.id("conversations"),
    limit: v.optional(v.number()),
    cursor: v.optional(v.id("messages")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const limit = args.limit ?? 50;

    // Check if user is participant
    const participant = await ctx.db
      .query("conversationParticipants")
      .withIndex("by_user_and_conversation", (q) =>
        q.eq("userId", identity.subject as Id<"users">).eq("conversationId", args.conversationId)
      )
      .first();

    if (!participant) throw new Error("Not a participant in this conversation");

    // Get messages
    let messagesQuery = ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
      .order("desc");

    const messages = await messagesQuery.take(limit);

    // Get sender info for each message
    const messagesWithSenders = await Promise.all(
      messages.map(async (message) => {
        const sender = await ctx.db.get(message.senderId);
        return {
          ...message,
          sender: sender
            ? {
                id: sender._id,
                displayName: sender.displayName,
                avatarUrl: sender.avatarUrl,
              }
            : null,
        };
      })
    );

    return messagesWithSenders.reverse();
  },
});

// Send a message
export const send = mutation({
  args: {
    conversationId: v.id("conversations"),
    content: v.string(),
    contentType: v.union(
      v.literal("text"),
      v.literal("image"),
      v.literal("file"),
      v.literal("voice"),
      v.literal("location"),
      v.literal("load_update"),
      v.literal("system")
    ),
    fileStorageId: v.optional(v.id("_storage")),
    fileMetadata: v.optional(
      v.object({
        name: v.string(),
        size: v.number(),
        mimeType: v.string(),
        width: v.optional(v.number()),
        height: v.optional(v.number()),
        duration: v.optional(v.number()),
      })
    ),
    location: v.optional(
      v.object({
        latitude: v.number(),
        longitude: v.number(),
        address: v.optional(v.string()),
      })
    ),
    loadUpdate: v.optional(
      v.object({
        loadId: v.string(),
        status: v.string(),
        location: v.optional(v.string()),
        eta: v.optional(v.number()),
      })
    ),
    replyToMessageId: v.optional(v.id("messages")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    // Get user from database
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    // Check if user is verified
    if (user.verificationStatus !== "verified") {
      throw new Error("You must be verified to send messages");
    }

    // Check if user is participant
    const participant = await ctx.db
      .query("conversationParticipants")
      .withIndex("by_user_and_conversation", (q) =>
        q.eq("userId", user._id).eq("conversationId", args.conversationId)
      )
      .first();

    if (!participant || participant.leftAt) {
      throw new Error("Not a participant in this conversation");
    }

    const now = Date.now();

    // Create the message
    const messageId = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      senderId: user._id,
      content: args.content,
      contentType: args.contentType,
      fileStorageId: args.fileStorageId,
      fileMetadata: args.fileMetadata,
      location: args.location,
      loadUpdate: args.loadUpdate,
      replyToMessageId: args.replyToMessageId,
      isEdited: false,
      isDeleted: false,
      createdAt: now,
    });

    // Update conversation's last message
    const preview =
      args.contentType === "text"
        ? args.content.slice(0, 100)
        : `[${args.contentType}]`;

    await ctx.db.patch(args.conversationId, {
      lastMessageAt: now,
      lastMessagePreview: preview,
      lastMessageSenderId: user._id,
      updatedAt: now,
    });

    // Update unread counts for other participants
    const participants = await ctx.db
      .query("conversationParticipants")
      .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
      .collect();

    for (const p of participants) {
      if (p.userId !== user._id && !p.leftAt) {
        await ctx.db.patch(p._id, {
          unreadCount: p.unreadCount + 1,
        });
      }
    }

    return messageId;
  },
});

// Mark messages as read
export const markAsRead = mutation({
  args: {
    conversationId: v.id("conversations"),
    messageId: v.id("messages"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    // Get participant record
    const participant = await ctx.db
      .query("conversationParticipants")
      .withIndex("by_user_and_conversation", (q) =>
        q.eq("userId", user._id).eq("conversationId", args.conversationId)
      )
      .first();

    if (!participant) throw new Error("Not a participant");

    const now = Date.now();

    // Update participant's last read
    await ctx.db.patch(participant._id, {
      lastReadMessageId: args.messageId,
      lastReadAt: now,
      unreadCount: 0,
    });

    // Create read receipt
    const existingReceipt = await ctx.db
      .query("messageReadReceipts")
      .withIndex("by_message", (q) => q.eq("messageId", args.messageId))
      .filter((q) => q.eq(q.field("userId"), user._id))
      .first();

    if (!existingReceipt) {
      await ctx.db.insert("messageReadReceipts", {
        messageId: args.messageId,
        userId: user._id,
        readAt: now,
      });
    }
  },
});

// Delete a message (soft delete)
export const deleteMessage = mutation({
  args: {
    messageId: v.id("messages"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    // Only sender can delete their message
    if (message.senderId !== user._id) {
      throw new Error("Can only delete your own messages");
    }

    await ctx.db.patch(args.messageId, {
      isDeleted: true,
      deletedAt: Date.now(),
      content: "[Message deleted]",
    });
  },
});

// Edit a message
export const editMessage = mutation({
  args: {
    messageId: v.id("messages"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    // Only sender can edit their message
    if (message.senderId !== user._id) {
      throw new Error("Can only edit your own messages");
    }

    // Can only edit text messages
    if (message.contentType !== "text") {
      throw new Error("Can only edit text messages");
    }

    await ctx.db.patch(args.messageId, {
      content: args.content,
      isEdited: true,
      editedAt: Date.now(),
    });
  },
});

