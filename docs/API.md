# FleetChat API Documentation

## Base URL

- Development: `http://localhost:3000/api/v1`
- Staging: `https://api.staging.fleetchat.io/v1`
- Production: `https://api.fleetchat.io/v1`

## Authentication

All API requests require a valid JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Endpoints

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login with credentials |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Invalidate session |
| POST | `/auth/verify-phone` | Verify phone number |

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users/me` | Get current user profile |
| PUT | `/users/me` | Update profile |
| GET | `/users/:id` | Get user by ID |
| GET | `/users/search` | Search users |

### Verification

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/verification/cdl` | Submit CDL for verification |
| POST | `/verification/company` | Submit company for verification |
| GET | `/verification/status` | Get verification status |

### Conversations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/conversations` | List conversations |
| POST | `/conversations` | Create conversation |
| GET | `/conversations/:id` | Get conversation |
| DELETE | `/conversations/:id` | Delete conversation |

### Messages

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/conversations/:id/messages` | Get messages |
| POST | `/conversations/:id/messages` | Send message |
| DELETE | `/messages/:id` | Delete message |

### Files

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/files/upload` | Upload file |
| GET | `/files/:id` | Download file |

## WebSocket Events

Connect to: `wss://api.fleetchat.io/ws`

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `message:send` | `{ conversationId, content, type }` | Send message |
| `typing:start` | `{ conversationId }` | Start typing indicator |
| `typing:stop` | `{ conversationId }` | Stop typing indicator |
| `presence:update` | `{ status }` | Update online status |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `message:new` | `{ message }` | New message received |
| `message:delivered` | `{ messageId }` | Message delivered |
| `message:read` | `{ messageId, readBy }` | Message read |
| `typing:update` | `{ conversationId, userId, isTyping }` | Typing status |
| `presence:update` | `{ userId, status }` | User presence change |

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden (not verified) |
| 404 | Not Found |
| 429 | Rate Limited |
| 500 | Internal Error |

