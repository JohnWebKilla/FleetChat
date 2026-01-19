"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth, UserButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import Link from "next/link";
import { api } from "../../../../convex/_generated/api";
import {
  MessageSquare,
  Users,
  Truck,
  Settings,
  Shield,
  Search,
} from "lucide-react";

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  
  // Only query when signed in - pass "skip" to disable query
  const user = useQuery(api.users.me, isSignedIn ? {} : "skip");
  const conversations = useQuery(api.conversations.list, isSignedIn ? {} : "skip");

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-fleet-500"></div>
      </div>
    );
  }

  if (!isSignedIn) {
    router.push("/sign-in");
    return null;
  }

  const totalUnread = conversations?.reduce(
    (sum, c) => sum + (c.participation?.unreadCount ?? 0),
    0
  ) ?? 0;

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-dark-800 border-r border-dark-700 flex flex-col">
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-dark-700">
          <Link href="/chat" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-fleet-600 rounded-xl flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-white">FleetChat</span>
          </Link>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2.5 bg-dark-700 rounded-lg text-sm text-dark-100 placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-fleet-500"
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1">
          <Link
            href="/chat"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-dark-100 hover:bg-dark-700 transition-colors group"
          >
            <MessageSquare className="w-5 h-5 text-dark-400 group-hover:text-fleet-500" />
            <span>Messages</span>
            {totalUnread > 0 && (
              <span className="ml-auto bg-fleet-600 text-white text-xs font-medium px-2 py-0.5 rounded-full">
                {totalUnread > 99 ? "99+" : totalUnread}
              </span>
            )}
          </Link>

          <Link
            href="/contacts"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-dark-100 hover:bg-dark-700 transition-colors group"
          >
            <Users className="w-5 h-5 text-dark-400 group-hover:text-fleet-500" />
            <span>Contacts</span>
          </Link>

          <Link
            href="/loads"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-dark-100 hover:bg-dark-700 transition-colors group"
          >
            <Truck className="w-5 h-5 text-dark-400 group-hover:text-fleet-500" />
            <span>Loads</span>
          </Link>

          <Link
            href="/settings"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-dark-100 hover:bg-dark-700 transition-colors group"
          >
            <Settings className="w-5 h-5 text-dark-400 group-hover:text-fleet-500" />
            <span>Settings</span>
          </Link>
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-dark-700">
          {user && (
            <div className="flex items-center gap-3">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "w-10 h-10",
                  },
                }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {user.displayName}
                </p>
                <div className="flex items-center gap-1">
                  {user.verificationStatus === "verified" ? (
                    <span className="verified-badge">
                      <Shield className="w-3 h-3" />
                      Verified
                    </span>
                  ) : (
                    <span className="pending-badge">
                      <Shield className="w-3 h-3" />
                      Pending
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
