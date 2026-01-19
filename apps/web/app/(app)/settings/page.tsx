"use client";

import { useState } from "react";
import { useUser, useClerk } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import {
  User,
  Bell,
  Lock,
  Shield,
  Palette,
  HelpCircle,
  FileText,
  LogOut,
  ChevronRight,
  Camera,
  Check,
} from "lucide-react";
import Image from "next/image";

export default function SettingsPage() {
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();
  const user = useQuery(api.users.me);
  const verification = useQuery(api.verification.getMyVerification);

  const [activeSection, setActiveSection] = useState<string | null>(null);

  const handleSignOut = () => {
    signOut();
  };

  if (!user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-fleet-500" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-dark-900">
      <div className="max-w-2xl mx-auto py-8 px-4">
        {/* Header */}
        <h1 className="text-2xl font-bold text-white mb-8">Settings</h1>

        {/* Profile Section */}
        <div className="card mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              {user.avatarUrl ? (
                <Image
                  src={user.avatarUrl}
                  alt={user.displayName}
                  width={80}
                  height={80}
                  className="rounded-full"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-fleet-600 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">
                    {user.displayName?.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <button className="absolute bottom-0 right-0 w-8 h-8 bg-fleet-600 rounded-full flex items-center justify-center border-2 border-dark-800 hover:bg-fleet-700 transition-colors">
                <Camera className="w-4 h-4 text-white" />
              </button>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">
                {user.displayName}
              </h2>
              <p className="text-dark-400">{user.phone}</p>
              <div className="flex items-center gap-2 mt-2">
                {user.verificationStatus === "verified" ? (
                  <span className="verified-badge">
                    <Check className="w-3 h-3" />
                    Verified
                  </span>
                ) : (
                  <span className="pending-badge">
                    <Shield className="w-3 h-3" />
                    {user.verificationStatus === "in_review"
                      ? "Under Review"
                      : "Pending"}
                  </span>
                )}
                <span
                  className={`badge-${user.userType} inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium`}
                >
                  {user.userType === "driver"
                    ? "CDL Driver"
                    : user.userType === "company"
                      ? "Motor Carrier"
                      : user.userType === "broker"
                        ? "Freight Broker"
                        : "Shipper"}
                </span>
              </div>
            </div>
          </div>

          {/* Verification Details */}
          {verification && (
            <div className="bg-dark-700/50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-dark-300 mb-3">
                Verification Details
              </h3>
              {verification.type === "driver" ? (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-dark-400">CDL Number</span>
                    <span className="text-white font-medium">
                      {verification.cdlNumber} ({verification.cdlState})
                    </span>
                  </div>
                  {verification.fmcsaVerified && (
                    <div className="flex items-center gap-2 text-emerald-400">
                      <Shield className="w-4 h-4" />
                      <span>FMCSA Verified</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-dark-400">Company</span>
                    <span className="text-white font-medium">
                      {verification.companyName}
                    </span>
                  </div>
                  {verification.mcNumber && (
                    <div className="flex justify-between">
                      <span className="text-dark-400">MC Number</span>
                      <span className="text-white font-medium">
                        {verification.mcNumber}
                      </span>
                    </div>
                  )}
                  {verification.dotNumber && (
                    <div className="flex justify-between">
                      <span className="text-dark-400">DOT Number</span>
                      <span className="text-white font-medium">
                        {verification.dotNumber}
                      </span>
                    </div>
                  )}
                  {verification.authorityStatus && (
                    <div className="flex items-center gap-2 text-emerald-400">
                      <Shield className="w-4 h-4" />
                      <span>{verification.authorityStatus}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Settings Menu */}
        <div className="space-y-2">
          <SettingsItem
            icon={User}
            label="Edit Profile"
            description="Update your name, bio, and profile photo"
            onClick={() => setActiveSection("profile")}
          />
          <SettingsItem
            icon={Bell}
            label="Notifications"
            description="Manage push notifications and sounds"
            onClick={() => setActiveSection("notifications")}
          />
          <SettingsItem
            icon={Lock}
            label="Privacy & Security"
            description="Blocked users, read receipts, encryption"
            onClick={() => setActiveSection("privacy")}
          />
          <SettingsItem
            icon={Palette}
            label="Appearance"
            description="Theme, font size, chat bubbles"
            onClick={() => setActiveSection("appearance")}
          />
          <SettingsItem
            icon={HelpCircle}
            label="Help & Support"
            description="FAQ, contact support, report an issue"
            onClick={() => setActiveSection("help")}
          />
          <SettingsItem
            icon={FileText}
            label="Terms & Privacy Policy"
            description="Legal documents and policies"
            onClick={() => setActiveSection("legal")}
          />
        </div>

        {/* Sign Out */}
        <button
          onClick={handleSignOut}
          className="w-full mt-6 flex items-center justify-center gap-2 py-3 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>

        {/* Version */}
        <p className="text-center text-dark-500 text-sm mt-6">
          FleetChat v1.0.0
        </p>
      </div>
    </div>
  );
}

interface SettingsItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  description: string;
  onClick: () => void;
}

function SettingsItem({
  icon: Icon,
  label,
  description,
  onClick,
}: SettingsItemProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 p-4 rounded-lg bg-dark-800 hover:bg-dark-700 transition-colors text-left"
    >
      <div className="w-10 h-10 rounded-lg bg-dark-700 flex items-center justify-center">
        <Icon className="w-5 h-5 text-dark-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-white">{label}</p>
        <p className="text-sm text-dark-400 truncate">{description}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-dark-500" />
    </button>
  );
}

