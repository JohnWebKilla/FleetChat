# FleetChat Database Schema

## Overview

FleetChat uses a polyglot persistence strategy:
- **PostgreSQL**: Users, auth, verification, relationships
- **ScyllaDB/Cassandra**: Messages (optimized for high-write workloads)
- **Redis**: Sessions, presence, caching

---

## PostgreSQL Schema

### Users & Authentication

```sql
-- Core user table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    username VARCHAR(50) UNIQUE,
    display_name VARCHAR(100),
    avatar_url VARCHAR(500),
    bio VARCHAR(500),
    
    -- User type
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('driver', 'company', 'broker', 'shipper')),
    
    -- Verification status
    verification_status VARCHAR(20) DEFAULT 'pending' 
        CHECK (verification_status IN ('pending', 'verified', 'rejected', 'expired')),
    verified_at TIMESTAMPTZ,
    
    -- Security
    password_hash VARCHAR(255),
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(255),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    last_seen_at TIMESTAMPTZ,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_user_type ON users(user_type);
CREATE INDEX idx_users_verification ON users(verification_status);

-- User devices for multi-device support
CREATE TABLE user_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id VARCHAR(255) NOT NULL,
    device_name VARCHAR(100),
    device_type VARCHAR(20) CHECK (device_type IN ('ios', 'android', 'windows', 'mac', 'web')),
    push_token VARCHAR(500),
    
    -- Encryption keys
    identity_key_public BYTEA NOT NULL,
    signed_prekey_public BYTEA NOT NULL,
    signed_prekey_signature BYTEA NOT NULL,
    
    last_active_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id, device_id)
);

-- One-time prekeys for Signal Protocol
CREATE TABLE prekeys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id VARCHAR(255) NOT NULL,
    prekey_id INTEGER NOT NULL,
    prekey_public BYTEA NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id, device_id, prekey_id)
);

-- Refresh tokens
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id VARCHAR(255) NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(token_hash)
);
```

### Verification

```sql
-- CDL Driver verification
CREATE TABLE driver_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- CDL Information
    cdl_number VARCHAR(50) NOT NULL,
    cdl_state VARCHAR(2) NOT NULL,
    cdl_class VARCHAR(5), -- A, B, C
    cdl_expiration DATE,
    endorsements VARCHAR(50)[], -- H, N, P, S, T, X
    
    -- Driver info (from CDL)
    legal_first_name VARCHAR(100),
    legal_last_name VARCHAR(100),
    date_of_birth DATE,
    
    -- Verification documents
    cdl_front_image_url VARCHAR(500),
    cdl_back_image_url VARCHAR(500),
    selfie_image_url VARCHAR(500),
    
    -- Verification status
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'verified', 'rejected', 'expired')),
    rejection_reason VARCHAR(500),
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES users(id),
    
    -- FMCSA verification
    fmcsa_verified BOOLEAN DEFAULT FALSE,
    fmcsa_verification_date TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Company verification
CREATE TABLE company_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Company Information
    company_name VARCHAR(255) NOT NULL,
    dba_name VARCHAR(255),
    mc_number VARCHAR(20),
    dot_number VARCHAR(20),
    ein VARCHAR(20),
    
    -- Contact
    physical_address JSONB,
    mailing_address JSONB,
    phone VARCHAR(20),
    
    -- FMCSA Data (cached from API)
    fmcsa_data JSONB,
    authority_status VARCHAR(50),
    insurance_on_file BOOLEAN,
    safety_rating VARCHAR(20),
    
    -- Verification documents
    authority_letter_url VARCHAR(500),
    insurance_cert_url VARCHAR(500),
    w9_url VARCHAR(500),
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'verified', 'rejected', 'expired')),
    rejection_reason VARCHAR(500),
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES users(id),
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_company_mc ON company_verifications(mc_number);
CREATE INDEX idx_company_dot ON company_verifications(dot_number);
```

### Conversations & Groups

```sql
-- Conversations (1:1 and groups)
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(20) NOT NULL CHECK (type IN ('direct', 'group', 'channel')),
    
    -- Group/Channel info (null for direct)
    name VARCHAR(100),
    description VARCHAR(500),
    avatar_url VARCHAR(500),
    
    -- Settings
    is_encrypted BOOLEAN DEFAULT TRUE,
    allow_forwarding BOOLEAN DEFAULT TRUE,
    
    -- Channel specific
    is_public BOOLEAN DEFAULT FALSE, -- For channels
    
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Conversation participants
CREATE TABLE conversation_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Role in group
    role VARCHAR(20) DEFAULT 'member' 
        CHECK (role IN ('owner', 'admin', 'member', 'readonly')),
    
    -- User preferences for this conversation
    is_muted BOOLEAN DEFAULT FALSE,
    muted_until TIMESTAMPTZ,
    is_pinned BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    
    -- Read tracking
    last_read_message_id UUID,
    last_read_at TIMESTAMPTZ,
    
    -- Encryption (for group key distribution)
    sender_key BYTEA,
    sender_key_id INTEGER,
    
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    left_at TIMESTAMPTZ,
    
    UNIQUE(conversation_id, user_id)
);

CREATE INDEX idx_participants_user ON conversation_participants(user_id);
CREATE INDEX idx_participants_conv ON conversation_participants(conversation_id);

-- For direct messages, we need to quickly find existing conversations
CREATE TABLE direct_conversation_lookup (
    user_id_1 UUID NOT NULL REFERENCES users(id),
    user_id_2 UUID NOT NULL REFERENCES users(id),
    conversation_id UUID NOT NULL REFERENCES conversations(id),
    PRIMARY KEY (user_id_1, user_id_2),
    CHECK (user_id_1 < user_id_2) -- Ensure consistent ordering
);
```

### Contacts & Blocking

```sql
-- User contacts
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    contact_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    nickname VARCHAR(100),
    is_favorite BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id, contact_user_id)
);

-- Blocked users
CREATE TABLE blocked_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blocked_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    reason VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(user_id, blocked_user_id)
);
```

---

## ScyllaDB/Cassandra Schema (Messages)

```cql
-- Messages table (partitioned by conversation_id)
CREATE TABLE messages (
    conversation_id UUID,
    message_id TIMEUUID,
    
    sender_id UUID,
    
    -- Message content (encrypted)
    content_encrypted BLOB,
    content_type TEXT, -- 'text', 'image', 'file', 'voice', 'location', 'load_update'
    
    -- Metadata (not encrypted)
    reply_to_message_id TIMEUUID,
    forwarded_from_id UUID,
    
    -- For file messages
    file_metadata TEXT, -- JSON: {name, size, mime_type, url}
    
    -- Status
    is_deleted BOOLEAN,
    deleted_at TIMESTAMP,
    edited_at TIMESTAMP,
    
    created_at TIMESTAMP,
    
    PRIMARY KEY ((conversation_id), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC)
  AND gc_grace_seconds = 86400
  AND compaction = {'class': 'TimeWindowCompactionStrategy', 'compaction_window_size': 1, 'compaction_window_unit': 'DAYS'};

-- Message delivery status per recipient
CREATE TABLE message_delivery (
    conversation_id UUID,
    message_id TIMEUUID,
    recipient_id UUID,
    
    delivered_at TIMESTAMP,
    read_at TIMESTAMP,
    
    PRIMARY KEY ((conversation_id, message_id), recipient_id)
);

-- User's message inbox (for quick access to recent conversations)
CREATE TABLE user_inbox (
    user_id UUID,
    conversation_id UUID,
    
    last_message_id TIMEUUID,
    last_message_preview TEXT, -- Encrypted preview
    last_message_at TIMESTAMP,
    last_message_sender_id UUID,
    
    unread_count INT,
    
    PRIMARY KEY ((user_id), last_message_at, conversation_id)
) WITH CLUSTERING ORDER BY (last_message_at DESC);
```

---

## Redis Data Structures

```
# User presence
presence:{user_id} = {status: 'online|away|offline', last_seen: timestamp}
TTL: 60 seconds (refresh on activity)

# User sessions
session:{user_id}:{device_id} = {token_hash, created_at, ip, user_agent}
TTL: 30 days

# Typing indicators
typing:{conversation_id} = HASH {user_id: timestamp}
TTL: 5 seconds per entry

# Rate limiting
ratelimit:{user_id}:{action} = count
TTL: window duration

# Message queue (for offline delivery)
offline_queue:{user_id}:{device_id} = LIST of message_ids

# WebSocket connection mapping
ws_connections:{user_id} = SET of {server_id:connection_id}
```

---

## Database Indexes Strategy

### PostgreSQL
- B-tree indexes for equality/range queries
- GIN indexes for JSONB fields
- Partial indexes for common filtered queries

### ScyllaDB
- Partition key design for even distribution
- Clustering for time-series access
- Secondary indexes sparingly (denormalize instead)

### Redis
- Key naming conventions for easy management
- TTLs for automatic cleanup
- Pub/sub channels for real-time events

