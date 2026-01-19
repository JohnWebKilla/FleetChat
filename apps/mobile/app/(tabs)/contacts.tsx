import { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Image,
  SectionList,
} from "react-native";
import { useRouter } from "expo-router";
import { useQuery, useMutation } from "convex/react";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

type UserType = "driver" | "company" | "broker" | "shipper";

const USER_TYPE_COLORS: Record<UserType, string> = {
  driver: "#3B82F6",
  company: "#8B5CF6",
  broker: "#F59E0B",
  shipper: "#14B8A6",
};

const USER_TYPE_LABELS: Record<UserType, string> = {
  driver: "Driver",
  company: "Carrier",
  broker: "Broker",
  shipper: "Shipper",
};

export default function ContactsScreen() {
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

  // Group contacts by first letter
  const groupedContacts = contacts
    ? contacts.reduce((acc, contact) => {
        const letter = contact.displayName.charAt(0).toUpperCase();
        if (!acc[letter]) acc[letter] = [];
        acc[letter].push(contact);
        return acc;
      }, {} as Record<string, typeof contacts>)
    : {};

  const sections = Object.keys(groupedContacts)
    .sort()
    .map((letter) => ({
      title: letter,
      data: groupedContacts[letter],
    }));

  const renderContact = ({ item }: { item: NonNullable<typeof contacts>[0] }) => (
    <TouchableOpacity
      style={styles.contactItem}
      onPress={() => handleStartChat(item.userId)}
    >
      <View style={styles.avatarContainer}>
        {item.avatarUrl ? (
          <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarText}>
              {item.displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        {item.isOnline && <View style={styles.onlineIndicator} />}
      </View>

      <View style={styles.contactInfo}>
        <View style={styles.contactHeader}>
          <Text style={styles.contactName}>{item.displayName}</Text>
          {item.verificationStatus === "verified" && (
            <Ionicons name="checkmark-circle" size={16} color="#10B981" />
          )}
        </View>
        <View style={styles.contactMeta}>
          <View
            style={[
              styles.userTypeBadge,
              { backgroundColor: USER_TYPE_COLORS[item.userType as UserType] + "20" },
            ]}
          >
            <Text
              style={[
                styles.userTypeText,
                { color: USER_TYPE_COLORS[item.userType as UserType] },
              ]}
            >
              {USER_TYPE_LABELS[item.userType as UserType]}
            </Text>
          </View>
        </View>
      </View>

      {item.isFavorite && (
        <Ionicons name="star" size={20} color="#F59E0B" />
      )}
    </TouchableOpacity>
  );

  const renderSearchResult = ({ item }: { item: NonNullable<typeof searchResults>[0] }) => {
    const isAlreadyContact = contacts?.some((c) => c.userId === item.id);

    return (
      <View style={styles.searchResultItem}>
        <TouchableOpacity
          style={styles.searchResultContent}
          onPress={() => handleStartChat(item.id)}
        >
          <View style={styles.avatarContainer}>
            {item.avatarUrl ? (
              <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarText}>
                  {item.displayName.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.contactInfo}>
            <View style={styles.contactHeader}>
              <Text style={styles.contactName}>{item.displayName}</Text>
              {item.verificationStatus === "verified" && (
                <Ionicons name="checkmark-circle" size={16} color="#10B981" />
              )}
            </View>
            <View
              style={[
                styles.userTypeBadge,
                { backgroundColor: USER_TYPE_COLORS[item.userType as UserType] + "20" },
              ]}
            >
              <Text
                style={[
                  styles.userTypeText,
                  { color: USER_TYPE_COLORS[item.userType as UserType] },
                ]}
              >
                {USER_TYPE_LABELS[item.userType as UserType]}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {!isAlreadyContact && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => handleAddContact(item.id)}
          >
            <Ionicons name="person-add" size={20} color="#3B82F6" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search verified users..."
          placeholderTextColor="#64748B"
          value={searchQuery}
          onChangeText={(text) => {
            setSearchQuery(text);
            setActiveTab(text.length >= 2 ? "search" : "contacts");
          }}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              setSearchQuery("");
              setActiveTab("contacts");
            }}
          >
            <Ionicons name="close-circle" size={20} color="#64748B" />
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "contacts" && styles.tabActive]}
          onPress={() => setActiveTab("contacts")}
        >
          <Text
            style={[styles.tabText, activeTab === "contacts" && styles.tabTextActive]}
          >
            My Contacts
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "search" && styles.tabActive]}
          onPress={() => setActiveTab("search")}
        >
          <Text
            style={[styles.tabText, activeTab === "search" && styles.tabTextActive]}
          >
            Find Users
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeTab === "contacts" ? (
        sections.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#334155" />
            <Text style={styles.emptyTitle}>No contacts yet</Text>
            <Text style={styles.emptyText}>
              Search for verified users to add them as contacts
            </Text>
          </View>
        ) : (
          <SectionList
            sections={sections}
            renderItem={renderContact}
            renderSectionHeader={({ section }) => (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
              </View>
            )}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )
      ) : (
        <>
          {searchQuery.length < 2 ? (
            <View style={styles.searchPromptContainer}>
              <Ionicons name="search-outline" size={48} color="#334155" />
              <Text style={styles.searchPromptText}>
                Enter at least 2 characters to search
              </Text>
            </View>
          ) : searchResults === undefined ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Searching...</Text>
            </View>
          ) : searchResults.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={64} color="#334155" />
              <Text style={styles.emptyTitle}>No users found</Text>
              <Text style={styles.emptyText}>
                Try a different search term
              </Text>
            </View>
          ) : (
            <FlatList
              data={searchResults}
              renderItem={renderSearchResult}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E293B",
    margin: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: "#F8FAFC",
  },
  tabsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: "#1E293B",
  },
  tabActive: {
    backgroundColor: "#3B82F6",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#94A3B8",
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
  listContent: {
    paddingHorizontal: 16,
  },
  sectionHeader: {
    paddingVertical: 8,
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  searchResultItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  searchResultContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#10B981",
    borderWidth: 2,
    borderColor: "#0F172A",
  },
  contactInfo: {
    flex: 1,
    marginLeft: 12,
  },
  contactHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  contactName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#F8FAFC",
  },
  contactMeta: {
    flexDirection: "row",
    marginTop: 4,
  },
  userTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  userTypeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  addButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#F8FAFC",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: "#94A3B8",
    textAlign: "center",
  },
  searchPromptContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  searchPromptText: {
    fontSize: 16,
    color: "#64748B",
    marginTop: 16,
    textAlign: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#94A3B8",
    fontSize: 16,
  },
});

