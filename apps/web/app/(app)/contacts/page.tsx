"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import {
  Search,
  UserPlus,
  MessageSquare,
  Star,
  StarOff,
  MoreVertical,
  Shield,
  Truck,
  Building2,
  Package,
  ArrowLeftRight,
} from "lucide-react";
import Image from "next/image";

const USER_TYPE_CONFIG = {
  driver: { icon: Truck, color: "text-blue-400", bg: "bg-blue-500/20", label: "Driver" },
  company: { icon: Building2, color: "text-purple-400", bg: "bg-purple-500/20", label: "Carrier" },
  broker: { icon: ArrowLeftRight, color: "text-orange-400", bg: "bg-orange-500/20", label: "Broker" },
  shipper: { icon: Package, color: "text-teal-400", bg: "bg-teal-500/20", label: "Shipper" },
};

export default function ContactsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"contacts" | "search">("contacts");

  // Queries
  const contacts = useQuery(api.users.getContacts);
  const searchResults = useQuery(
    api.users.search,
    searchQuery.length >= 2 ? { query: searchQuery } : "skip"
  );

  // Mutations
  const getOrCreateDirect = useMutation(api.conversations.getOrCreateDirect);
  const addContact = useMutation(api.users.addContact);

  const handleStartChat = async (userId: Id<"users">) => {
    try {
      const conversationId = await getOrCreateDirect({ otherUserId: userId });
      router.push(`/chat/${conversationId}`);
    } catch (error) {
      console.error("Failed to start chat:", error);
    }
  };

  const handleAddContact = async (userId: Id<"users">) => {
    try {
      await addContact({ contactUserId: userId });
    } catch (error) {
      console.error("Failed to add contact:", error);
    }
  };

  // Group contacts alphabetically
  const groupedContacts = contacts?.reduce(
    (acc, contact) => {
      const letter = contact.displayName.charAt(0).toUpperCase();
      if (!acc[letter]) acc[letter] = [];
      acc[letter].push(contact);
      return acc;
    },
    {} as Record<string, typeof contacts>
  );

  const sortedLetters = groupedContacts ? Object.keys(groupedContacts).sort() : [];

  return (
    <div className="flex-1 flex flex-col bg-dark-900">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-dark-700">
        <h1 className="text-xl font-semibold text-white">Contacts</h1>
      </div>

      {/* Search and Tabs */}
      <div className="p-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
          <input
            type="text"
            placeholder="Search verified users..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value.length >= 2) setActiveTab("search");
            }}
            className="w-full pl-10 pr-4 py-2.5 bg-dark-800 rounded-lg text-sm text-dark-100 placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-fleet-500"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("contacts")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "contacts"
                ? "bg-fleet-600 text-white"
                : "bg-dark-800 text-dark-400 hover:text-white"
            }`}
          >
            My Contacts
          </button>
          <button
            onClick={() => setActiveTab("search")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "search"
                ? "bg-fleet-600 text-white"
                : "bg-dark-800 text-dark-400 hover:text-white"
            }`}
          >
            Find Users
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4">
        {activeTab === "contacts" ? (
          sortedLetters.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-dark-800 rounded-full flex items-center justify-center mb-4">
                <UserPlus className="w-8 h-8 text-dark-500" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">No contacts yet</h3>
              <p className="text-dark-400 text-sm max-w-xs">
                Search for verified users to add them as contacts
              </p>
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {sortedLetters.map((letter) => (
                <div key={letter}>
                  <div className="text-xs font-semibold text-dark-500 uppercase tracking-wider py-2">
                    {letter}
                  </div>
                  <div className="space-y-1">
                    {groupedContacts![letter].map((contact) => {
                      const typeConfig = USER_TYPE_CONFIG[contact.userType as keyof typeof USER_TYPE_CONFIG];
                      const Icon = typeConfig?.icon || Truck;

                      return (
                        <div
                          key={contact.id}
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-dark-800 transition-colors group"
                        >
                          {/* Avatar */}
                          <div className="relative">
                            {contact.avatarUrl ? (
                              <Image
                                src={contact.avatarUrl}
                                alt={contact.displayName}
                                width={44}
                                height={44}
                                className="rounded-full"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-full bg-fleet-600 flex items-center justify-center">
                                <span className="text-lg font-semibold text-white">
                                  {contact.displayName.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            )}
                            {contact.isOnline && (
                              <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-dark-900" />
                            )}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-white truncate">
                                {contact.displayName}
                              </span>
                              {contact.verificationStatus === "verified" && (
                                <Shield className="w-4 h-4 text-emerald-500" />
                              )}
                              {contact.isFavorite && (
                                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                              )}
                            </div>
                            <div className={`inline-flex items-center gap-1 text-xs ${typeConfig?.color}`}>
                              <Icon className="w-3 h-3" />
                              {typeConfig?.label}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleStartChat(contact.userId)}
                              className="p-2 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-white"
                            >
                              <MessageSquare className="w-5 h-5" />
                            </button>
                            <button className="p-2 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-white">
                              <MoreVertical className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          // Search Results
          <div className="pb-4">
            {searchQuery.length < 2 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Search className="w-12 h-12 text-dark-600 mb-4" />
                <p className="text-dark-400">Enter at least 2 characters to search</p>
              </div>
            ) : searchResults === undefined ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-fleet-500" />
              </div>
            ) : searchResults.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Search className="w-12 h-12 text-dark-600 mb-4" />
                <h3 className="text-lg font-medium text-white mb-2">No users found</h3>
                <p className="text-dark-400 text-sm">Try a different search term</p>
              </div>
            ) : (
              <div className="space-y-1">
                {searchResults.map((user) => {
                  const typeConfig = USER_TYPE_CONFIG[user.userType as keyof typeof USER_TYPE_CONFIG];
                  const Icon = typeConfig?.icon || Truck;
                  const isContact = contacts?.some((c) => c.userId === user.id);

                  return (
                    <div
                      key={user.id}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-dark-800 transition-colors group"
                    >
                      {/* Avatar */}
                      <div className="relative">
                        {user.avatarUrl ? (
                          <Image
                            src={user.avatarUrl}
                            alt={user.displayName}
                            width={44}
                            height={44}
                            className="rounded-full"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-fleet-600 flex items-center justify-center">
                            <span className="text-lg font-semibold text-white">
                              {user.displayName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-white truncate">
                            {user.displayName}
                          </span>
                          {user.verificationStatus === "verified" && (
                            <Shield className="w-4 h-4 text-emerald-500" />
                          )}
                        </div>
                        <div className={`inline-flex items-center gap-1 text-xs ${typeConfig?.color}`}>
                          <Icon className="w-3 h-3" />
                          {typeConfig?.label}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleStartChat(user.id)}
                          className="btn-secondary text-sm"
                        >
                          <MessageSquare className="w-4 h-4" />
                          Message
                        </button>
                        {!isContact && (
                          <button
                            onClick={() => handleAddContact(user.id)}
                            className="btn-ghost p-2"
                          >
                            <UserPlus className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

