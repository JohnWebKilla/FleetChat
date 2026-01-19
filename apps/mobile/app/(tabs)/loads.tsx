import { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

// Placeholder screen - will integrate with load board API later
export default function LoadsScreen() {
  const [searchQuery, setSearchQuery] = useState("");

  // Mock load data
  const loads = [
    {
      id: "1",
      origin: "Los Angeles, CA",
      destination: "Dallas, TX",
      distance: "1,435 mi",
      rate: "$3,200",
      ratePerMile: "$2.23",
      equipment: "Dry Van",
      weight: "42,000 lbs",
      pickupDate: "Jan 20, 2026",
      deliveryDate: "Jan 22, 2026",
      broker: "ABC Logistics",
      posted: "2 hours ago",
    },
    {
      id: "2",
      origin: "Chicago, IL",
      destination: "Atlanta, GA",
      distance: "716 mi",
      rate: "$1,800",
      ratePerMile: "$2.51",
      equipment: "Reefer",
      weight: "38,000 lbs",
      pickupDate: "Jan 21, 2026",
      deliveryDate: "Jan 22, 2026",
      broker: "FastFreight Inc",
      posted: "4 hours ago",
    },
    {
      id: "3",
      origin: "Seattle, WA",
      destination: "Phoenix, AZ",
      distance: "1,418 mi",
      rate: "$3,100",
      ratePerMile: "$2.19",
      equipment: "Flatbed",
      weight: "45,000 lbs",
      pickupDate: "Jan 20, 2026",
      deliveryDate: "Jan 23, 2026",
      broker: "Western Haul",
      posted: "6 hours ago",
    },
  ];

  const renderLoad = ({ item }: { item: (typeof loads)[0] }) => (
    <TouchableOpacity style={styles.loadCard}>
      {/* Route */}
      <View style={styles.routeContainer}>
        <View style={styles.routePoint}>
          <View style={styles.routeDot} />
          <View style={styles.routeInfo}>
            <Text style={styles.cityText}>{item.origin}</Text>
            <Text style={styles.dateText}>{item.pickupDate}</Text>
          </View>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.routePoint}>
          <View style={[styles.routeDot, styles.routeDotEnd]} />
          <View style={styles.routeInfo}>
            <Text style={styles.cityText}>{item.destination}</Text>
            <Text style={styles.dateText}>{item.deliveryDate}</Text>
          </View>
        </View>
      </View>

      {/* Details */}
      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Ionicons name="speedometer-outline" size={16} color="#64748B" />
          <Text style={styles.detailText}>{item.distance}</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="cube-outline" size={16} color="#64748B" />
          <Text style={styles.detailText}>{item.equipment}</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="scale-outline" size={16} color="#64748B" />
          <Text style={styles.detailText}>{item.weight}</Text>
        </View>
      </View>

      {/* Rate and Broker */}
      <View style={styles.rateRow}>
        <View>
          <Text style={styles.rateText}>{item.rate}</Text>
          <Text style={styles.ratePerMile}>{item.ratePerMile}/mi</Text>
        </View>
        <View style={styles.brokerInfo}>
          <Text style={styles.brokerName}>{item.broker}</Text>
          <Text style={styles.postedText}>{item.posted}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="chatbubble-outline" size={18} color="#3B82F6" />
          <Text style={styles.actionText}>Contact</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="call-outline" size={18} color="#3B82F6" />
          <Text style={styles.actionText}>Call</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, styles.bookButton]}>
          <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
          <Text style={[styles.actionText, styles.bookText]}>Book Now</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search loads..."
          placeholderTextColor="#64748B"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={20} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      {/* Quick Filters */}
      <View style={styles.filtersContainer}>
        <TouchableOpacity style={[styles.filterChip, styles.filterChipActive]}>
          <Text style={[styles.filterChipText, styles.filterChipTextActive]}>
            All Loads
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterChip}>
          <Text style={styles.filterChipText}>Dry Van</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterChip}>
          <Text style={styles.filterChipText}>Reefer</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterChip}>
          <Text style={styles.filterChipText}>Flatbed</Text>
        </TouchableOpacity>
      </View>

      {/* Loads List */}
      <FlatList
        data={loads}
        renderItem={renderLoad}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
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
    marginBottom: 8,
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
  filterButton: {
    padding: 8,
  },
  filtersContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#1E293B",
  },
  filterChipActive: {
    backgroundColor: "#3B82F6",
  },
  filterChipText: {
    fontSize: 13,
    color: "#94A3B8",
  },
  filterChipTextActive: {
    color: "#FFFFFF",
    fontWeight: "500",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  separator: {
    height: 12,
  },
  loadCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 16,
  },
  routeContainer: {
    marginBottom: 16,
  },
  routePoint: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#10B981",
    marginTop: 4,
  },
  routeDotEnd: {
    backgroundColor: "#EF4444",
  },
  routeLine: {
    width: 2,
    height: 24,
    backgroundColor: "#334155",
    marginLeft: 5,
    marginVertical: 4,
  },
  routeInfo: {
    marginLeft: 12,
  },
  cityText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#F8FAFC",
  },
  dateText: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: "row",
    marginBottom: 16,
    gap: 16,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    fontSize: 13,
    color: "#94A3B8",
  },
  rateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#334155",
  },
  rateText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#10B981",
  },
  ratePerMile: {
    fontSize: 14,
    color: "#64748B",
  },
  brokerInfo: {
    alignItems: "flex-end",
  },
  brokerName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#F8FAFC",
  },
  postedText: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#0F172A",
    gap: 6,
  },
  bookButton: {
    backgroundColor: "#3B82F6",
  },
  actionText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#3B82F6",
  },
  bookText: {
    color: "#FFFFFF",
  },
});

