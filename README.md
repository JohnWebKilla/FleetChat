# 🚚 FleetChat

> Secure, verified messaging platform for the trucking industry

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![Convex](https://img.shields.io/badge/Backend-Convex-orange)](https://convex.dev/)
[![Next.js](https://img.shields.io/badge/Web-Next.js%2014-black)](https://nextjs.org/)
[![Expo](https://img.shields.io/badge/Mobile-Expo-white)](https://expo.dev/)

## Overview

FleetChat is a Telegram-style messaging platform built exclusively for the trucking ecosystem. Unlike general messaging apps, FleetChat requires verified credentials (CDL license or MC/DOT number), creating a trusted network where trucking professionals can communicate securely.

### Key Features

- 🔐 **Verified Network** - Only verified CDL drivers and registered companies
- 🔒 **End-to-End Encryption** - Military-grade encryption for all messages
- 📱 **Cross-Platform** - iOS, Android, Web, and Desktop (coming soon)
- 🚚 **Industry-Specific** - Load updates, document sharing, location tracking
- 🤖 **AI-Powered** - Smart replies, document OCR, auto-translation

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | [Convex](https://convex.dev/) - Real-time database + serverless functions |
| **Auth** | [Clerk](https://clerk.com/) - Phone/email authentication |
| **Web** | [Next.js 14](https://nextjs.org/) - React framework |
| **Mobile** | [Expo](https://expo.dev/) - React Native framework |
| **Styling** | Tailwind CSS (web) / StyleSheet (mobile) |

## Project Structure

```
FleetChat/
├── apps/
│   ├── mobile/          # Expo React Native app
│   └── web/             # Next.js web application
├── convex/              # Convex backend (schema, functions)
├── packages/            # Shared packages (future)
└── docs/                # Documentation
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+
- [Convex account](https://dashboard.convex.dev/)
- [Clerk account](https://dashboard.clerk.com/)

### 1. Clone and Install

```bash
git clone https://github.com/your-org/fleetchat.git
cd fleetchat

# Install root dependencies
npm install

# Install web app dependencies
cd apps/web && npm install

# Install mobile app dependencies (use --ignore-scripts on Windows)
cd ../mobile && npm install --ignore-scripts
```

### 2. Set Up Convex

```bash
# Login to Convex
npx convex login

# Initialize Convex (creates deployment)
npx convex init

# Start Convex dev server
npx convex dev
```

### 3. Set Up Clerk

1. Create a new application at [clerk.com](https://dashboard.clerk.com/)
2. Enable Phone number authentication
3. Get your API keys from the Clerk dashboard
4. Configure Convex integration in Clerk:
   - Go to JWT Templates
   - Create a new template for "Convex"

### 4. Configure Environment Variables

```bash
# Copy example env files
cp .env.example .env
cp apps/web/.env.local.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env

# Edit with your actual values
```

### 5. Run Development Servers

```bash
# Terminal 1: Convex backend
npm run convex:dev

# Terminal 2: Web app
npm run dev:web

# Terminal 3: Mobile app (optional)
cd apps/mobile && npm run dev
```

Visit:
- Web: http://localhost:3000
- Mobile: Scan QR code with Expo Go app

## Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start all apps in development |
| `npm run dev:web` | Start web app only |
| `npm run dev:mobile` | Start mobile app only |
| `npm run convex:dev` | Start Convex dev server |
| `npm run build` | Build all apps |
| `npm run lint` | Lint all apps |

## Architecture

### Database Schema

See [`convex/schema.ts`](./convex/schema.ts) for the complete schema.

Key tables:
- `users` - User profiles with verification status
- `driverVerifications` - CDL verification records
- `companyVerifications` - MC/DOT verification records
- `conversations` - Chat conversations (direct, group, channel)
- `messages` - Individual messages
- `conversationParticipants` - Conversation membership

### Authentication Flow

1. User signs up with phone number (Clerk)
2. User selects user type (Driver, Company, Broker, Shipper)
3. User submits verification documents
4. Admin reviews and approves/rejects
5. Verified users can send messages

### Verification Process

**CDL Drivers:**
1. Upload CDL front/back photos
2. Take selfie for identity match
3. System extracts data via OCR
4. Cross-reference with FMCSA CDL database
5. Manual review if needed

**Companies/Brokers:**
1. Enter MC/DOT number
2. System verifies with FMCSA SAFER API
3. Upload supporting documents (optional)
4. Authority status check
5. Manual review if needed

## Deployment

### Web (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd apps/web
vercel
```

### Mobile (EAS Build)

```bash
# Install EAS CLI
npm i -g eas-cli

# Configure
cd apps/mobile
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

### Convex (Production)

```bash
# Deploy to production
npx convex deploy --prod
```

## Documentation

- [Project Plan](./FLEETCHAT_PROJECT_PLAN.md) - Full project roadmap
- [Tech Stack v2](./docs/TECH_STACK_V2.md) - Convex stack details
- [Architecture](./docs/ARCHITECTURE.md) - System design
- [API Reference](./docs/API.md) - API documentation
- [Database Schema](./docs/DATABASE_SCHEMA.md) - Database design

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open a Pull Request

## License

Proprietary - All Rights Reserved

---

Built with ❤️ for the trucking industry

