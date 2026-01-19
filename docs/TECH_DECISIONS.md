# Technology Decisions Record

## Decision Log

### TD-001: Mobile Framework - React Native

**Date**: 2026-01-19  
**Status**: Proposed  
**Decision**: Use React Native for mobile app development

**Context**:
Need to build iOS and Android apps with limited resources. Options considered:
1. Native (Swift + Kotlin) - Best performance, highest cost
2. React Native - Good balance of performance and development speed
3. Flutter - Good performance, Dart language learning curve

**Decision Rationale**:
- Single codebase for iOS and Android
- Large ecosystem and community
- Easier to hire developers
- Can drop to native when needed
- Good encryption library support (react-native-sodium, react-native-keychain)

**Consequences**:
- (+) 40-60% faster development than native
- (+) Code sharing with web app possible
- (-) Some performance overhead
- (-) May need native modules for encryption

---

### TD-002: Desktop Framework - Tauri

**Date**: 2026-01-19  
**Status**: Proposed  
**Decision**: Use Tauri for desktop applications

**Context**:
Need Windows and Mac desktop apps. Options:
1. Electron - Proven, large bundle, high memory
2. Tauri - Rust backend, smaller bundle, better performance
3. Native (WPF + SwiftUI) - Best UX, double development cost

**Decision Rationale**:
- ~10MB bundle vs ~150MB for Electron
- Better memory usage (50MB vs 200MB+)
- Rust backend provides security benefits
- Can reuse React web UI code
- Active development and growing ecosystem

**Consequences**:
- (+) Smaller, faster desktop apps
- (+) Security benefits from Rust
- (-) Smaller ecosystem than Electron
- (-) Team needs some Rust knowledge

---

### TD-003: Backend Primary Language - Node.js with NestJS

**Date**: 2026-01-19  
**Status**: Proposed  
**Decision**: Use Node.js with NestJS framework for API services

**Context**:
Need a backend language for API services. Options:
1. Node.js (NestJS) - TypeScript, large ecosystem
2. Go - High performance, good concurrency
3. Python (FastAPI) - Easy development, ML integration

**Decision Rationale**:
- TypeScript provides type safety
- NestJS offers enterprise architecture patterns
- Large npm ecosystem
- Easy hiring
- Good WebSocket support

**Consequences**:
- (+) Fast development with TypeScript
- (+) Easy to share types with frontend
- (-) Not as performant as Go for CPU-bound tasks
- (-) May need Go/Elixir for messaging service

---

### TD-004: Real-time Messaging Service - Elixir Phoenix

**Date**: 2026-01-19  
**Status**: Proposed  
**Decision**: Use Elixir with Phoenix for the core messaging service

**Context**:
The messaging service needs to handle millions of concurrent WebSocket connections. Options:
1. Node.js - Good WebSocket support, limited by event loop
2. Go - Excellent concurrency, more code needed
3. Elixir Phoenix - Built for real-time, proven at scale

**Decision Rationale**:
- Built on Erlang/OTP, designed for telecom reliability
- Discord handles millions of users with Elixir
- Phoenix Channels provide excellent WebSocket abstraction
- Hot code reloading for zero-downtime deploys
- Built-in presence tracking

**Consequences**:
- (+) Exceptional concurrency model
- (+) Fault tolerance built-in
- (-) Smaller talent pool
- (-) Learning curve for Elixir

---

### TD-005: Message Database - ScyllaDB

**Date**: 2026-01-19  
**Status**: Proposed  
**Decision**: Use ScyllaDB for message storage

**Context**:
Messages need high write throughput, time-series access patterns, and horizontal scaling. Options:
1. PostgreSQL - ACID, but write scaling challenges
2. MongoDB - Flexible, but consistency concerns
3. Cassandra - Designed for write-heavy, but Java overhead
4. ScyllaDB - Cassandra-compatible, C++ performance

**Decision Rationale**:
- 10x performance of Cassandra
- Designed for high write throughput
- Time-series optimized with TWCS compaction
- Cassandra-compatible (CQL)
- Used by Discord for trillions of messages

**Consequences**:
- (+) Excellent write performance
- (+) Linear horizontal scaling
- (-) Eventually consistent (acceptable for chat)
- (-) More operational complexity than managed PostgreSQL

---

### TD-006: Encryption Protocol - Signal Protocol

**Date**: 2026-01-19  
**Status**: Proposed  
**Decision**: Implement Signal Protocol for E2EE

**Context**:
Need end-to-end encryption that is:
- Proven secure (audited)
- Forward secrecy
- Supports offline message delivery
- Works on multiple devices

**Decision Rationale**:
- Gold standard for messaging encryption
- Used by Signal, WhatsApp, Facebook Messenger
- Open source implementations available (libsignal)
- Perfect forward secrecy with Double Ratchet
- Post-compromise security

**Consequences**:
- (+) Industry-standard security
- (+) Well-documented protocol
- (-) Complex key management
- (-) Multi-device adds complexity

---

### TD-007: Authentication - JWT + Refresh Tokens

**Date**: 2026-01-19  
**Status**: Proposed  
**Decision**: Use JWT access tokens with refresh token rotation

**Token Strategy**:
- Access Token: 15-minute expiry, in memory only
- Refresh Token: 30-day expiry, secure storage, rotated on use
- Device binding to prevent token theft

**Rationale**:
- Stateless access tokens for scalability
- Short-lived tokens limit breach impact
- Refresh rotation detects token theft
- Per-device tokens for security

---

### TD-008: Cloud Provider - AWS

**Date**: 2026-01-19  
**Status**: Proposed  
**Decision**: Use AWS as primary cloud provider

**Services Plan**:
- EKS for Kubernetes
- RDS for PostgreSQL
- ElastiCache for Redis
- S3 for file storage
- CloudFront for CDN
- Cognito for optional OAuth

**Rationale**:
- Most mature cloud ecosystem
- Best compliance certifications
- Good managed services
- Multi-region availability

---

### TD-009: Infrastructure as Code - Terraform

**Date**: 2026-01-19  
**Status**: Proposed  
**Decision**: Use Terraform for infrastructure management

**Rationale**:
- Cloud-agnostic
- Large provider ecosystem
- State management
- Drift detection
- Team familiarity

---

### TD-010: Container Orchestration - Kubernetes

**Date**: 2026-01-19  
**Status**: Proposed  
**Decision**: Use Kubernetes (EKS) for container orchestration

**Rationale**:
- Industry standard
- Horizontal scaling
- Rolling deployments
- Service mesh ready
- Good monitoring integration

---

## Pending Decisions

| ID | Topic | Options | Target Date |
|----|-------|---------|-------------|
| TD-011 | State Management (Mobile) | Redux vs Zustand vs Jotai | TBD |
| TD-012 | Push Notification Service | FCM+APNs vs OneSignal | TBD |
| TD-013 | Monitoring Stack | Datadog vs Grafana Cloud | TBD |
| TD-014 | CI/CD Platform | GitHub Actions vs GitLab CI | TBD |
| TD-015 | API Documentation | OpenAPI vs GraphQL | TBD |

