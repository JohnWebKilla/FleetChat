# FleetChat Tech Stack v2: Convex + Next.js + Expo

## Why This Stack is Perfect for FleetChat

### The "Ship Fast" Stack

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         FLEETCHAT ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────────────────┐    │
│   │   Expo      │    │   Next.js   │    │   Tauri (Desktop)       │    │
│   │   (Mobile)  │    │   (Web)     │    │   Windows + Mac         │    │
│   │ iOS+Android │    │   + PWA     │    │                         │    │
│   └──────┬──────┘    └──────┬──────┘    └───────────┬─────────────┘    │
│          │                  │                       │                   │
│          └──────────────────┼───────────────────────┘                   │
│                             │                                           │
│                    ┌────────▼────────┐                                  │
│                    │    CONVEX       │                                  │
│                    │  ┌───────────┐  │                                  │
│                    │  │ Real-time │  │                                  │
│                    │  │ Database  │  │                                  │
│                    │  └───────────┘  │                                  │
│                    │  ┌───────────┐  │                                  │
│                    │  │ Serverless│  │                                  │
│                    │  │ Functions │  │                                  │
│                    │  └───────────┘  │                                  │
│                    │  ┌───────────┐  │                                  │
│                    │  │   Auth    │  │                                  │
│                    │  └───────────┘  │                                  │
│                    │  ┌───────────┐  │                                  │
│                    │  │File Store │  │                                  │
│                    │  └───────────┘  │                                  │
│                    │  ┌───────────┐  │                                  │
│                    │  │ Scheduled │  │                                  │
│                    │  │   Jobs    │  │                                  │
│                    │  └───────────┘  │                                  │
│                    └─────────────────┘                                  │
│                             │                                           │
│              ┌──────────────┼──────────────┐                           │
│              │              │              │                            │
│      ┌───────▼──────┐ ┌─────▼─────┐ ┌─────▼──────┐                     │
│      │ External APIs│ │   Clerk   │ │ AI APIs    │                     │
│      │ (FMCSA, etc) │ │ (Auth)    │ │ (OpenAI)   │                     │
│      └──────────────┘ └───────────┘ └────────────┘                     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Stack Comparison: Original vs New

| Aspect | Original Stack | Convex Stack | Winner |
|--------|---------------|--------------|--------|
| **Time to MVP** | 6-8 months | 2-3 months | ✅ Convex |
| **Infrastructure** | Kubernetes, multiple DBs | Zero (managed) | ✅ Convex |
| **Real-time sync** | Custom WebSocket + Redis | Built-in | ✅ Convex |
| **DevOps needed** | Yes (dedicated engineer) | Minimal | ✅ Convex |
| **Initial cost** | $15-50K/month infra | ~$0-500/month | ✅ Convex |
| **Type safety** | Manual sync | End-to-end automatic | ✅ Convex |
| **Scale ceiling** | Unlimited (custom) | Very high (managed) | Tie |
| **Vendor lock-in** | None | Some | Original |
| **E2E Encryption** | Full control | Client-side + Convex | Original |
| **Learning curve** | High (many systems) | Low (one platform) | ✅ Convex |

**Verdict**: Convex stack for MVP, can migrate critical services later if needed.

---

## Technology Breakdown

### 1. Convex (Backend-as-a-Service)

**What Convex Provides:**
- ✅ Real-time database with automatic sync
- ✅ Serverless TypeScript functions
- ✅ File storage
- ✅ Scheduled jobs (cron)
- ✅ Full-text search
- ✅ Authentication (via Clerk integration)
- ✅ Automatic caching & optimistic updates
- ✅ End-to-end TypeScript type safety

**Why It's Perfect for Chat:**
```typescript
// Real-time messages - ONE LINE to subscribe!
const messages = useQuery(api.messages.list, { conversationId });

// Send message - automatic sync to all clients
const sendMessage = useMutation(api.messages.send);

// No WebSocket setup, no Redis, no polling - just works!
```

**Pricing (as of 2026):**
- Free: 1M function calls/month, 1GB storage
- Pro: $25/month - 10M calls, 10GB storage
- Scale: Pay as you grow

### 2. Expo (Mobile - iOS + Android)

**Why Expo:**
- ✅ Simplified React Native development
- ✅ Expo Router (file-based navigation like Next.js)
- ✅ OTA updates (push fixes without app store review)
- ✅ EAS Build (cloud native builds)
- ✅ Expo Notifications (push notifications)
- ✅ Expo SecureStore (encrypted local storage)
- ✅ Great developer experience

**Expo SDK Features We'll Use:**
```typescript
// Push notifications
import * as Notifications from 'expo-notifications';

// Secure storage for encryption keys
import * as SecureStore from 'expo-secure-store';

// Camera for document scanning
import { Camera } from 'expo-camera';

// Location sharing
import * as Location from 'expo-location';

// Document picker for BOLs, rate cons
import * as DocumentPicker from 'expo-document-picker';
```

### 3. Next.js 14+ (Web Application)

**Why Next.js:**
- ✅ Server Components for performance
- ✅ App Router (modern file-based routing)
- ✅ API routes if needed for webhooks
- ✅ Great SEO for marketing pages
- ✅ Can be deployed to Vercel (zero-config)
- ✅ Shares React code with Expo

**Code Sharing Strategy:**
```
packages/
├── shared/           # Shared between all apps
│   ├── types/        # TypeScript types
│   ├── utils/        # Utility functions
│   └── hooks/        # Shared React hooks
├── ui/               # Shared UI components
│   ├── primitives/   # Basic components (both platforms)
│   └── convex/       # Convex query hooks
```

### 4. Clerk (Authentication)

**Why Clerk + Convex:**
- ✅ Native Convex integration
- ✅ Phone number authentication (important for drivers)
- ✅ OAuth (Google, Apple)
- ✅ Multi-factor authentication
- ✅ Beautiful pre-built UI components
- ✅ User management dashboard

### 5. Desktop Apps

**Option A: Next.js PWA (Recommended for MVP)**
- Install as desktop app from browser
- Works on Windows, Mac, Linux
- Zero additional development
- Push notifications via service worker

**Option B: Tauri (Later)**
- Smaller bundle than Electron
- Native system tray
- Can wrap the Next.js app
- Add when PWA limitations become blockers

---

## Updated Project Structure

```
FleetChat/
├── apps/
│   ├── mobile/                 # Expo app (iOS + Android)
│   │   ├── app/                # Expo Router pages
│   │   │   ├── (auth)/         # Auth flow screens
│   │   │   ├── (tabs)/         # Main tab navigation
│   │   │   │   ├── chats/
│   │   │   │   ├── contacts/
│   │   │   │   ├── loads/
│   │   │   │   └── profile/
│   │   │   └── chat/[id].tsx
│   │   ├── components/
│   │   ├── hooks/
│   │   └── package.json
│   │
│   └── web/                    # Next.js app
│       ├── app/                # App Router pages
│       │   ├── (marketing)/    # Landing pages
│       │   ├── (app)/          # Authenticated app
│       │   └── api/            # Webhooks, etc.
│       ├── components/
│       └── package.json
│
├── packages/
│   ├── shared/                 # Shared utilities & types
│   │   ├── src/
│   │   │   ├── types/
│   │   │   ├── utils/
│   │   │   └── constants/
│   │   └── package.json
│   │
│   └── ui/                     # Shared UI components
│       ├── src/
│       │   ├── chat/
│       │   ├── forms/
│       │   └── primitives/
│       └── package.json
│
├── convex/                     # Convex backend
│   ├── _generated/             # Auto-generated types
│   ├── schema.ts               # Database schema
│   ├── auth.ts                 # Auth configuration
│   ├── messages.ts             # Message functions
│   ├── conversations.ts        # Conversation functions
│   ├── users.ts                # User functions
│   ├── verification.ts         # CDL/Company verification
│   ├── files.ts                # File upload functions
│   └── crons.ts                # Scheduled jobs
│
├── package.json                # Monorepo root
├── turbo.json                  # Turborepo config
└── convex.json                 # Convex configuration
```

---

## Convex Schema Design

```typescript
// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Users
  users: defineTable({
    clerkId: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    displayName: v.string(),
    avatarUrl: v.optional(v.string()),
    bio: v.optional(v.string()),
    userType: v.union(
      v.literal("driver"),
      v.literal("company"),
      v.literal("broker"),
      v.literal("shipper")
    ),
    verificationStatus: v.union(
      v.literal("pending"),
      v.literal("verified"),
      v.literal("rejected")
    ),
    verifiedAt: v.optional(v.number()),
    lastSeenAt: v.number(),
    createdAt: v.number(),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_phone", ["phone"])
    .index("by_verification", ["verificationStatus"]),

  // CDL Verification
  driverVerifications: defineTable({
    userId: v.id("users"),
    cdlNumber: v.string(),
    cdlState: v.string(),
    cdlClass: v.optional(v.string()),
    cdlExpiration: v.optional(v.number()),
    endorsements: v.optional(v.array(v.string())),
    cdlFrontImageId: v.optional(v.id("_storage")),
    cdlBackImageId: v.optional(v.id("_storage")),
    selfieImageId: v.optional(v.id("_storage")),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("verified"),
      v.literal("rejected")
    ),
    rejectionReason: v.optional(v.string()),
    fmcsaVerified: v.boolean(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  // Company Verification
  companyVerifications: defineTable({
    userId: v.id("users"),
    companyName: v.string(),
    mcNumber: v.optional(v.string()),
    dotNumber: v.optional(v.string()),
    ein: v.optional(v.string()),
    authorityStatus: v.optional(v.string()),
    fmcsaData: v.optional(v.any()),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("verified"),
      v.literal("rejected")
    ),
    rejectionReason: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_mc", ["mcNumber"])
    .index("by_dot", ["dotNumber"]),

  // Conversations
  conversations: defineTable({
    type: v.union(
      v.literal("direct"),
      v.literal("group"),
      v.literal("channel")
    ),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    createdBy: v.id("users"),
    lastMessageAt: v.optional(v.number()),
    lastMessagePreview: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_last_message", ["lastMessageAt"]),

  // Conversation Participants
  conversationParticipants: defineTable({
    conversationId: v.id("conversations"),
    userId: v.id("users"),
    role: v.union(
      v.literal("owner"),
      v.literal("admin"),
      v.literal("member")
    ),
    isMuted: v.boolean(),
    isPinned: v.boolean(),
    isArchived: v.boolean(),
    lastReadMessageId: v.optional(v.id("messages")),
    lastReadAt: v.optional(v.number()),
    unreadCount: v.number(),
    joinedAt: v.number(),
  })
    .index("by_conversation", ["conversationId"])
    .index("by_user", ["userId"])
    .index("by_user_conversation", ["userId", "conversationId"]),

  // Direct Message Lookup (for finding existing DMs)
  directConversations: defineTable({
    participantIds: v.array(v.id("users")), // Sorted array of 2 user IDs
    conversationId: v.id("conversations"),
  }).index("by_participants", ["participantIds"]),

  // Messages
  messages: defineTable({
    conversationId: v.id("conversations"),
    senderId: v.id("users"),
    content: v.string(), // Encrypted content
    contentType: v.union(
      v.literal("text"),
      v.literal("image"),
      v.literal("file"),
      v.literal("voice"),
      v.literal("location"),
      v.literal("load_update")
    ),
    fileId: v.optional(v.id("_storage")),
    fileMetadata: v.optional(v.object({
      name: v.string(),
      size: v.number(),
      mimeType: v.string(),
    })),
    replyToId: v.optional(v.id("messages")),
    isEdited: v.boolean(),
    isDeleted: v.boolean(),
    createdAt: v.number(),
    editedAt: v.optional(v.number()),
  })
    .index("by_conversation", ["conversationId", "createdAt"])
    .index("by_sender", ["senderId"]),

  // Message Read Receipts
  messageReads: defineTable({
    messageId: v.id("messages"),
    userId: v.id("users"),
    readAt: v.number(),
  })
    .index("by_message", ["messageId"])
    .index("by_user_message", ["userId", "messageId"]),

  // Contacts
  contacts: defineTable({
    userId: v.id("users"),
    contactUserId: v.id("users"),
    nickname: v.optional(v.string()),
    isFavorite: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_contact", ["userId", "contactUserId"]),

  // Blocked Users
  blockedUsers: defineTable({
    userId: v.id("users"),
    blockedUserId: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_blocked", ["userId", "blockedUserId"]),

  // Push Notification Tokens
  pushTokens: defineTable({
    userId: v.id("users"),
    token: v.string(),
    platform: v.union(v.literal("ios"), v.literal("android"), v.literal("web")),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_token", ["token"]),
});
```

---

## Handling E2E Encryption with Convex

Since Convex stores data, we implement **client-side encryption**:

```typescript
// packages/shared/src/crypto/encryption.ts

// Use libsodium for encryption (works in React Native + Web)
import sodium from 'libsodium-wrappers';

export class MessageEncryption {
  // Generate key pair for user
  static async generateKeyPair() {
    await sodium.ready;
    return sodium.crypto_box_keypair();
  }

  // Encrypt message for recipient
  static async encryptMessage(
    message: string,
    recipientPublicKey: Uint8Array,
    senderSecretKey: Uint8Array
  ): Promise<{ encrypted: string; nonce: string }> {
    await sodium.ready;
    const nonce = sodium.randombytes_buf(sodium.crypto_box_NONCEBYTES);
    const encrypted = sodium.crypto_box_easy(
      message,
      nonce,
      recipientPublicKey,
      senderSecretKey
    );
    return {
      encrypted: sodium.to_base64(encrypted),
      nonce: sodium.to_base64(nonce),
    };
  }

  // Decrypt message
  static async decryptMessage(
    encryptedBase64: string,
    nonceBase64: string,
    senderPublicKey: Uint8Array,
    recipientSecretKey: Uint8Array
  ): Promise<string> {
    await sodium.ready;
    const encrypted = sodium.from_base64(encryptedBase64);
    const nonce = sodium.from_base64(nonceBase64);
    const decrypted = sodium.crypto_box_open_easy(
      encrypted,
      nonce,
      senderPublicKey,
      recipientSecretKey
    );
    return sodium.to_string(decrypted);
  }
}
```

**How it works:**
1. Keys stored in device secure storage (Expo SecureStore / browser crypto)
2. Messages encrypted client-side before sending to Convex
3. Convex stores encrypted blobs (can't read content)
4. Recipients decrypt on their devices

---

## Updated Timeline with Convex Stack

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| **Setup** | Week 1 | Monorepo, Convex, Clerk auth, basic mobile shell |
| **Core Chat** | Weeks 2-4 | Real-time messaging, conversations, contacts |
| **Verification** | Weeks 5-6 | CDL/Company verification flow, FMCSA API |
| **Features** | Weeks 7-8 | File sharing, voice messages, location |
| **Web App** | Weeks 9-10 | Next.js web app, responsive design |
| **Polish** | Weeks 11-12 | E2E encryption, push notifications, testing |

**Total: ~3 months to MVP** (vs 6-8 months with original stack)

---

## Cost Comparison (First Year)

| Item | Original Stack | Convex Stack |
|------|---------------|--------------|
| Convex | $0 | $300-3,000/yr |
| Clerk Auth | N/A (custom) | $300-1,200/yr |
| Vercel (Next.js) | N/A | $0-240/yr |
| AWS/GCP | $15-50K | $0-2K (minimal) |
| DevOps Engineer | $150K+ | Not needed initially |
| **Total Infra** | **$180K+** | **$1-6K** |

---

## When to Consider Migrating Off Convex

Stay with Convex unless:
- You hit 100M+ messages/month and costs spike
- You need features Convex doesn't support
- Latency requirements < 50ms globally
- Regulatory requirements mandate self-hosted

At that point, you can:
1. Export data from Convex
2. Build custom messaging service (Elixir Phoenix)
3. Run hybrid (keep Convex for some features)

