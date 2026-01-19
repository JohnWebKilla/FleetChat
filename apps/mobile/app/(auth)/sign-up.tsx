import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { useSignUp } from "@clerk/clerk-expo";
import { useMutation } from "convex/react";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../../convex/_generated/api";

type UserType = "driver" | "company" | "broker" | "shipper";

const USER_TYPES: { type: UserType; label: string; icon: string; description: string }[] = [
  {
    type: "driver",
    label: "CDL Driver",
    icon: "car",
    description: "Owner-operator or company driver with a CDL",
  },
  {
    type: "company",
    label: "Trucking Company",
    icon: "business",
    description: "Motor carrier with MC/DOT authority",
  },
  {
    type: "broker",
    label: "Freight Broker",
    icon: "swap-horizontal",
    description: "Licensed freight broker",
  },
  {
    type: "shipper",
    label: "Shipper",
    icon: "cube",
    description: "Business that ships freight",
  },
];

export default function SignUpScreen() {
  const { signUp, setActive, isLoaded } = useSignUp();
  const createOrUpdateUser = useMutation(api.users.createOrUpdate);
  const router = useRouter();

  const [step, setStep] = useState<"type" | "info" | "verify">("type");
  const [userType, setUserType] = useState<UserType | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const formatPhoneNumber = (text: string) => {
    const cleaned = text.replace(/\D/g, "");
    const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,4})$/);
    if (match) {
      const parts = [match[1], match[2], match[3]].filter(Boolean);
      if (parts.length === 0) return "";
      if (parts.length === 1) return `(${parts[0]}`;
      if (parts.length === 2) return `(${parts[0]}) ${parts[1]}`;
      return `(${parts[0]}) ${parts[1]}-${parts[2]}`;
    }
    return text;
  };

  const handleContinue = async () => {
    if (!isLoaded || !userType) return;
    setError("");
    setLoading(true);

    try {
      const cleanPhone = "+1" + phone.replace(/\D/g, "");

      await signUp.create({
        phoneNumber: cleanPhone,
      });

      await signUp.preparePhoneNumberVerification({ strategy: "phone_code" });

      setStep("verify");
    } catch (err: any) {
      setError(err.errors?.[0]?.message || "Failed to send verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!isLoaded || !userType) return;
    setError("");
    setLoading(true);

    try {
      const result = await signUp.attemptPhoneNumberVerification({ code });

      if (result.status === "complete") {
        // Create user in Convex
        await createOrUpdateUser({
          clerkId: result.createdUserId!,
          phone: "+1" + phone.replace(/\D/g, ""),
          displayName: displayName.trim(),
          userType,
        });

        await setActive({ session: result.createdSessionId });
        
        // Navigate to verification flow
        router.replace("/verification");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Select User Type
  if (step === "type") {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Join FleetChat</Text>
          <Text style={styles.subtitle}>
            Select how you'll use FleetChat. This determines your verification process.
          </Text>
        </View>

        <View style={styles.typeGrid}>
          {USER_TYPES.map((item) => (
            <TouchableOpacity
              key={item.type}
              style={[
                styles.typeCard,
                userType === item.type && styles.typeCardSelected,
              ]}
              onPress={() => setUserType(item.type)}
            >
              <View
                style={[
                  styles.typeIcon,
                  userType === item.type && styles.typeIconSelected,
                ]}
              >
                <Ionicons
                  name={item.icon as any}
                  size={28}
                  color={userType === item.type ? "#FFFFFF" : "#3B82F6"}
                />
              </View>
              <Text
                style={[
                  styles.typeLabel,
                  userType === item.type && styles.typeLabelSelected,
                ]}
              >
                {item.label}
              </Text>
              <Text style={styles.typeDescription}>{item.description}</Text>
              {userType === item.type && (
                <View style={styles.checkmark}>
                  <Ionicons name="checkmark-circle" size={24} color="#3B82F6" />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.button, !userType && styles.buttonDisabled]}
          onPress={() => userType && setStep("info")}
          disabled={!userType}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Link href="/(auth)" asChild>
            <TouchableOpacity>
              <Text style={styles.signInLink}>Sign In</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    );
  }

  // Step 2: Enter Info
  if (step === "info") {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setStep("type")}
          >
            <Ionicons name="arrow-back" size={24} color="#F8FAFC" />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Your Details</Text>
            <Text style={styles.subtitle}>
              Enter your name and phone number to create your account.
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Display Name</Text>
            <TextInput
              style={styles.input}
              placeholder="John Smith"
              placeholderTextColor="#64748B"
              value={displayName}
              onChangeText={setDisplayName}
              autoCapitalize="words"
            />

            <Text style={styles.label}>Phone Number</Text>
            <View style={styles.phoneInput}>
              <Text style={styles.countryCode}>+1</Text>
              <TextInput
                style={styles.phoneInputField}
                placeholder="(555) 555-5555"
                placeholderTextColor="#64748B"
                value={phone}
                onChangeText={(text) => setPhone(formatPhoneNumber(text))}
                keyboardType="phone-pad"
                maxLength={14}
              />
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <TouchableOpacity
              style={[
                styles.button,
                (loading || !displayName.trim() || phone.length < 14) &&
                  styles.buttonDisabled,
              ]}
              onPress={handleContinue}
              disabled={loading || !displayName.trim() || phone.length < 14}
            >
              <Text style={styles.buttonText}>
                {loading ? "Sending Code..." : "Continue"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // Step 3: Verify Phone
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            setStep("info");
            setCode("");
            setError("");
          }}
        >
          <Ionicons name="arrow-back" size={24} color="#F8FAFC" />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Verify Phone</Text>
          <Text style={styles.subtitle}>
            Enter the 6-digit code sent to {phone}
          </Text>
        </View>

        <View style={styles.form}>
          <TextInput
            style={[styles.input, styles.codeInput]}
            placeholder="000000"
            placeholderTextColor="#64748B"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
            autoFocus
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[
              styles.button,
              (loading || code.length < 6) && styles.buttonDisabled,
            ]}
            onPress={handleVerify}
            disabled={loading || code.length < 6}
          >
            <Text style={styles.buttonText}>
              {loading ? "Verifying..." : "Create Account"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resendButton}
            onPress={handleContinue}
            disabled={loading}
          >
            <Text style={styles.resendText}>Resend Code</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  content: {
    padding: 24,
    paddingTop: 60,
  },
  backButton: {
    marginBottom: 16,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#F8FAFC",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#94A3B8",
    lineHeight: 24,
  },
  typeGrid: {
    gap: 12,
    marginBottom: 24,
  },
  typeCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: "transparent",
    position: "relative",
  },
  typeCardSelected: {
    borderColor: "#3B82F6",
    backgroundColor: "#1E293B",
  },
  typeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#3B82F620",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  typeIconSelected: {
    backgroundColor: "#3B82F6",
  },
  typeLabel: {
    fontSize: 18,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 4,
  },
  typeLabelSelected: {
    color: "#3B82F6",
  },
  typeDescription: {
    fontSize: 14,
    color: "#64748B",
  },
  checkmark: {
    position: "absolute",
    top: 16,
    right: 16,
  },
  form: {
    marginBottom: 32,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#1E293B",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#F8FAFC",
    marginBottom: 16,
  },
  phoneInput: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E293B",
    borderRadius: 12,
    marginBottom: 16,
  },
  countryCode: {
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#F8FAFC",
    borderRightWidth: 1,
    borderRightColor: "#334155",
  },
  phoneInputField: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#F8FAFC",
  },
  codeInput: {
    textAlign: "center",
    fontSize: 24,
    letterSpacing: 8,
  },
  button: {
    height: 56,
    backgroundColor: "#3B82F6",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: "#1E40AF",
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  resendButton: {
    marginTop: 16,
    alignItems: "center",
  },
  resendText: {
    fontSize: 14,
    color: "#3B82F6",
  },
  error: {
    color: "#EF4444",
    fontSize: 14,
    marginBottom: 16,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  footerText: {
    color: "#94A3B8",
    fontSize: 14,
  },
  signInLink: {
    color: "#3B82F6",
    fontSize: 14,
    fontWeight: "600",
  },
});

