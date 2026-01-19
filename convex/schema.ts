import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ============================================
  // USERS & AUTHENTICATION
  // ============================================
  users: defineTable({
    // Clerk integration
    clerkId: v.string(),
    
    // Contact info
    phone: v.string(),
    email: v.optional(v.string()),
    
    // Profile
    displayName: v.string(),
    avatarUrl: v.optional(v.string()),
    avatarStorageId: v.optional(v.id("_storage")),
    bio: v.optional(v.string()),
    
    // User type in the trucking industry
    userType: v.union(
      v.literal("driver"),
      v.literal("company"),
      v.literal("broker"),
      v.literal("shipper")
    ),
    
    // Verification status
    verificationStatus: v.union(
      v.literal("pending"),
      v.literal("in_review"),
      v.literal("verified"),
      v.literal("rejected")
    ),
    verifiedAt: v.optional(v.number()),
    
    // Activity tracking
    isOnline: v.boolean(),
    lastSeenAt: v.number(),
    
    // Timestamps
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_phone", ["phone"])
    .index("by_email", ["email"])
    .index("by_verification_status", ["verificationStatus"])
    .index("by_user_type", ["userType"])
    .searchIndex("search_users", {
      searchField: "displayName",
      filterFields: ["userType", "verificationStatus"],
    }),

  // ============================================
  // VERIFICATION
  // ============================================
  
  // CDL Driver Verification
  driverVerifications: defineTable({
    userId: v.id("users"),
    
    // CDL Information
    cdlNumber: v.string(),
    cdlState: v.string(), // 2-letter state code
    cdlClass: v.optional(v.string()), // A, B, C
    cdlExpiration: v.optional(v.number()), // Unix timestamp
    endorsements: v.optional(v.array(v.string())), // H, N, P, S, T, X
    restrictions: v.optional(v.array(v.string())),
    
    // Driver info from CDL
    legalFirstName: v.optional(v.string()),
    legalLastName: v.optional(v.string()),
    dateOfBirth: v.optional(v.number()),
    
    // Verification documents (stored in Convex file storage)
    cdlFrontImageId: v.optional(v.id("_storage")),
    cdlBackImageId: v.optional(v.id("_storage")),
    selfieImageId: v.optional(v.id("_storage")),
    
    // Verification status
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("verified"),
      v.literal("rejected")
    ),
    rejectionReason: v.optional(v.string()),
    
    // FMCSA verification
    fmcsaVerified: v.boolean(),
    fmcsaVerificationDate: v.optional(v.number()),
    
    // Admin review
    reviewedBy: v.optional(v.id("users")),
    reviewedAt: v.optional(v.number()),
    reviewNotes: v.optional(v.string()),
    
    // Timestamps
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_cdl_number", ["cdlNumber", "cdlState"]),

  // Company/Carrier Verification
  companyVerifications: defineTable({
    userId: v.id("users"),
    
    // Company Information
    companyName: v.string(),
    dbaName: v.optional(v.string()),
    mcNumber: v.optional(v.string()),
    dotNumber: v.optional(v.string()),
    ein: v.optional(v.string()),
    
    // Address
    address: v.optional(v.object({
      street: v.string(),
      city: v.string(),
      state: v.string(),
      zip: v.string(),
      country: v.string(),
    })),
    
    // FMCSA Data (cached from API)
    fmcsaData: v.optional(v.any()),
    authorityStatus: v.optional(v.string()),
    insuranceOnFile: v.optional(v.boolean()),
    safetyRating: v.optional(v.string()),
    totalDrivers: v.optional(v.number()),
    totalPowerUnits: v.optional(v.number()),
    
    // Verification documents
    authorityLetterImageId: v.optional(v.id("_storage")),
    insuranceCertImageId: v.optional(v.id("_storage")),
    w9ImageId: v.optional(v.id("_storage")),
    
    // Status
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("verified"),
      v.literal("rejected")
    ),
    rejectionReason: v.optional(v.string()),
    
    // Admin review
    reviewedBy: v.optional(v.id("users")),
    reviewedAt: v.optional(v.number()),
    reviewNotes: v.optional(v.string()),
    
    // Timestamps
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_mc_number", ["mcNumber"])
    .index("by_dot_number", ["dotNumber"]),

  // ============================================
  // CONVERSATIONS & MESSAGING
  // ============================================
  
  conversations: defineTable({
    // Type of conversation
    type: v.union(
      v.literal("direct"),  // 1:1 chat
      v.literal("group"),   // Group chat
      v.literal("channel")  // Broadcast channel
    ),
    
    // Group/Channel metadata (null for direct)
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    avatarStorageId: v.optional(v.id("_storage")),
    
    // Creator
    createdBy: v.id("users"),
    
    // Last message info (for sorting conversations)
    lastMessageAt: v.optional(v.number()),
    lastMessagePreview: v.optional(v.string()),
    lastMessageSenderId: v.optional(v.id("users")),
    
    // Settings
    isEncrypted: v.boolean(),
    
    // Timestamps
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_last_message", ["lastMessageAt"])
    .index("by_type", ["type"]),

  // Conversation Participants
  conversationParticipants: defineTable({
    conversationId: v.id("conversations"),
    userId: v.id("users"),
    
    // Role in conversation
    role: v.union(
      v.literal("owner"),
      v.literal("admin"),
      v.literal("member"),
      v.literal("readonly")
    ),
    
    // User preferences
    isMuted: v.boolean(),
    mutedUntil: v.optional(v.number()),
    isPinned: v.boolean(),
    isArchived: v.boolean(),
    
    // Read tracking
    lastReadMessageId: v.optional(v.id("messages")),
    lastReadAt: v.optional(v.number()),
    unreadCount: v.number(),
    
    // Timestamps
    joinedAt: v.number(),
    leftAt: v.optional(v.number()),
  })
    .index("by_conversation", ["conversationId"])
    .index("by_user", ["userId"])
    .index("by_user_and_conversation", ["userId", "conversationId"])
    .index("by_user_pinned", ["userId", "isPinned"])
    .index("by_user_archived", ["userId", "isArchived"]),

  // Direct Message Lookup (for quickly finding existing DMs)
  directConversationLookup: defineTable({
    // Sorted array of exactly 2 user IDs
    userIdPair: v.string(), // "userId1_userId2" where id1 < id2
    conversationId: v.id("conversations"),
  }).index("by_user_pair", ["userIdPair"]),

  // Messages
  messages: defineTable({
    conversationId: v.id("conversations"),
    senderId: v.id("users"),
    
    // Content (encrypted if conversation.isEncrypted)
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
    
    // File attachment
    fileStorageId: v.optional(v.id("_storage")),
    fileMetadata: v.optional(v.object({
      name: v.string(),
      size: v.number(),
      mimeType: v.string(),
      width: v.optional(v.number()),
      height: v.optional(v.number()),
      duration: v.optional(v.number()), // For voice messages
    })),
    
    // Location data
    location: v.optional(v.object({
      latitude: v.number(),
      longitude: v.number(),
      address: v.optional(v.string()),
    })),
    
    // Load update data
    loadUpdate: v.optional(v.object({
      loadId: v.string(),
      status: v.string(),
      location: v.optional(v.string()),
      eta: v.optional(v.number()),
    })),
    
    // Reply/Forward
    replyToMessageId: v.optional(v.id("messages")),
    forwardedFromMessageId: v.optional(v.id("messages")),
    
    // Edit/Delete status
    isEdited: v.boolean(),
    editedAt: v.optional(v.number()),
    isDeleted: v.boolean(),
    deletedAt: v.optional(v.number()),
    
    // Timestamp
    createdAt: v.number(),
  })
    .index("by_conversation", ["conversationId", "createdAt"])
    .index("by_sender", ["senderId", "createdAt"])
    .index("by_conversation_deleted", ["conversationId", "isDeleted"]),

  // Message Read Receipts
  messageReadReceipts: defineTable({
    messageId: v.id("messages"),
    userId: v.id("users"),
    readAt: v.number(),
  })
    .index("by_message", ["messageId"])
    .index("by_user", ["userId"]),

  // ============================================
  // CONTACTS & SOCIAL
  // ============================================
  
  contacts: defineTable({
    userId: v.id("users"),
    contactUserId: v.id("users"),
    nickname: v.optional(v.string()),
    isFavorite: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_contact", ["userId", "contactUserId"])
    .index("by_user_favorites", ["userId", "isFavorite"]),

  blockedUsers: defineTable({
    userId: v.id("users"),
    blockedUserId: v.id("users"),
    reason: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_blocked", ["userId", "blockedUserId"]),

  // ============================================
  // PUSH NOTIFICATIONS
  // ============================================
  
  pushTokens: defineTable({
    userId: v.id("users"),
    token: v.string(),
    platform: v.union(
      v.literal("ios"),
      v.literal("android"),
      v.literal("web")
    ),
    deviceId: v.optional(v.string()),
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_token", ["token"]),

  // ============================================
  // TYPING INDICATORS (ephemeral)
  // ============================================
  
  typingIndicators: defineTable({
    conversationId: v.id("conversations"),
    userId: v.id("users"),
    expiresAt: v.number(), // Auto-cleanup after 5 seconds
  })
    .index("by_conversation", ["conversationId"])
    .index("by_expires", ["expiresAt"]),
});

