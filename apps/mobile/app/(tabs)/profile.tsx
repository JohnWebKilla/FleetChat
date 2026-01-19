import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { useQuery } from "convex/react";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../../convex/_generated/api";

type UserType = "driver" | "company" | "broker" | "shipper";

const USER_TYPE_COLORS: Record<UserType, string> = {
  driver: "#3B82F6",
  company: "#8B5CF6",
  broker: "#F59E0B",
  shipper: "#14B8A6",
};

const USER_TYPE_LABELS: Record<UserType, string> = {
  driver: "CDL Driver",
  company: "Motor Carrier",
  broker: "Freight Broker",
  shipper: "Shipper",
};

export default function ProfileScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { user: clerkUser } = useUser();
  const user = useQuery(api.users.me);
  const verification = useQuery(api.verification.getMyVerification);

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)");
        },
      },
    ]);
  };

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  const renderVerificationStatus = () => {
    if (user.verificationStatus === "verified") {
      return (
        <View style={styles.verifiedBadge}>
          <Ionicons name="checkmark-circle" size={16} color="#10B981" />
          <Text style={styles.verifiedText}>Verified</Text>
        </View>
      );
    } else if (user.verificationStatus === "in_review") {
      return (
        <View style={styles.pendingBadge}>
          <Ionicons name="time" size={16} color="#F59E0B" />
          <Text style={styles.pendingText}>Under Review</Text>
        </View>
      );
    } else if (user.verificationStatus === "rejected") {
      return (
        <TouchableOpacity
          style={styles.rejectedBadge}
          onPress={() => router.push("/verification")}
        >
          <Ionicons name="close-circle" size={16} color="#EF4444" />
          <Text style={styles.rejectedText}>Rejected - Tap to retry</Text>
        </TouchableOpacity>
      );
    } else {
      return (
        <TouchableOpacity
          style={styles.unverifiedBadge}
          onPress={() => router.push("/verification")}
        >
          <Ionicons name="shield-outline" size={16} color="#3B82F6" />
          <Text style={styles.unverifiedText}>Get Verified</Text>
        </TouchableOpacity>
      );
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {user.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarText}>
                {user.displayName?.charAt(0).toUpperCase() || "?"}
              </Text>
            </View>
          )}
          <TouchableOpacity style={styles.editAvatarButton}>
            <Ionicons name="camera" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <Text style={styles.displayName}>{user.displayName}</Text>
        
        <View style={styles.userTypeContainer}>
          <View
            style={[
              styles.userTypeBadge,
              { backgroundColor: USER_TYPE_COLORS[user.userType as UserType] + "20" },
            ]}
          >
            <Text
              style={[
                styles.userTypeText,
                { color: USER_TYPE_COLORS[user.userType as UserType] },
              ]}
            >
              {USER_TYPE_LABELS[user.userType as UserType]}
            </Text>
          </View>
          {renderVerificationStatus()}
        </View>

        {user.bio && <Text style={styles.bio}>{user.bio}</Text>}
      </View>

      {/* Verification Details */}
      {verification && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verification Details</Text>
          <View style={styles.card}>
            {verification.type === "driver" ? (
              <>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>CDL Number</Text>
                  <Text style={styles.infoValue}>
                    {verification.cdlNumber} ({verification.cdlState})
                  </Text>
                </View>
                {verification.fmcsaVerified && (
                  <View style={styles.fmcsaBadge}>
                    <Ionicons name="shield-checkmark" size={16} color="#10B981" />
                    <Text style={styles.fmcsaText}>FMCSA Verified</Text>
                  </View>
                )}
              </>
            ) : (
              <>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Company</Text>
                  <Text style={styles.infoValue}>{verification.companyName}</Text>
                </View>
                {verification.mcNumber && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>MC Number</Text>
                    <Text style={styles.infoValue}>{verification.mcNumber}</Text>
                  </View>
                )}
                {verification.dotNumber && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>DOT Number</Text>
                    <Text style={styles.infoValue}>{verification.dotNumber}</Text>
                  </View>
                )}
                {verification.authorityStatus && (
                  <View style={styles.authorityBadge}>
                    <Ionicons
                      name={
                        verification.authorityStatus === "AUTHORIZED"
                          ? "checkmark-circle"
                          : "alert-circle"
                      }
                      size={16}
                      color={
                        verification.authorityStatus === "AUTHORIZED"
                          ? "#10B981"
                          : "#F59E0B"
                      }
                    />
                    <Text
                      style={[
                        styles.authorityText,
                        {
                          color:
                            verification.authorityStatus === "AUTHORIZED"
                              ? "#10B981"
                              : "#F59E0B",
                        },
                      ]}
                    >
                      {verification.authorityStatus}
                    </Text>
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      )}

      {/* Settings Menu */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Settings</Text>
        <View style={styles.menu}>
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="person-outline" size={22} color="#94A3B8" />
              <Text style={styles.menuItemText}>Edit Profile</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="notifications-outline" size={22} color="#94A3B8" />
              <Text style={styles.menuItemText}>Notifications</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="lock-closed-outline" size={22} color="#94A3B8" />
              <Text style={styles.menuItemText}>Privacy & Security</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="color-palette-outline" size={22} color="#94A3B8" />
              <Text style={styles.menuItemText}>Appearance</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="help-circle-outline" size={22} color="#94A3B8" />
              <Text style={styles.menuItemText}>Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="document-text-outline" size={22} color="#94A3B8" />
              <Text style={styles.menuItemText}>Terms & Privacy Policy</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Sign Out */}
      <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
        <Ionicons name="log-out-outline" size={22} color="#EF4444" />
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      {/* Version */}
      <Text style={styles.version}>FleetChat v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0F172A",
  },
  loadingText: {
    color: "#94A3B8",
    fontSize: 16,
  },
  header: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#0F172A",
  },
  displayName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#F8FAFC",
    marginBottom: 8,
  },
  userTypeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  userTypeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  userTypeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#10B98120",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#10B981",
  },
  pendingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F59E0B20",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pendingText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#F59E0B",
  },
  rejectedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#EF444420",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rejectedText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#EF4444",
  },
  unverifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#3B82F620",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  unverifiedText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#3B82F6",
  },
  bio: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    paddingHorizontal: 32,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: "#1E293B",
    borderRadius: 12,
    padding: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },
  infoLabel: {
    fontSize: 14,
    color: "#94A3B8",
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#F8FAFC",
  },
  fmcsaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    paddingTop: 8,
  },
  fmcsaText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#10B981",
  },
  authorityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    paddingTop: 8,
  },
  authorityText: {
    fontSize: 13,
    fontWeight: "500",
  },
  menu: {
    backgroundColor: "#1E293B",
    borderRadius: 12,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuItemText: {
    fontSize: 16,
    color: "#F8FAFC",
  },
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 14,
    backgroundColor: "#1E293B",
    borderRadius: 12,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#EF4444",
  },
  version: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 12,
    marginBottom: 32,
  },
});

