# FleetChat Architecture

## Overview

FleetChat follows a microservices architecture designed for scalability, security, and real-time messaging performance.

## Core Principles

1. **Security First**: End-to-end encryption using Signal Protocol
2. **Verified Network**: All users must be verified (CDL or Company)
3. **Offline First**: Messages queued when offline, synced when online
4. **Scale Ready**: Designed to handle millions of concurrent connections

## Service Boundaries

### Auth Service
- User registration & login
- JWT token management
- OAuth integration (Apple, Google)
- Session management
- 2FA/MFA

### Messaging Service
- WebSocket connections
- Message delivery & ordering
- Presence (online/offline status)
- Typing indicators
- Read receipts

### Verification Service
- CDL license verification (FMCSA)
- Company verification (MC/DOT)
- Document OCR processing
- Manual review workflow
- Verification status management

### File Service
- Secure file upload/download
- Image/video processing
- Document storage
- CDN integration

### AI Service
- Smart reply suggestions
- Document data extraction
- Translation
- Load matching (future)

## Data Flow

```
User Device → API Gateway → Service → Database
                ↓
            Message Broker
                ↓
         Other Services / Real-time delivery
```

## Technology Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Mobile Framework | React Native | Cross-platform, faster development |
| Desktop Framework | Tauri | Small bundle, native performance |
| Backend Language | Node.js (NestJS) | Team familiarity, ecosystem |
| Real-time | Elixir Phoenix | Proven at scale (Discord, WhatsApp) |
| Message DB | ScyllaDB | High write throughput, Cassandra-compatible |
| User DB | PostgreSQL | ACID, relational data |
| Cache | Redis Cluster | Presence, sessions, pub/sub |

## Security Layers

1. **Transport**: TLS 1.3 for all connections
2. **Application**: JWT with short expiry + refresh tokens
3. **Message**: Signal Protocol (Double Ratchet) for E2EE
4. **Storage**: AES-256-GCM for at-rest encryption
5. **Verification**: Multi-factor identity verification

