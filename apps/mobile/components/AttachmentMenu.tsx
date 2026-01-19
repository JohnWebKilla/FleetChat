import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface AttachmentMenuProps {
  visible: boolean;
  onClose: () => void;
  onCamera: () => void;
  onGallery: () => void;
  onDocument: () => void;
  onLocation: () => void;
}

const MENU_ITEMS = [
  {
    id: "camera",
    icon: "camera",
    label: "Camera",
    color: "#3B82F6",
    bgColor: "#3B82F620",
  },
  {
    id: "gallery",
    icon: "images",
    label: "Gallery",
    color: "#8B5CF6",
    bgColor: "#8B5CF620",
  },
  {
    id: "document",
    icon: "document",
    label: "Document",
    color: "#F59E0B",
    bgColor: "#F59E0B20",
  },
  {
    id: "location",
    icon: "location",
    label: "Location",
    color: "#10B981",
    bgColor: "#10B98120",
  },
];

export function AttachmentMenu({
  visible,
  onClose,
  onCamera,
  onGallery,
  onDocument,
  onLocation,
}: AttachmentMenuProps) {
  const handlePress = (id: string) => {
    switch (id) {
      case "camera":
        onCamera();
        break;
      case "gallery":
        onGallery();
        break;
      case "document":
        onDocument();
        break;
      case "location":
        onLocation();
        break;
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.menu}>
          <View style={styles.header}>
            <Text style={styles.title}>Share</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <View style={styles.grid}>
            {MENU_ITEMS.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.gridItem}
                onPress={() => handlePress(item.id)}
              >
                <View style={[styles.iconCircle, { backgroundColor: item.bgColor }]}>
                  <Ionicons name={item.icon as any} size={24} color={item.color} />
                </View>
                <Text style={styles.label}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickAction}>
              <Ionicons name="cube-outline" size={20} color="#64748B" />
              <Text style={styles.quickActionText}>Load Update</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <Ionicons name="document-text-outline" size={20} color="#64748B" />
              <Text style={styles.quickActionText}>BOL/POD</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <Ionicons name="receipt-outline" size={20} color="#64748B" />
              <Text style={styles.quickActionText}>Rate Con</Text>
            </TouchableOpacity>
          </View>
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
  menu: {
    backgroundColor: "#1E293B",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingBottom: 34,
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 16,
  },
  gridItem: {
    width: "22%",
    alignItems: "center",
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    color: "#94A3B8",
    textAlign: "center",
  },
  quickActions: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#334155",
    gap: 8,
  },
  quickAction: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#0F172A",
    paddingVertical: 12,
    borderRadius: 12,
  },
  quickActionText: {
    fontSize: 13,
    color: "#94A3B8",
  },
});

