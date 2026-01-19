import { useState, useRef } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
  Keyboard,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { useFileUpload } from "../hooks/useFileUpload";
import { useVoiceMessage } from "../hooks/useVoiceMessage";
import { useLocation } from "../hooks/useLocation";
import { AttachmentMenu } from "./AttachmentMenu";
import { VoiceRecordingOverlay } from "./VoiceRecordingOverlay";

interface ChatInputProps {
  conversationId: Id<"conversations">;
  onMessageSent?: () => void;
}

export function ChatInput({ conversationId, onMessageSent }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [showAttachments, setShowAttachments] = useState(false);
  const [sending, setSending] = useState(false);
  const inputRef = useRef<TextInput>(null);

  // Hooks
  const { pickImage, takePhoto, pickDocument, uploading: fileUploading } = useFileUpload();
  const { isRecording, formattedDuration, startRecording, stopRecording, cancelRecording } = useVoiceMessage();
  const { getCurrentLocation, loading: locationLoading } = useLocation();

  // Mutations
  const sendMessage = useMutation(api.messages.send);
  const startTyping = useMutation(api.typing.startTyping);
  const stopTyping = useMutation(api.typing.stopTyping);

  // Animation for mic button
  const micScale = useRef(new Animated.Value(1)).current;

  const handleTextChange = (text: string) => {
    setMessage(text);
    
    // Typing indicator
    if (text.length > 0) {
      startTyping({ conversationId }).catch(() => {});
    } else {
      stopTyping({ conversationId }).catch(() => {});
    }
  };

  const handleSendText = async () => {
    if (!message.trim() || sending) return;

    setSending(true);
    Keyboard.dismiss();

    try {
      await sendMessage({
        conversationId,
        content: message.trim(),
        contentType: "text",
      });
      setMessage("");
      stopTyping({ conversationId }).catch(() => {});
      onMessageSent?.();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const handleSendImage = async (useCamera: boolean) => {
    setShowAttachments(false);
    
    try {
      const result = useCamera ? await takePhoto() : await pickImage();
      if (!result) return;

      setSending(true);
      await sendMessage({
        conversationId,
        content: "",
        contentType: "image",
        fileStorageId: result.storageId,
        fileMetadata: result.metadata,
      });
      onMessageSent?.();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to send image");
    } finally {
      setSending(false);
    }
  };

  const handleSendDocument = async () => {
    setShowAttachments(false);
    
    try {
      const result = await pickDocument();
      if (!result) return;

      setSending(true);
      await sendMessage({
        conversationId,
        content: result.metadata.name,
        contentType: "file",
        fileStorageId: result.storageId,
        fileMetadata: result.metadata,
      });
      onMessageSent?.();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to send document");
    } finally {
      setSending(false);
    }
  };

  const handleSendLocation = async () => {
    setShowAttachments(false);
    
    try {
      const location = await getCurrentLocation();
      if (!location) {
        Alert.alert("Error", "Could not get your location");
        return;
      }

      setSending(true);
      await sendMessage({
        conversationId,
        content: location.address || `${location.latitude}, ${location.longitude}`,
        contentType: "location",
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          address: location.address,
        },
      });
      onMessageSent?.();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to send location");
    } finally {
      setSending(false);
    }
  };

  const handleMicPressIn = async () => {
    Animated.spring(micScale, {
      toValue: 1.5,
      useNativeDriver: true,
    }).start();

    const started = await startRecording();
    if (!started) {
      Alert.alert("Permission Required", "Please allow microphone access to record voice messages");
      Animated.spring(micScale, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    }
  };

  const handleMicPressOut = async () => {
    Animated.spring(micScale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();

    if (!isRecording) return;

    try {
      const result = await stopRecording();
      if (!result || result.duration < 1) {
        // Recording too short
        return;
      }

      setSending(true);
      await sendMessage({
        conversationId,
        content: `Voice message (${result.duration}s)`,
        contentType: "voice",
        fileStorageId: result.storageId,
        fileMetadata: {
          name: "voice_message.m4a",
          size: 0,
          mimeType: "audio/m4a",
          duration: result.duration,
        },
      });
      onMessageSent?.();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to send voice message");
    } finally {
      setSending(false);
    }
  };

  const isLoading = sending || fileUploading || locationLoading;

  return (
    <>
      {/* Voice Recording Overlay */}
      {isRecording && (
        <VoiceRecordingOverlay
          duration={formattedDuration}
          onCancel={cancelRecording}
        />
      )}

      {/* Attachment Menu */}
      <AttachmentMenu
        visible={showAttachments}
        onClose={() => setShowAttachments(false)}
        onCamera={() => handleSendImage(true)}
        onGallery={() => handleSendImage(false)}
        onDocument={handleSendDocument}
        onLocation={handleSendLocation}
      />

      {/* Input Bar */}
      <View style={styles.container}>
        {/* Attachment Button */}
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => setShowAttachments(true)}
          disabled={isLoading}
        >
          <Ionicons name="add-circle-outline" size={28} color="#64748B" />
        </TouchableOpacity>

        {/* Text Input */}
        <View style={styles.inputWrapper}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Message..."
            placeholderTextColor="#64748B"
            value={message}
            onChangeText={handleTextChange}
            multiline
            maxLength={4000}
            editable={!isLoading && !isRecording}
          />
        </View>

        {/* Send or Mic Button */}
        {message.trim() ? (
          <TouchableOpacity
            style={[styles.sendButton, isLoading && styles.buttonDisabled]}
            onPress={handleSendText}
            disabled={isLoading}
          >
            <Ionicons name="send" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <Animated.View style={{ transform: [{ scale: micScale }] }}>
            <TouchableOpacity
              style={[styles.micButton, isRecording && styles.micButtonRecording]}
              onPressIn={handleMicPressIn}
              onPressOut={handleMicPressOut}
              disabled={isLoading}
            >
              <Ionicons
                name={isRecording ? "mic" : "mic-outline"}
                size={24}
                color={isRecording ? "#EF4444" : "#64748B"}
              />
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 8,
    paddingBottom: Platform.OS === "ios" ? 24 : 8,
    backgroundColor: "#0F172A",
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
  },
  iconButton: {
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
  buttonDisabled: {
    opacity: 0.7,
  },
  micButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  micButtonRecording: {
    backgroundColor: "#1E293B",
  },
});

