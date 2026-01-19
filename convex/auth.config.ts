// Convex auth configuration for Clerk integration
// See: https://docs.convex.dev/auth/clerk
//
// IMPORTANT: After deploying, set the CLERK_JWT_ISSUER_DOMAIN 
// environment variable in the Convex dashboard:
// https://dashboard.convex.dev/d/YOUR_DEPLOYMENT/settings/environment-variables

export default {
  providers: [
    {
      // This will be configured via environment variable in Convex dashboard
      // The domain should be your Clerk instance URL, e.g.:
      // https://your-app-name.clerk.accounts.dev
      domain: "https://placeholder.clerk.accounts.dev",
      applicationID: "convex",
    },
  ],
};
