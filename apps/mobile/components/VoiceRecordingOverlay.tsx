import { View, Text, TouchableOpacity, StyleSheet, Animated } from "react-native";
import { useRef, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";

interface VoiceRecordingOverlayProps {
  duration: string;
  onCancel: () => void;
}

export function VoiceRecordingOverlay({
  duration,
  onCancel,
}: VoiceRecordingOverlayProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Recording Indicator */}
        <View style={styles.indicatorContainer}>
          <Animated.View
            style={[
              styles.pulseCircle,
              { transform: [{ scale: pulseAnim }] },
            ]}
          />
          <View style={styles.recordingDot} />
        </View>

        {/* Duration */}
        <Text style={styles.duration}>{duration}</Text>

        {/* Instructions */}
        <Text style={styles.instructions}>Release to send, swipe to cancel</Text>

        {/* Cancel Button */}
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Ionicons name="close" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Wave Animation */}
      <View style={styles.waveContainer}>
        {[...Array(5)].map((_, i) => (
          <WaveBar key={i} delay={i * 100} />
        ))}
      </View>
    </View>
  );
}

function WaveBar({ delay }: { delay: number }) {
  const height = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(height, {
          toValue: 40,
          duration: 300,
          delay,
          useNativeDriver: false,
        }),
        Animated.timing(height, {
          toValue: 20,
          duration: 300,
          useNativeDriver: false,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, [delay]);

  return (
    <Animated.View
      style={[
        styles.waveBar,
        { height },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 70,
    left: 0,
    right: 0,
    backgroundColor: "#1E293B",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
  indicatorContainer: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  pulseCircle: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EF444420",
  },
  recordingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#EF4444",
  },
  duration: {
    fontSize: 18,
    fontWeight: "600",
    color: "#F8FAFC",
    marginLeft: 12,
    minWidth: 50,
  },
  instructions: {
    flex: 1,
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },
  cancelButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EF444420",
    justifyContent: "center",
    alignItems: "center",
  },
  waveContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    gap: 4,
  },
  waveBar: {
    width: 4,
    backgroundColor: "#3B82F6",
    borderRadius: 2,
  },
});

