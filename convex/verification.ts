import { v } from "convex/values";
import { mutation, query, action, internalQuery, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";

// Submit CDL verification
export const submitCDLVerification = mutation({
  args: {
    cdlNumber: v.string(),
    cdlState: v.string(),
    cdlClass: v.optional(v.string()),
    cdlExpiration: v.optional(v.number()),
    endorsements: v.optional(v.array(v.string())),
    legalFirstName: v.optional(v.string()),
    legalLastName: v.optional(v.string()),
    dateOfBirth: v.optional(v.number()),
    cdlFrontImageId: v.id("_storage"),
    cdlBackImageId: v.optional(v.id("_storage")),
    selfieImageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    if (user.userType !== "driver") {
      throw new Error("CDL verification is only for drivers");
    }

    // Check for existing pending verification
    const existing = await ctx.db
      .query("driverVerifications")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) =>
        q.or(
          q.eq(q.field("status"), "pending"),
          q.eq(q.field("status"), "processing")
        )
      )
      .first();

    if (existing) {
      throw new Error("You already have a pending verification");
    }

    const now = Date.now();

    // Create verification record
    const verificationId = await ctx.db.insert("driverVerifications", {
      userId: user._id,
      cdlNumber: args.cdlNumber.toUpperCase(),
      cdlState: args.cdlState.toUpperCase(),
      cdlClass: args.cdlClass,
      cdlExpiration: args.cdlExpiration,
      endorsements: args.endorsements,
      legalFirstName: args.legalFirstName,
      legalLastName: args.legalLastName,
      dateOfBirth: args.dateOfBirth,
      cdlFrontImageId: args.cdlFrontImageId,
      cdlBackImageId: args.cdlBackImageId,
      selfieImageId: args.selfieImageId,
      status: "pending",
      fmcsaVerified: false,
      createdAt: now,
      updatedAt: now,
    });

    // Update user status
    await ctx.db.patch(user._id, {
      verificationStatus: "in_review",
      updatedAt: now,
    });

    return verificationId;
  },
});

// Submit company verification
export const submitCompanyVerification = mutation({
  args: {
    companyName: v.string(),
    dbaName: v.optional(v.string()),
    mcNumber: v.optional(v.string()),
    dotNumber: v.optional(v.string()),
    ein: v.optional(v.string()),
    address: v.optional(
      v.object({
        street: v.string(),
        city: v.string(),
        state: v.string(),
        zip: v.string(),
        country: v.string(),
      })
    ),
    authorityLetterImageId: v.optional(v.id("_storage")),
    insuranceCertImageId: v.optional(v.id("_storage")),
    w9ImageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    if (!["company", "broker", "shipper"].includes(user.userType)) {
      throw new Error("Company verification is for companies, brokers, and shippers");
    }

    // Must have at least MC or DOT number
    if (!args.mcNumber && !args.dotNumber) {
      throw new Error("MC Number or DOT Number is required");
    }

    // Check for existing pending verification
    const existing = await ctx.db
      .query("companyVerifications")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) =>
        q.or(
          q.eq(q.field("status"), "pending"),
          q.eq(q.field("status"), "processing")
        )
      )
      .first();

    if (existing) {
      throw new Error("You already have a pending verification");
    }

    const now = Date.now();

    // Create verification record
    const verificationId = await ctx.db.insert("companyVerifications", {
      userId: user._id,
      companyName: args.companyName,
      dbaName: args.dbaName,
      mcNumber: args.mcNumber,
      dotNumber: args.dotNumber,
      ein: args.ein,
      address: args.address,
      authorityLetterImageId: args.authorityLetterImageId,
      insuranceCertImageId: args.insuranceCertImageId,
      w9ImageId: args.w9ImageId,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });

    // Update user status
    await ctx.db.patch(user._id, {
      verificationStatus: "in_review",
      updatedAt: now,
    });

    return verificationId;
  },
});

// Get current user's verification status
export const getMyVerification = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) return null;

    if (user.userType === "driver") {
      const verification = await ctx.db
        .query("driverVerifications")
        .withIndex("by_user", (q) => q.eq("userId", user._id))
        .order("desc")
        .first();

      return verification
        ? {
            type: "driver" as const,
            status: verification.status,
            rejectionReason: verification.rejectionReason,
            cdlNumber: verification.cdlNumber,
            cdlState: verification.cdlState,
            fmcsaVerified: verification.fmcsaVerified,
            submittedAt: verification.createdAt,
            reviewedAt: verification.reviewedAt,
          }
        : null;
    } else {
      const verification = await ctx.db
        .query("companyVerifications")
        .withIndex("by_user", (q) => q.eq("userId", user._id))
        .order("desc")
        .first();

      return verification
        ? {
            type: "company" as const,
            status: verification.status,
            rejectionReason: verification.rejectionReason,
            companyName: verification.companyName,
            mcNumber: verification.mcNumber,
            dotNumber: verification.dotNumber,
            authorityStatus: verification.authorityStatus,
            submittedAt: verification.createdAt,
            reviewedAt: verification.reviewedAt,
          }
        : null;
    }
  },
});

// Admin: Get pending verifications
export const getPendingVerifications = query({
  args: {
    type: v.union(v.literal("driver"), v.literal("company")),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    // TODO: Add admin role check

    const limit = args.limit ?? 50;

    if (args.type === "driver") {
      const verifications = await ctx.db
        .query("driverVerifications")
        .withIndex("by_status", (q) => q.eq("status", "pending"))
        .take(limit);

      return Promise.all(
        verifications.map(async (ver) => {
          const user = await ctx.db.get(ver.userId);
          return {
            ...ver,
            user: user
              ? {
                  id: user._id,
                  displayName: user.displayName,
                  phone: user.phone,
                  email: user.email,
                }
              : null,
          };
        })
      );
    } else {
      const verifications = await ctx.db
        .query("companyVerifications")
        .withIndex("by_status", (q) => q.eq("status", "pending"))
        .take(limit);

      return Promise.all(
        verifications.map(async (ver) => {
          const user = await ctx.db.get(ver.userId);
          return {
            ...ver,
            user: user
              ? {
                  id: user._id,
                  displayName: user.displayName,
                  phone: user.phone,
                  email: user.email,
                }
              : null,
          };
        })
      );
    }
  },
});

// Admin: Approve/Reject driver verification
export const reviewDriverVerification = mutation({
  args: {
    verificationId: v.id("driverVerifications"),
    decision: v.union(v.literal("approved"), v.literal("rejected")),
    rejectionReason: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const adminUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!adminUser) throw new Error("Admin user not found");

    const verification = await ctx.db.get(args.verificationId);
    if (!verification) throw new Error("Verification not found");

    const now = Date.now();

    await ctx.db.patch(args.verificationId, {
      status: args.decision === "approved" ? "verified" : "rejected",
      rejectionReason: args.rejectionReason,
      reviewedBy: adminUser._id,
      reviewedAt: now,
      reviewNotes: args.notes,
      updatedAt: now,
    });

    // Update user verification status
    await ctx.db.patch(verification.userId, {
      verificationStatus: args.decision === "approved" ? "verified" : "rejected",
      verifiedAt: args.decision === "approved" ? now : undefined,
      updatedAt: now,
    });
  },
});

// Admin: Approve/Reject company verification
export const reviewCompanyVerification = mutation({
  args: {
    verificationId: v.id("companyVerifications"),
    decision: v.union(v.literal("approved"), v.literal("rejected")),
    rejectionReason: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const adminUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!adminUser) throw new Error("Admin user not found");

    const verification = await ctx.db.get(args.verificationId);
    if (!verification) throw new Error("Verification not found");

    const now = Date.now();

    await ctx.db.patch(args.verificationId, {
      status: args.decision === "approved" ? "verified" : "rejected",
      rejectionReason: args.rejectionReason,
      reviewedBy: adminUser._id,
      reviewedAt: now,
      reviewNotes: args.notes,
      updatedAt: now,
    });

    // Update user verification status
    await ctx.db.patch(verification.userId, {
      verificationStatus: args.decision === "approved" ? "verified" : "rejected",
      verifiedAt: args.decision === "approved" ? now : undefined,
      updatedAt: now,
    });
  },
});

// Action to verify company with FMCSA (called from admin dashboard)
export const verifyWithFMCSA = action({
  args: {
    verificationId: v.id("companyVerifications"),
  },
  handler: async (ctx, args): Promise<Record<string, unknown>> => {
    // Get verification
    const verification = await ctx.runQuery(internal.verification.getCompanyVerificationInternal, {
      verificationId: args.verificationId,
    });

    if (!verification) throw new Error("Verification not found");

    const dotNumber: string | undefined = verification.dotNumber;
    if (!dotNumber) {
      throw new Error("DOT number required for FMCSA verification");
    }

    try {
      // FMCSA SAFER Web Services API
      // In production, you would use the actual API with key from Convex env vars
      // const fmcsaApiKey = await ctx.runQuery(internal.config.getFmcsaKey);
      // const response = await fetch(`https://mobile.fmcsa.dot.gov/qc/services/carriers/${dotNumber}?webKey=${fmcsaApiKey}`);
      
      // For now, return mock data structure
      const mockFmcsaData: Record<string, unknown> = {
        dotNumber: dotNumber,
        legalName: verification.companyName,
        dbaName: verification.dbaName,
        authorityStatus: "AUTHORIZED",
        insuranceOnFile: true,
        safetyRating: "SATISFACTORY",
        totalDrivers: 5,
        totalPowerUnits: 3,
      };

      // Update verification with FMCSA data
      await ctx.runMutation(internal.verification.updateFMCSAData, {
        verificationId: args.verificationId,
        fmcsaData: mockFmcsaData,
      });

      return mockFmcsaData;
    } catch (error) {
      console.error("FMCSA verification failed:", error);
      throw new Error("Failed to verify with FMCSA");
    }
  },
});

// Internal query for FMCSA action
export const getCompanyVerificationInternal = internalQuery({
  args: { verificationId: v.id("companyVerifications") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.verificationId);
  },
});

// Internal mutation to update FMCSA data
export const updateFMCSAData = internalMutation({
  args: {
    verificationId: v.id("companyVerifications"),
    fmcsaData: v.any(),
  },
  handler: async (ctx, args) => {
    const data = args.fmcsaData as Record<string, unknown>;
    await ctx.db.patch(args.verificationId, {
      fmcsaData: args.fmcsaData,
      authorityStatus: data.authorityStatus as string | undefined,
      insuranceOnFile: data.insuranceOnFile as boolean | undefined,
      safetyRating: data.safetyRating as string | undefined,
      totalDrivers: data.totalDrivers as number | undefined,
      totalPowerUnits: data.totalPowerUnits as number | undefined,
      updatedAt: Date.now(),
    });
  },
});
