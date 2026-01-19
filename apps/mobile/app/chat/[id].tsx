import { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useQuery, useMutation } from "convex/react";
import { Ionicons } from "@expo/vector-icons";
import { formatDistanceToNow, format, isToday, isYesterday } from "date-fns";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);

  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const conversationId = id as Id<"conversations">;

  // Real-time data from Convex
  const conversation = useQuery(api.conversations.get, { conversationId });
  const messages = useQuery(api.messages.list, { conversationId, limit: 100 });
  const currentUser = useQuery(api.users.me);

  // Mutations
  const sendMessage = useMutation(api.messages.send);
  const markAsRead = useMutation(api.messages.markAsRead);

  // Mark messages as read when viewing
  useEffect(() => {
    if (messages && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.senderId !== currentUser?._id) {
        markAsRead({ conversationId, messageId: lastMessage._id });
      }
    }
  }, [messages]);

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
      // Scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setSending(false);
    }
  };

  const formatMessageTime = (timestamp: number) => {
    const date = new Date(timestamp);
    if (isToday(date)) {
      return format(date, "h:mm a");
    } else if (isYesterday(date)) {
      return "Yesterday " + format(date, "h:mm a");
    }
    return format(date, "MMM d, h:mm a");
  };

  const renderMessage = ({ item, index }: { item: NonNullable<typeof messages>[0]; index: number }) => {
    const isMe = item.senderId === currentUser?._id;
    const showAvatar = !isMe && (index === 0 || messages![index - 1]?.senderId !== item.senderId);
    const showTimestamp = index === 0 || 
      (messages![index - 1]?.createdAt && item.createdAt - messages![index - 1].createdAt > 300000); // 5 min gap

    return (
      <View>
        {showTimestamp && (
          <Text style={styles.timestamp}>{formatMessageTime(item.createdAt)}</Text>
        )}
        <View style={[styles.messageRow, isMe && styles.messageRowMe]}>
          {!isMe && showAvatar && (
            <View style={styles.avatarSmall}>
              {item.sender?.avatarUrl ? (
                <Image source={{ uri: item.sender.avatarUrl }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>
                  {item.sender?.displayName?.charAt(0).toUpperCase() || "?"}
                </Text>
              )}
            </View>
          )}
          {!isMe && !showAvatar && <View style={styles.avatarSpacer} />}
          
          <View style={[styles.messageBubble, isMe ? styles.messageSent : styles.messageReceived]}>
            {!isMe && showAvatar && conversation?.type !== "direct" && (
              <Text style={styles.senderName}>{item.sender?.displayName}</Text>
            )}
            
            {item.isDeleted ? (
              <Text style={[styles.messageText, styles.deletedText]}>
                This message was deleted
              </Text>
            ) : (
              <>
                {item.contentType === "text" && (
                  <Text style={[styles.messageText, isMe && styles.messageTextMe]}>
                    {item.content}
                  </Text>
                )}
                {item.contentType === "image" && item.fileStorageId && (
                  <View style={styles.imageContainer}>
                    <Text style={styles.messageText}>[Image]</Text>
                  </View>
                )}
                {item.contentType === "location" && item.location && (
                  <View style={styles.locationContainer}>
                    <Ionicons name="location" size={16} color={isMe ? "#FFFFFF" : "#3B82F6"} />
                    <Text style={[styles.messageText, isMe && styles.messageTextMe]}>
                      {item.location.address || `${item.location.latitude}, ${item.location.longitude}`}
                    </Text>
                  </View>
                )}
                {item.contentType === "load_update" && item.loadUpdate && (
                  <View style={styles.loadUpdateContainer}>
                    <View style={styles.loadUpdateHeader}>
                      <Ionicons name="cube" size={16} color={isMe ? "#FFFFFF" : "#3B82F6"} />
                      <Text style={[styles.loadUpdateTitle, isMe && styles.messageTextMe]}>
                        Load Update
                      </Text>
                    </View>
                    <Text style={[styles.messageText, isMe && styles.messageTextMe]}>
                      Status: {item.loadUpdate.status}
                    </Text>
                    {item.loadUpdate.location && (
                      <Text style={[styles.messageText, isMe && styles.messageTextMe]}>
                        Location: {item.loadUpdate.location}
                      </Text>
                    )}
                  </View>
                )}
              </>
            )}
            
            {item.isEdited && (
              <Text style={styles.editedLabel}>edited</Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  if (!conversation || !messages || !currentUser) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  // Get other participant for direct messages
  const otherParticipant = conversation.type === "direct"
    ? conversation.participants.find((p: { id: string; displayName: string }) => p.id !== currentUser._id)
    : null;

  const headerTitle = conversation.type === "direct"
    ? otherParticipant?.displayName || "Chat"
    : conversation.name || "Group";

  return (
    <>
      <Stack.Screen
        options={{
          title: headerTitle,
          headerRight: () => (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => {
                // TODO: Open chat info/settings
              }}
            >
              <Ionicons name="information-circle-outline" size={24} color="#F8FAFC" />
            </TouchableOpacity>
          ),
        }}
      />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        {/* Messages List */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => {
            flatListRef.current?.scrollToEnd({ animated: false });
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="chatbubble-outline" size={48} color="#334155" />
              <Text style={styles.emptyText}>No messages yet</Text>
              <Text style={styles.emptySubtext}>Send a message to start the conversation</Text>
            </View>
          }
        />

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.attachButton}>
            <Ionicons name="add-circle-outline" size={28} color="#64748B" />
          </TouchableOpacity>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Message..."
              placeholderTextColor="#64748B"
              value={message}
              onChangeText={setMessage}
              multiline
              maxLength={4000}
            />
          </View>

          {message.trim() ? (
            <TouchableOpacity
              style={[styles.sendButton, sending && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={sending}
            >
              {sending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="send" size={20} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.micButton}>
              <Ionicons name="mic-outline" size={24} color="#64748B" />
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </>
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
  headerButton: {
    padding: 8,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  timestamp: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 12,
    marginVertical: 16,
  },
  messageRow: {
    flexDirection: "row",
    marginVertical: 2,
    alignItems: "flex-end",
  },
  messageRowMe: {
    flexDirection: "row-reverse",
  },
  avatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  avatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },
  avatarSpacer: {
    width: 40,
  },
  messageBubble: {
    maxWidth: "75%",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  messageSent: {
    backgroundColor: "#3B82F6",
    borderBottomRightRadius: 4,
  },
  messageReceived: {
    backgroundColor: "#1E293B",
    borderBottomLeftRadius: 4,
  },
  senderName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#3B82F6",
    marginBottom: 4,
  },
  messageText: {
    fontSize: 16,
    color: "#F8FAFC",
    lineHeight: 22,
  },
  messageTextMe: {
    color: "#FFFFFF",
  },
  deletedText: {
    fontStyle: "italic",
    color: "#94A3B8",
  },
  editedLabel: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
  },
  imageContainer: {
    minWidth: 200,
    minHeight: 150,
    backgroundColor: "#334155",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loadUpdateContainer: {
    minWidth: 180,
  },
  loadUpdateHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  loadUpdateTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F8FAFC",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#F8FAFC",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 8,
    paddingBottom: Platform.OS === "ios" ? 24 : 8,
    backgroundColor: "#0F172A",
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
  },
  attachButton: {
    padding: 8,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: "#1E293B",
    borderRadius: 24,
    paddingHorizontal: 16,
    marginHorizontal: 8,
    maxHeight: 120,
  },
  input: {
    fontSize: 16,
    color: "#F8FAFC",
    paddingVertical: 12,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    opacity: 0.7,
  },
  micButton: {
    padding: 10,
  },
});

