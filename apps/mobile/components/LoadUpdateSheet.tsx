import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { useLocation } from "../hooks/useLocation";

interface LoadUpdateSheetProps {
  visible: boolean;
  conversationId: Id<"conversations">;
  onClose: () => void;
  onSent: () => void;
}

const LOAD_STATUSES = [
  { id: "at_pickup", label: "At Pickup", icon: "location", color: "#F59E0B" },
  { id: "loaded", label: "Loaded", icon: "cube", color: "#3B82F6" },
  { id: "in_transit", label: "In Transit", icon: "car", color: "#8B5CF6" },
  { id: "at_delivery", label: "At Delivery", icon: "location", color: "#10B981" },
  { id: "delivered", label: "Delivered", icon: "checkmark-circle", color: "#10B981" },
  { id: "delayed", label: "Delayed", icon: "alert-circle", color: "#EF4444" },
];

export function LoadUpdateSheet({
  visible,
  conversationId,
  onClose,
  onSent,
}: LoadUpdateSheetProps) {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [loadId, setLoadId] = useState("");
  const [locationText, setLocationText] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);

  const { getCurrentLocation, loading: gettingLocation } = useLocation();
  const sendMessage = useMutation(api.messages.send);

  const handleGetLocation = async () => {
    const location = await getCurrentLocation();
    if (location?.address) {
      setLocationText(location.address);
    }
  };

  const handleSend = async () => {
    if (!selectedStatus) return;

    setSending(true);
    try {
      const status = LOAD_STATUSES.find((s) => s.id === selectedStatus);
      
      await sendMessage({
        conversationId,
        content: notes || `Load ${loadId || "Update"}: ${status?.label}`,
        contentType: "load_update",
        loadUpdate: {
          loadId: loadId || "N/A",
          status: status?.label || selectedStatus,
          location: locationText || undefined,
        },
      });

      // Reset form
      setSelectedStatus(null);
      setLoadId("");
      setLocationText("");
      setNotes("");
      
      onSent();
      onClose();
    } catch (error) {
      console.error("Failed to send load update:", error);
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Send Load Update</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* Load ID Input */}
          <View style={styles.section}>
            <Text style={styles.label}>Load ID / Reference (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter load ID or reference"
              placeholderTextColor="#64748B"
              value={loadId}
              onChangeText={setLoadId}
            />
          </View>

          {/* Status Selection */}
          <View style={styles.section}>
            <Text style={styles.label}>Status *</Text>
            <View style={styles.statusGrid}>
              {LOAD_STATUSES.map((status) => (
                <TouchableOpacity
                  key={status.id}
                  style={[
                    styles.statusCard,
                    selectedStatus === status.id && styles.statusCardSelected,
                    selectedStatus === status.id && { borderColor: status.color },
                  ]}
                  onPress={() => setSelectedStatus(status.id)}
                >
                  <View
                    style={[
                      styles.statusIcon,
                      { backgroundColor: status.color + "20" },
                    ]}
                  >
                    <Ionicons
                      name={status.icon as any}
                      size={20}
                      color={status.color}
                    />
                  </View>
                  <Text
                    style={[
                      styles.statusLabel,
                      selectedStatus === status.id && { color: status.color },
                    ]}
                  >
                    {status.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Location Input */}
          <View style={styles.section}>
            <Text style={styles.label}>Current Location (Optional)</Text>
            <View style={styles.locationRow}>
              <TextInput
                style={[styles.input, styles.locationInput]}
                placeholder="Enter or detect location"
                placeholderTextColor="#64748B"
                value={locationText}
                onChangeText={setLocationText}
              />
              <TouchableOpacity
                style={styles.locationButton}
                onPress={handleGetLocation}
                disabled={gettingLocation}
              >
                <Ionicons
                  name={gettingLocation ? "refresh" : "locate"}
                  size={20}
                  color="#3B82F6"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Notes */}
          <View style={styles.section}>
            <Text style={styles.label}>Notes (Optional)</Text>
            <TextInput
              style={[styles.input, styles.notesInput]}
              placeholder="Add any additional notes..."
              placeholderTextColor="#64748B"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Send Button */}
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!selectedStatus || sending) && styles.sendButtonDisabled,
            ]}
            onPress={handleSend}
            disabled={!selectedStatus || sending}
          >
            <Ionicons name="send" size={20} color="#FFFFFF" />
            <Text style={styles.sendButtonText}>
              {sending ? "Sending..." : "Send Update"}
            </Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#1E293B",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingBottom: 34,
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#F8FAFC",
  },
  closeButton: {
    padding: 4,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#94A3B8",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: "#0F172A",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#F8FAFC",
  },
  statusGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statusCard: {
    width: "31%",
    backgroundColor: "#0F172A",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  statusCardSelected: {
    backgroundColor: "#0F172A",
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 12,
    color: "#94A3B8",
    textAlign: "center",
  },
  locationRow: {
    flexDirection: "row",
    gap: 8,
  },
  locationInput: {
    flex: 1,
  },
  locationButton: {
    width: 48,
    height: 48,
    backgroundColor: "#0F172A",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  notesInput: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  sendButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#3B82F6",
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
  },
  sendButtonDisabled: {
    backgroundColor: "#1E40AF",
    opacity: 0.7,
  },
  sendButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});

