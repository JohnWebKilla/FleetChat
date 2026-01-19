"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { formatDistanceToNow } from "date-fns";
import { api } from "../../../../../convex/_generated/api";
import {
  MessageSquare,
  Search,
  Pin,
  Volume2,
  VolumeX,
  Archive,
  MoreHorizontal,
} from "lucide-react";
import Image from "next/image";

export default function ChatPage() {
  const router = useRouter();
  const conversations = useQuery(api.conversations.list);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConversations = conversations?.filter((conv) =>
    conv.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (conversations === undefined) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-fleet-500"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex">
      {/* Conversations List */}
      <div className="w-96 border-r border-dark-700 flex flex-col bg-dark-900">
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-dark-700">
          <h1 className="text-lg font-semibold text-white">Messages</h1>
          <button className="btn-ghost p-2">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-dark-800 rounded-lg text-sm text-dark-100 placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-fleet-500"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <MessageSquare className="w-12 h-12 text-dark-600 mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">
                No conversations
              </h3>
              <p className="text-dark-400 text-sm">
                Start chatting with verified trucking professionals
              </p>
            </div>
          ) : (
            <div className="divide-y divide-dark-800">
              {filteredConversations?.map((conversation) => (
                <button
                  key={conversation._id}
                  onClick={() => router.push(`/chat/${conversation._id}`)}
                  className="w-full p-4 flex items-start gap-3 hover:bg-dark-800 transition-colors text-left"
                >
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    {conversation.avatarUrl ? (
                      <Image
                        src={conversation.avatarUrl}
                        alt={conversation.name || ""}
                        width={48}
                        height={48}
                        className="rounded-full"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-fleet-600 flex items-center justify-center">
                        <span className="text-lg font-semibold text-white">
                          {conversation.name?.charAt(0).toUpperCase() || "?"}
                        </span>
                      </div>
                    )}
                    {conversation.participation.isPinned && (
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center border-2 border-dark-900">
                        <Pin className="w-2.5 h-2.5 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-white truncate">
                        {conversation.name || "Unknown"}
                      </span>
                      <span className="text-xs text-dark-500">
                        {conversation.lastMessageAt
                          ? formatDistanceToNow(conversation.lastMessageAt, {
                              addSuffix: false,
                            })
                          : ""}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-dark-400 truncate pr-2">
                        {conversation.lastMessageSenderName && (
                          <span className="text-dark-500">
                            {conversation.lastMessageSenderName}:{" "}
                          </span>
                        )}
                        {conversation.lastMessagePreview || "No messages yet"}
                      </p>
                      {conversation.participation.unreadCount > 0 && (
                        <span className="flex-shrink-0 bg-fleet-600 text-white text-xs font-medium px-2 py-0.5 rounded-full">
                          {conversation.participation.unreadCount > 99
                            ? "99+"
                            : conversation.participation.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Empty State / Welcome */}
      <div className="flex-1 flex flex-col items-center justify-center bg-dark-900/50 text-center px-8">
        <div className="w-20 h-20 bg-dark-800 rounded-full flex items-center justify-center mb-6">
          <MessageSquare className="w-10 h-10 text-dark-500" />
        </div>
        <h2 className="text-2xl font-semibold text-white mb-2">
          Welcome to FleetChat
        </h2>
        <p className="text-dark-400 max-w-md">
          Select a conversation to start messaging, or search for verified
          trucking professionals to connect with.
        </p>
      </div>
    </div>
  );
}

