"use client";

import { useState, useRef, useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { format, isToday, isYesterday } from "date-fns";
import { api } from "../../../../../../convex/_generated/api";
import { Id } from "../../../../../../convex/_generated/dataModel";
import {
  Send,
  Paperclip,
  Smile,
  Phone,
  Video,
  MoreVertical,
  MapPin,
  FileText,
  Mic,
  Image as ImageIcon,
  CheckCheck,
  Check,
  Shield,
} from "lucide-react";
import Image from "next/image";

export default function ChatDetailPage() {
  const params = useParams();
  const conversationId = params.id as Id<"conversations">;
  
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Queries
  const conversation = useQuery(api.conversations.get, { conversationId });
  const messages = useQuery(api.messages.list, { conversationId, limit: 100 });
  const currentUser = useQuery(api.users.me);

  // Mutations
  const sendMessage = useMutation(api.messages.send);
  const markAsRead = useMutation(api.messages.markAsRead);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mark messages as read
  useEffect(() => {
    if (messages && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.senderId !== currentUser?._id) {
        markAsRead({ conversationId, messageId: lastMessage._id });
      }
    }
  }, [messages, currentUser, conversationId, markAsRead]);

  const handleSend = async () => {
    if (!message.trim() || sending) return;

    setSending(true);
    try {
      await sendMessage({
        conversationId,
        content: message.trim(),
        contentType: "text",
      });
      setMessage("");
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatMessageTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return format(date, "h:mm a");
  };

  const formatDateHeader = (timestamp: number) => {
    const date = new Date(timestamp);
    if (isToday(date)) return "Today";
    if (isYesterday(date)) return "Yesterday";
    return format(date, "MMMM d, yyyy");
  };

  if (!conversation || !messages || !currentUser) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-fleet-500"></div>
      </div>
    );
  }

  // Get other participant for direct messages
  const otherParticipant =
    conversation.type === "direct"
      ? conversation.participants.find((p) => p.id !== currentUser._id)
      : null;

  const headerTitle =
    conversation.type === "direct"
      ? otherParticipant?.displayName || "Chat"
      : conversation.name || "Group";

  // Group messages by date
  let lastDate = "";

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-dark-700 bg-dark-800">
        <div className="flex items-center gap-3">
          {conversation.avatarUrl || otherParticipant?.avatarUrl ? (
            <Image
              src={conversation.avatarUrl || otherParticipant?.avatarUrl || ""}
              alt={headerTitle}
              width={40}
              height={40}
              className="rounded-full"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-fleet-600 flex items-center justify-center">
              <span className="text-sm font-semibold text-white">
                {headerTitle.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-white">{headerTitle}</h2>
              {otherParticipant && (
                <span className="verified-badge">
                  <Shield className="w-3 h-3" />
                  Verified
                </span>
              )}
            </div>
            <p className="text-xs text-dark-400">
              {otherParticipant?.isOnline
                ? "Online"
                : conversation.type === "group"
                  ? `${conversation.participants.length} members`
                  : "Offline"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="btn-ghost p-2">
            <Phone className="w-5 h-5" />
          </button>
          <button className="btn-ghost p-2">
            <Video className="w-5 h-5" />
          </button>
          <button className="btn-ghost p-2">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => {
          const isMe = msg.senderId === currentUser._id;
          const showDateHeader =
            formatDateHeader(msg.createdAt) !== lastDate;
          if (showDateHeader) lastDate = formatDateHeader(msg.createdAt);

          const showAvatar =
            !isMe &&
            (index === 0 || messages[index - 1]?.senderId !== msg.senderId);

          return (
            <div key={msg._id}>
              {/* Date Header */}
              {showDateHeader && (
                <div className="flex items-center justify-center my-4">
                  <span className="text-xs text-dark-500 bg-dark-800 px-3 py-1 rounded-full">
                    {lastDate}
                  </span>
                </div>
              )}

              {/* Message */}
              <div
                className={`flex ${isMe ? "justify-end" : "justify-start"} ${
                  showAvatar ? "mt-4" : "mt-1"
                }`}
              >
                <div
                  className={`flex items-end gap-2 max-w-[70%] ${
                    isMe ? "flex-row-reverse" : ""
                  }`}
                >
                  {/* Avatar */}
                  {!isMe && showAvatar && (
                    <div className="w-8 h-8 rounded-full bg-fleet-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-semibold text-white">
                        {msg.sender?.displayName?.charAt(0).toUpperCase() || "?"}
                      </span>
                    </div>
                  )}
                  {!isMe && !showAvatar && <div className="w-8" />}

                  {/* Message Bubble */}
                  <div
                    className={`group relative ${
                      isMe ? "message-sent" : "message-received"
                    } px-4 py-2`}
                  >
                    {/* Sender name (for groups) */}
                    {!isMe &&
                      showAvatar &&
                      conversation.type !== "direct" && (
                        <p className="text-xs font-medium text-fleet-400 mb-1">
                          {msg.sender?.displayName}
                        </p>
                      )}

                    {/* Content */}
                    {msg.isDeleted ? (
                      <p className="text-dark-500 italic">
                        This message was deleted
                      </p>
                    ) : (
                      <>
                        {msg.contentType === "text" && (
                          <p className="text-sm whitespace-pre-wrap">
                            {msg.content}
                          </p>
                        )}
                        {msg.contentType === "location" && msg.location && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            <span className="text-sm">
                              {msg.location.address ||
                                `${msg.location.latitude}, ${msg.location.longitude}`}
                            </span>
                          </div>
                        )}
                        {msg.contentType === "load_update" && msg.loadUpdate && (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              <span className="text-sm font-medium">
                                Load Update
                              </span>
                            </div>
                            <p className="text-sm">
                              Status: {msg.loadUpdate.status}
                            </p>
                            {msg.loadUpdate.location && (
                              <p className="text-sm text-dark-400">
                                Location: {msg.loadUpdate.location}
                              </p>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {/* Time and status */}
                    <div
                      className={`flex items-center gap-1 mt-1 ${
                        isMe ? "justify-end" : ""
                      }`}
                    >
                      <span className="text-[10px] text-dark-500">
                        {formatMessageTime(msg.createdAt)}
                      </span>
                      {msg.isEdited && (
                        <span className="text-[10px] text-dark-500">
                          • edited
                        </span>
                      )}
                      {isMe && (
                        <CheckCheck className="w-3.5 h-3.5 text-fleet-400" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-dark-700 bg-dark-800">
        <div className="flex items-end gap-2">
          {/* Attachment buttons */}
          <div className="flex gap-1">
            <button className="btn-ghost p-2">
              <Paperclip className="w-5 h-5" />
            </button>
            <button className="btn-ghost p-2">
              <ImageIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Input */}
          <div className="flex-1 relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              rows={1}
              className="w-full px-4 py-3 bg-dark-700 rounded-2xl text-sm text-dark-100 placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-fleet-500 resize-none max-h-32"
              style={{
                minHeight: "44px",
              }}
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2">
              <Smile className="w-5 h-5 text-dark-500 hover:text-dark-400" />
            </button>
          </div>

          {/* Send/Mic button */}
          {message.trim() ? (
            <button
              onClick={handleSend}
              disabled={sending}
              className="btn-primary p-3 rounded-full"
            >
              <Send className="w-5 h-5" />
            </button>
          ) : (
            <button className="btn-ghost p-3">
              <Mic className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

