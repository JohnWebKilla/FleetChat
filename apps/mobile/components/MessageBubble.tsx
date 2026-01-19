import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import { useVoicePlayer } from "../hooks/useVoiceMessage";
import { Id } from "../../../convex/_generated/dataModel";

interface MessageBubbleProps {
  message: {
    _id: Id<"messages">;
    content: string;
    contentType: "text" | "image" | "file" | "voice" | "location" | "load_update" | "system";
    isDeleted: boolean;
    isEdited: boolean;
    createdAt: number;
    fileMetadata?: {
      name: string;
      size: number;
      mimeType: string;
      width?: number;
      height?: number;
      duration?: number;
    };
    location?: {
      latitude: number;
      longitude: number;
      address?: string;
    };
    loadUpdate?: {
      loadId: string;
      status: string;
      location?: string;
      eta?: number;
    };
    sender?: {
      displayName: string;
      avatarUrl?: string;
    } | null;
  };
  isMe: boolean;
  showSender: boolean;
  showAvatar: boolean;
  fileUrl?: string | null;
}

export function MessageBubble({
  message,
  isMe,
  showSender,
  showAvatar,
  fileUrl,
}: MessageBubbleProps) {
  const { isPlaying, currentUri, playVoiceMessage } = useVoicePlayer();
  const isThisPlaying = isPlaying && currentUri === fileUrl;

  const renderContent = () => {
    if (message.isDeleted) {
      return (
        <Text style={[styles.text, styles.deletedText]}>
          This message was deleted
        </Text>
      );
    }

    switch (message.contentType) {
      case "text":
        return (
          <Text style={[styles.text, isMe && styles.textMe]}>
            {message.content}
          </Text>
        );

      case "image":
        return (
          <TouchableOpacity style={styles.imageContainer}>
            {fileUrl ? (
              <Image
                source={{ uri: fileUrl }}
                style={[
                  styles.image,
                  message.fileMetadata?.width && message.fileMetadata?.height
                    ? {
                        aspectRatio:
                          message.fileMetadata.width / message.fileMetadata.height,
                      }
                    : {},
                ]}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="image-outline" size={32} color="#64748B" />
              </View>
            )}
          </TouchableOpacity>
        );

      case "file":
        return (
          <TouchableOpacity style={styles.fileContainer}>
            <View style={styles.fileIcon}>
              <Ionicons name="document" size={24} color="#3B82F6" />
            </View>
            <View style={styles.fileInfo}>
              <Text style={[styles.fileName, isMe && styles.textMe]} numberOfLines={1}>
                {message.fileMetadata?.name || "Document"}
              </Text>
              <Text style={styles.fileSize}>
                {formatFileSize(message.fileMetadata?.size || 0)}
              </Text>
            </View>
            <Ionicons name="download-outline" size={20} color={isMe ? "#FFFFFF" : "#3B82F6"} />
          </TouchableOpacity>
        );

      case "voice":
        return (
          <TouchableOpacity
            style={styles.voiceContainer}
            onPress={() => fileUrl && playVoiceMessage(fileUrl)}
          >
            <View style={[styles.playButton, isThisPlaying && styles.playButtonActive]}>
              <Ionicons
                name={isThisPlaying ? "pause" : "play"}
                size={20}
                color="#FFFFFF"
              />
            </View>
            <View style={styles.voiceWaves}>
              {[...Array(20)].map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.voiceWave,
                    {
                      height: Math.random() * 16 + 8,
                      backgroundColor: isMe ? "#FFFFFF" : "#3B82F6",
                    },
                  ]}
                />
              ))}
            </View>
            <Text style={[styles.voiceDuration, isMe && styles.textMe]}>
              {formatDuration(message.fileMetadata?.duration || 0)}
            </Text>
          </TouchableOpacity>
        );

      case "location":
        return (
          <TouchableOpacity style={styles.locationContainer}>
            <View style={styles.locationMap}>
              <Ionicons name="location" size={32} color="#EF4444" />
            </View>
            <Text style={[styles.locationText, isMe && styles.textMe]} numberOfLines={2}>
              {message.location?.address ||
                `${message.location?.latitude.toFixed(4)}, ${message.location?.longitude.toFixed(4)}`}
            </Text>
          </TouchableOpacity>
        );

      case "load_update":
        return (
          <View style={styles.loadUpdateContainer}>
            <View style={styles.loadUpdateHeader}>
              <Ionicons name="cube" size={18} color={isMe ? "#FFFFFF" : "#3B82F6"} />
              <Text style={[styles.loadUpdateTitle, isMe && styles.textMe]}>
                Load Update
              </Text>
            </View>
            <View style={styles.loadUpdateContent}>
              <View style={styles.loadUpdateRow}>
                <Text style={styles.loadUpdateLabel}>Status</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{message.loadUpdate?.status}</Text>
                </View>
              </View>
              {message.loadUpdate?.location && (
                <View style={styles.loadUpdateRow}>
                  <Text style={styles.loadUpdateLabel}>Location</Text>
                  <Text style={[styles.loadUpdateValue, isMe && styles.textMe]}>
                    {message.loadUpdate.location}
                  </Text>
                </View>
              )}
              {message.loadUpdate?.eta && (
                <View style={styles.loadUpdateRow}>
                  <Text style={styles.loadUpdateLabel}>ETA</Text>
                  <Text style={[styles.loadUpdateValue, isMe && styles.textMe]}>
                    {format(message.loadUpdate.eta, "MMM d, h:mm a")}
                  </Text>
                </View>
              )}
            </View>
          </View>
        );

      case "system":
        return (
          <Text style={styles.systemText}>{message.content}</Text>
        );

      default:
        return null;
    }
  };

  // System messages are rendered differently
  if (message.contentType === "system") {
    return (
      <View style={styles.systemContainer}>
        {renderContent()}
      </View>
    );
  }

  return (
    <View style={[styles.row, isMe && styles.rowMe]}>
      {/* Avatar */}
      {!isMe && showAvatar && (
        <View style={styles.avatar}>
          {message.sender?.avatarUrl ? (
            <Image
              source={{ uri: message.sender.avatarUrl }}
              style={styles.avatarImage}
            />
          ) : (
            <Text style={styles.avatarText}>
              {message.sender?.displayName?.charAt(0).toUpperCase() || "?"}
            </Text>
          )}
        </View>
      )}
      {!isMe && !showAvatar && <View style={styles.avatarSpacer} />}

      {/* Bubble */}
      <View style={[styles.bubble, isMe ? styles.bubbleSent : styles.bubbleReceived]}>
        {/* Sender name */}
        {!isMe && showSender && (
          <Text style={styles.senderName}>{message.sender?.displayName}</Text>
        )}

        {/* Content */}
        {renderContent()}

        {/* Footer */}
        <View style={[styles.footer, isMe && styles.footerMe]}>
          {message.isEdited && (
            <Text style={styles.edited}>edited</Text>
          )}
          <Text style={styles.time}>
            {format(message.createdAt, "h:mm a")}
          </Text>
          {isMe && (
            <Ionicons name="checkmark-done" size={14} color="#3B82F6" />
          )}
        </View>
      </View>
    </View>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    marginVertical: 2,
    alignItems: "flex-end",
  },
  rowMe: {
    flexDirection: "row-reverse",
  },
  avatar: {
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
  bubble: {
    maxWidth: "75%",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  bubbleSent: {
    backgroundColor: "#3B82F6",
    borderBottomRightRadius: 4,
  },
  bubbleReceived: {
    backgroundColor: "#1E293B",
    borderBottomLeftRadius: 4,
  },
  senderName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#3B82F6",
    marginBottom: 4,
  },
  text: {
    fontSize: 15,
    color: "#F8FAFC",
    lineHeight: 20,
  },
  textMe: {
    color: "#FFFFFF",
  },
  deletedText: {
    fontStyle: "italic",
    color: "#94A3B8",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 4,
  },
  footerMe: {
    justifyContent: "flex-end",
  },
  edited: {
    fontSize: 10,
    color: "#94A3B8",
  },
  time: {
    fontSize: 10,
    color: "#94A3B8",
  },
  // Image
  imageContainer: {
    borderRadius: 8,
    overflow: "hidden",
    marginVertical: 4,
  },
  image: {
    width: 200,
    minHeight: 100,
    maxHeight: 300,
    borderRadius: 8,
  },
  imagePlaceholder: {
    width: 200,
    height: 150,
    backgroundColor: "#334155",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  // File
  fileContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 8,
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 8,
    marginVertical: 4,
  },
  fileIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#3B82F620",
    justifyContent: "center",
    alignItems: "center",
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#F8FAFC",
  },
  fileSize: {
    fontSize: 12,
    color: "#94A3B8",
  },
  // Voice
  voiceContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
    minWidth: 180,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
  },
  playButtonActive: {
    backgroundColor: "#EF4444",
  },
  voiceWaves: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  voiceWave: {
    width: 3,
    borderRadius: 1.5,
    opacity: 0.7,
  },
  voiceDuration: {
    fontSize: 12,
    color: "#94A3B8",
    minWidth: 35,
  },
  // Location
  locationContainer: {
    marginVertical: 4,
  },
  locationMap: {
    width: 200,
    height: 100,
    backgroundColor: "#334155",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    color: "#F8FAFC",
  },
  // Load Update
  loadUpdateContainer: {
    minWidth: 200,
  },
  loadUpdateHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  loadUpdateTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#F8FAFC",
  },
  loadUpdateContent: {
    gap: 6,
  },
  loadUpdateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  loadUpdateLabel: {
    fontSize: 13,
    color: "#94A3B8",
  },
  loadUpdateValue: {
    fontSize: 13,
    color: "#F8FAFC",
  },
  statusBadge: {
    backgroundColor: "#10B98120",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#10B981",
  },
  // System
  systemContainer: {
    alignItems: "center",
    paddingVertical: 8,
  },
  systemText: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    backgroundColor: "#1E293B",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
});

