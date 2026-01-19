import { v } from "convex/values";
import { mutation, query, action, internalQuery, internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { Id, Doc } from "./_generated/dataModel";

// Type for push token
type PushToken = Doc<"pushTokens">;

// Type for conversation participant
type Participant = Doc<"conversationParticipants">;

// Register push token
export const registerPushToken = mutation({
  args: {
    token: v.string(),
    platform: v.union(v.literal("ios"), v.literal("android"), v.literal("web")),
    deviceId: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<Id<"pushTokens">> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    const now = Date.now();

    // Check if token already exists
    const existing = await ctx.db
      .query("pushTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (existing) {
      // Update existing token
      await ctx.db.patch(existing._id, {
        userId: user._id,
        platform: args.platform,
        deviceId: args.deviceId,
        isActive: true,
        updatedAt: now,
      });
      return existing._id;
    }

    // Create new token
    return await ctx.db.insert("pushTokens", {
      userId: user._id,
      token: args.token,
      platform: args.platform,
      deviceId: args.deviceId,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Unregister push token (on logout)
export const unregisterPushToken = mutation({
  args: {
    token: v.string(),
  },
  handler: async (ctx, args): Promise<void> => {
    const existing = await ctx.db
      .query("pushTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        isActive: false,
        updatedAt: Date.now(),
      });
    }
  },
});

// Get user's push tokens (internal)
export const getUserTokens = internalQuery({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args): Promise<PushToken[]> => {
    return await ctx.db
      .query("pushTokens")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
  },
});

// Internal: Send push notification via Expo
export const sendPushNotification = internalAction({
  args: {
    userId: v.id("users"),
    title: v.string(),
    body: v.string(),
    data: v.optional(v.any()),
  },
  handler: async (ctx, args): Promise<{ sent: number; result?: unknown; error?: string }> => {
    // Get user's push tokens
    const tokens: PushToken[] = await ctx.runQuery(internal.notifications.getUserTokens, {
      userId: args.userId,
    });

    if (tokens.length === 0) return { sent: 0 };

    // Prepare messages for Expo Push API
    const messages = tokens.map((t: PushToken) => ({
      to: t.token,
      sound: "default" as const,
      title: args.title,
      body: args.body,
      data: args.data || {},
    }));

    // Send to Expo Push API
    try {
      const response = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Accept-encoding": "gzip, deflate",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(messages),
      });

      const result = await response.json();
      return { sent: messages.length, result };
    } catch (error) {
      console.error("Failed to send push notification:", error);
      return { sent: 0, error: String(error) };
    }
  },
});

// Send notification for new message
export const notifyNewMessage = action({
  args: {
    conversationId: v.id("conversations"),
    messageId: v.id("messages"),
    senderId: v.id("users"),
    senderName: v.string(),
    content: v.string(),
    contentType: v.string(),
  },
  handler: async (ctx, args): Promise<{ notified: number }> => {
    // Get conversation participants (except sender)
    const participants: Participant[] = await ctx.runQuery(
      internal.notifications.getConversationParticipants,
      { conversationId: args.conversationId, excludeUserId: args.senderId }
    );

    // Prepare notification content
    let body = args.content;
    if (args.contentType === "image") body = "📷 Sent an image";
    else if (args.contentType === "file") body = "📎 Sent a file";
    else if (args.contentType === "voice") body = "🎤 Sent a voice message";
    else if (args.contentType === "location") body = "📍 Shared location";
    else if (args.contentType === "load_update") body = "🚚 Load update";

    // Truncate long messages
    if (body.length > 100) body = body.slice(0, 100) + "...";

    // Send to each participant
    const results = await Promise.all(
      participants.map((p: Participant) =>
        ctx.runAction(internal.notifications.sendPushNotification, {
          userId: p.userId,
          title: args.senderName,
          body,
          data: {
            type: "new_message",
            conversationId: args.conversationId,
            messageId: args.messageId,
          },
        })
      )
    );

    return { notified: results.length };
  },
});

// Internal query to get participants
export const getConversationParticipants = internalQuery({
  args: {
    conversationId: v.id("conversations"),
    excludeUserId: v.id("users"),
  },
  handler: async (ctx, args): Promise<Participant[]> => {
    return await ctx.db
      .query("conversationParticipants")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .filter((q) =>
        q.and(
          q.neq(q.field("userId"), args.excludeUserId),
          q.eq(q.field("leftAt"), undefined),
          q.eq(q.field("isMuted"), false)
        )
      )
      .collect();
  },
});
