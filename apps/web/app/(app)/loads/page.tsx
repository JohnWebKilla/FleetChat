"use client";

import { useState } from "react";
import {
  Search,
  Filter,
  MapPin,
  Truck,
  Clock,
  DollarSign,
  MessageSquare,
  Phone,
  ChevronRight,
  Package,
} from "lucide-react";

// Mock load data - will be replaced with actual API
const MOCK_LOADS = [
  {
    id: "1",
    origin: { city: "Los Angeles", state: "CA" },
    destination: { city: "Dallas", state: "TX" },
    distance: 1435,
    rate: 3200,
    equipment: "Dry Van",
    weight: 42000,
    pickupDate: "2026-01-20",
    deliveryDate: "2026-01-22",
    broker: "ABC Logistics",
    posted: "2 hours ago",
  },
  {
    id: "2",
    origin: { city: "Chicago", state: "IL" },
    destination: { city: "Atlanta", state: "GA" },
    distance: 716,
    rate: 1800,
    equipment: "Reefer",
    weight: 38000,
    pickupDate: "2026-01-21",
    deliveryDate: "2026-01-22",
    broker: "FastFreight Inc",
    posted: "4 hours ago",
  },
  {
    id: "3",
    origin: { city: "Seattle", state: "WA" },
    destination: { city: "Phoenix", state: "AZ" },
    distance: 1418,
    rate: 3100,
    equipment: "Flatbed",
    weight: 45000,
    pickupDate: "2026-01-20",
    deliveryDate: "2026-01-23",
    broker: "Western Haul",
    posted: "6 hours ago",
  },
];

const EQUIPMENT_TYPES = ["All", "Dry Van", "Reefer", "Flatbed", "Step Deck", "Power Only"];

export default function LoadsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState("All");

  const filteredLoads = MOCK_LOADS.filter((load) => {
    const matchesSearch =
      load.origin.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      load.destination.city.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesEquipment =
      selectedEquipment === "All" || load.equipment === selectedEquipment;
    return matchesSearch && matchesEquipment;
  });

  return (
    <div className="flex-1 flex flex-col bg-dark-900">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-dark-700">
        <h1 className="text-xl font-semibold text-white">Load Board</h1>
        <button className="btn-primary">
          <Package className="w-4 h-4" />
          Post Load
        </button>
      </div>

      {/* Search and Filters */}
      <div className="p-4 space-y-4 border-b border-dark-700">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
            <input
              type="text"
              placeholder="Search by origin or destination..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-dark-800 rounded-lg text-sm text-dark-100 placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-fleet-500"
            />
          </div>
          <button className="btn-secondary">
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Equipment Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {EQUIPMENT_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedEquipment(type)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                selectedEquipment === type
                  ? "bg-fleet-600 text-white"
                  : "bg-dark-800 text-dark-400 hover:text-white"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Loads List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          {filteredLoads.map((load) => (
            <div
              key={load.id}
              className="card hover:border-fleet-600/50 transition-colors"
            >
              {/* Route */}
              <div className="flex items-start gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="font-medium text-white">
                      {load.origin.city}, {load.origin.state}
                    </span>
                    <span className="text-dark-500">{load.pickupDate}</span>
                  </div>
                  <div className="ml-1.5 w-px h-4 bg-dark-600" />
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="font-medium text-white">
                      {load.destination.city}, {load.destination.state}
                    </span>
                    <span className="text-dark-500">{load.deliveryDate}</span>
                  </div>
                </div>

                {/* Rate */}
                <div className="text-right">
                  <p className="text-2xl font-bold text-emerald-400">
                    ${load.rate.toLocaleString()}
                  </p>
                  <p className="text-sm text-dark-400">
                    ${(load.rate / load.distance).toFixed(2)}/mi
                  </p>
                </div>
              </div>

              {/* Details */}
              <div className="flex items-center gap-6 text-sm text-dark-400 mb-4">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  <span>{load.distance.toLocaleString()} mi</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4" />
                  <span>{load.equipment}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Package className="w-4 h-4" />
                  <span>{load.weight.toLocaleString()} lbs</span>
                </div>
              </div>

              {/* Broker and Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-dark-700">
                <div>
                  <p className="font-medium text-white">{load.broker}</p>
                  <p className="text-sm text-dark-500">Posted {load.posted}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="btn-ghost p-2">
                    <Phone className="w-5 h-5" />
                  </button>
                  <button className="btn-ghost p-2">
                    <MessageSquare className="w-5 h-5" />
                  </button>
                  <button className="btn-primary">
                    Book Now
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

