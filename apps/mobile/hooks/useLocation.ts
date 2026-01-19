import { useState, useEffect } from "react";
import * as Location from "expo-location";

interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
}

export function useLocation() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    setPermissionGranted(status === "granted");
  };

  const requestPermission = async (): Promise<boolean> => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    const granted = status === "granted";
    setPermissionGranted(granted);
    return granted;
  };

  const getCurrentLocation = async (): Promise<LocationData | null> => {
    setLoading(true);
    setError(null);

    try {
      // Check/request permission
      if (!permissionGranted) {
        const granted = await requestPermission();
        if (!granted) {
          setError("Location permission not granted");
          return null;
        }
      }

      // Get current position
      const result = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const locationData: LocationData = {
        latitude: result.coords.latitude,
        longitude: result.coords.longitude,
      };

      // Get address (reverse geocoding)
      try {
        const [address] = await Location.reverseGeocodeAsync({
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
        });

        if (address) {
          const parts = [
            address.street,
            address.city,
            address.region,
          ].filter(Boolean);
          locationData.address = parts.join(", ");
        }
      } catch (geocodeError) {
        console.log("Geocoding failed:", geocodeError);
      }

      setLocation(locationData);
      return locationData;
    } catch (err: any) {
      setError(err.message || "Failed to get location");
      return null;
    } finally {
      setLoading(false);
    }
  };

  const watchLocation = async (
    callback: (location: LocationData) => void,
    options?: Location.LocationOptions
  ): Promise<Location.LocationSubscription | null> => {
    if (!permissionGranted) {
      const granted = await requestPermission();
      if (!granted) return null;
    }

    try {
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 10000, // 10 seconds
          distanceInterval: 50, // 50 meters
          ...options,
        },
        async (result) => {
          const locationData: LocationData = {
            latitude: result.coords.latitude,
            longitude: result.coords.longitude,
          };

          // Get address
          try {
            const [address] = await Location.reverseGeocodeAsync({
              latitude: result.coords.latitude,
              longitude: result.coords.longitude,
            });

            if (address) {
              const parts = [
                address.street,
                address.city,
                address.region,
              ].filter(Boolean);
              locationData.address = parts.join(", ");
            }
          } catch {
            // Ignore geocoding errors
          }

          setLocation(locationData);
          callback(locationData);
        }
      );

      return subscription;
    } catch (err: any) {
      setError(err.message || "Failed to watch location");
      return null;
    }
  };

  return {
    location,
    loading,
    error,
    permissionGranted,
    requestPermission,
    getCurrentLocation,
    watchLocation,
  };
}

// Helper to format coordinates
export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? "N" : "S";
  const lngDir = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
}

// Helper to calculate distance between two points
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 3959; // Earth's radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

