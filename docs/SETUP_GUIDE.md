# FleetChat Setup Guide

This guide walks you through setting up FleetChat for development.

## Prerequisites

- Node.js 20+
- npm 9+
- Git

## Step 1: Clone & Install

```bash
git clone https://github.com/your-org/fleetchat.git
cd fleetchat

# Install root dependencies (Convex CLI)
npm install

# Install web app
cd apps/web && npm install && cd ../..

# Install mobile app (use --ignore-scripts on Windows)
cd apps/mobile && npm install --ignore-scripts && cd ../..
```

## Step 2: Set Up Clerk (Authentication)

1. Go to [https://dashboard.clerk.com](https://dashboard.clerk.com) and create an account
2. Create a new application called "FleetChat"
3. Enable **Phone Number** as the primary authentication method
4. Copy your API keys from the dashboard

### Web App (.env.local)
Create `apps/web/.env.local`:
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE
CLERK_SECRET_KEY=sk_test_YOUR_SECRET_HERE
NEXT_PUBLIC_CONVEX_URL=https://YOUR_DEPLOYMENT.convex.cloud
```

### Mobile App (.env)
Create `apps/mobile/.env`:
```env
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE
EXPO_PUBLIC_CONVEX_URL=https://YOUR_DEPLOYMENT.convex.cloud
```

## Step 3: Set Up Convex (Backend & Database)

1. Go to [https://dashboard.convex.dev](https://dashboard.convex.dev) and create an account
2. Create a new project called "fleetchat"
3. Run the Convex dev server:

```bash
# From the project root
npx convex dev
```

4. When prompted, select "Create a new project"
5. The deployment URL will be printed - add it to your `.env.local` and `.env` files

### Configure Clerk JWT Template in Convex

1. In Convex dashboard, go to Settings → Environment Variables
2. Add: `CLERK_ISSUER_URL` = `https://your-clerk-domain.clerk.accounts.dev`
3. In Clerk dashboard, go to JWT Templates
4. Create a new template with name `convex`
5. Use this template:
```json
{
  "aud": "convex",
  "email": "{{user.primary_email_address}}",
  "name": "{{user.full_name}}",
  "phone": "{{user.primary_phone_number}}"
}
```

## Step 4: Run Development Servers

Open 3 terminal windows:

### Terminal 1: Convex Backend
```bash
npx convex dev
```

### Terminal 2: Web App
```bash
cd apps/web && npm run dev
```

### Terminal 3: Mobile App
```bash
cd apps/mobile && npx expo start
```

## Development URLs

- **Web App**: http://localhost:3000
- **Mobile**: Expo Go app (scan QR code)
- **Convex Dashboard**: https://dashboard.convex.dev

## Project Structure

```
fleetchat/
├── apps/
│   ├── mobile/          # Expo React Native app
│   │   ├── app/         # File-based routing (Expo Router)
│   │   ├── components/  # Reusable UI components
│   │   └── hooks/       # Custom React hooks
│   └── web/             # Next.js web app
│       └── app/         # App Router pages
├── convex/              # Backend (shared between apps)
│   ├── schema.ts        # Database schema
│   ├── messages.ts      # Message functions
│   ├── users.ts         # User functions
│   └── ...              # Other backend modules
└── docs/                # Documentation
```

## Troubleshooting

### "Missing publishableKey" Error
- Make sure your `.env.local` file exists and has the correct Clerk keys
- Restart the dev server after adding environment variables

### npm install fails on Windows
- Use `npm install --ignore-scripts` for the mobile app
- The `.npmrc` file should handle this automatically

### Convex connection issues
- Make sure `npx convex dev` is running
- Check that `NEXT_PUBLIC_CONVEX_URL` matches your deployment URL

### Mobile app not connecting
- Make sure your computer and phone are on the same network
- Try using the tunnel option: `npx expo start --tunnel`

