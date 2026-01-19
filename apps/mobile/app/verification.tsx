import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { useQuery, useMutation } from "convex/react";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../convex/_generated/api";

type Step = "intro" | "cdl-info" | "cdl-photos" | "company-info" | "submitting" | "complete";

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
];

export default function VerificationScreen() {
  const router = useRouter();
  const user = useQuery(api.users.me);
  
  const [step, setStep] = useState<Step>("intro");
  const [loading, setLoading] = useState(false);

  // CDL Form State
  const [cdlNumber, setCdlNumber] = useState("");
  const [cdlState, setCdlState] = useState("");
  const [cdlClass, setCdlClass] = useState("");
  const [cdlFrontImage, setCdlFrontImage] = useState<string | null>(null);
  const [cdlBackImage, setCdlBackImage] = useState<string | null>(null);
  const [selfieImage, setSelfieImage] = useState<string | null>(null);

  // Company Form State
  const [companyName, setCompanyName] = useState("");
  const [mcNumber, setMcNumber] = useState("");
  const [dotNumber, setDotNumber] = useState("");

  // Mutations
  const submitCDLVerification = useMutation(api.verification.submitCDLVerification);
  const submitCompanyVerification = useMutation(api.verification.submitCompanyVerification);

  const pickImage = async (type: "cdlFront" | "cdlBack" | "selfie") => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: type === "selfie" ? [1, 1] : [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      if (type === "cdlFront") setCdlFrontImage(uri);
      else if (type === "cdlBack") setCdlBackImage(uri);
      else setSelfieImage(uri);
    }
  };

  const takePhoto = async (type: "cdlFront" | "cdlBack" | "selfie") => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Camera access is required to take photos");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: type === "selfie" ? [1, 1] : [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      if (type === "cdlFront") setCdlFrontImage(uri);
      else if (type === "cdlBack") setCdlBackImage(uri);
      else setSelfieImage(uri);
    }
  };

  const handleSubmitCDL = async () => {
    if (!cdlNumber || !cdlState || !cdlFrontImage || !selfieImage) {
      Alert.alert("Missing Information", "Please fill in all required fields");
      return;
    }

    setStep("submitting");
    setLoading(true);

    try {
      // In a real app, upload images to Convex storage first
      // For now, we'll simulate the submission
      
      // await submitCDLVerification({
      //   cdlNumber,
      //   cdlState,
      //   cdlClass,
      //   cdlFrontImageId: uploadedFrontId,
      //   selfieImageId: uploadedSelfieId,
      // });

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setStep("complete");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to submit verification");
      setStep("cdl-photos");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitCompany = async () => {
    if (!companyName || (!mcNumber && !dotNumber)) {
      Alert.alert("Missing Information", "Please enter company name and MC or DOT number");
      return;
    }

    setStep("submitting");
    setLoading(true);

    try {
      // await submitCompanyVerification({
      //   companyName,
      //   mcNumber: mcNumber || undefined,
      //   dotNumber: dotNumber || undefined,
      // });

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setStep("complete");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to submit verification");
      setStep("company-info");
    } finally {
      setLoading(false);
    }
  };

  // Intro Screen
  if (step === "intro") {
    const isDriver = user?.userType === "driver";
    
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="shield-checkmark" size={48} color="#3B82F6" />
          </View>
          <Text style={styles.title}>Verify Your Account</Text>
          <Text style={styles.subtitle}>
            FleetChat is a verified network. Complete verification to start messaging.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>What You'll Need</Text>
          {isDriver ? (
            <View style={styles.infoList}>
              <View style={styles.infoItem}>
                <Ionicons name="card-outline" size={20} color="#3B82F6" />
                <Text style={styles.infoText}>Your CDL (front and back)</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="camera-outline" size={20} color="#3B82F6" />
                <Text style={styles.infoText}>A selfie for identity verification</Text>
              </View>
            </View>
          ) : (
            <View style={styles.infoList}>
              <View style={styles.infoItem}>
                <Ionicons name="business-outline" size={20} color="#3B82F6" />
                <Text style={styles.infoText}>Your MC or DOT number</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="document-outline" size={20} color="#3B82F6" />
                <Text style={styles.infoText}>Company information</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>How It Works</Text>
          <View style={styles.stepsList}>
            <View style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <Text style={styles.stepText}>Submit your information</Text>
            </View>
            <View style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <Text style={styles.stepText}>We verify with FMCSA</Text>
            </View>
            <View style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <Text style={styles.stepText}>Get your verified badge</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={() => setStep(isDriver ? "cdl-info" : "company-info")}
        >
          <Text style={styles.buttonText}>Start Verification</Text>
          <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.skipButton}
          onPress={() => router.replace("/(tabs)/chats")}
        >
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // CDL Info Screen
  if (step === "cdl-info") {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => setStep("intro")}>
          <Ionicons name="arrow-back" size={24} color="#F8FAFC" />
        </TouchableOpacity>

        <Text style={styles.title}>CDL Information</Text>
        <Text style={styles.subtitle}>Enter your CDL details exactly as shown on your license</Text>

        <View style={styles.form}>
          <Text style={styles.label}>CDL Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your CDL number"
            placeholderTextColor="#64748B"
            value={cdlNumber}
            onChangeText={setCdlNumber}
            autoCapitalize="characters"
          />

          <Text style={styles.label}>State *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stateScroll}>
            <View style={styles.stateGrid}>
              {US_STATES.map((state) => (
                <TouchableOpacity
                  key={state}
                  style={[styles.stateChip, cdlState === state && styles.stateChipSelected]}
                  onPress={() => setCdlState(state)}
                >
                  <Text style={[styles.stateChipText, cdlState === state && styles.stateChipTextSelected]}>
                    {state}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Text style={styles.label}>CDL Class</Text>
          <View style={styles.classRow}>
            {["A", "B", "C"].map((cls) => (
              <TouchableOpacity
                key={cls}
                style={[styles.classChip, cdlClass === cls && styles.classChipSelected]}
                onPress={() => setCdlClass(cls)}
              >
                <Text style={[styles.classChipText, cdlClass === cls && styles.classChipTextSelected]}>
                  Class {cls}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, (!cdlNumber || !cdlState) && styles.buttonDisabled]}
          onPress={() => setStep("cdl-photos")}
          disabled={!cdlNumber || !cdlState}
        >
          <Text style={styles.buttonText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // CDL Photos Screen
  if (step === "cdl-photos") {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => setStep("cdl-info")}>
          <Ionicons name="arrow-back" size={24} color="#F8FAFC" />
        </TouchableOpacity>

        <Text style={styles.title}>Upload Photos</Text>
        <Text style={styles.subtitle}>Take clear photos of your CDL and a selfie</Text>

        <View style={styles.photoSection}>
          <Text style={styles.photoLabel}>CDL Front *</Text>
          <TouchableOpacity
            style={[styles.photoBox, cdlFrontImage && styles.photoBoxFilled]}
            onPress={() => takePhoto("cdlFront")}
          >
            {cdlFrontImage ? (
              <Image source={{ uri: cdlFrontImage }} style={styles.photoPreview} />
            ) : (
              <>
                <Ionicons name="camera" size={32} color="#64748B" />
                <Text style={styles.photoBoxText}>Tap to take photo</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.photoSection}>
          <Text style={styles.photoLabel}>CDL Back (optional)</Text>
          <TouchableOpacity
            style={[styles.photoBox, cdlBackImage && styles.photoBoxFilled]}
            onPress={() => takePhoto("cdlBack")}
          >
            {cdlBackImage ? (
              <Image source={{ uri: cdlBackImage }} style={styles.photoPreview} />
            ) : (
              <>
                <Ionicons name="camera" size={32} color="#64748B" />
                <Text style={styles.photoBoxText}>Tap to take photo</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.photoSection}>
          <Text style={styles.photoLabel}>Selfie *</Text>
          <TouchableOpacity
            style={[styles.photoBox, styles.selfieBox, selfieImage && styles.photoBoxFilled]}
            onPress={() => takePhoto("selfie")}
          >
            {selfieImage ? (
              <Image source={{ uri: selfieImage }} style={styles.selfiePreview} />
            ) : (
              <>
                <Ionicons name="person" size={32} color="#64748B" />
                <Text style={styles.photoBoxText}>Take a selfie</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.button, (!cdlFrontImage || !selfieImage) && styles.buttonDisabled]}
          onPress={handleSubmitCDL}
          disabled={!cdlFrontImage || !selfieImage}
        >
          <Text style={styles.buttonText}>Submit for Verification</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // Company Info Screen
  if (step === "company-info") {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => setStep("intro")}>
          <Ionicons name="arrow-back" size={24} color="#F8FAFC" />
        </TouchableOpacity>

        <Text style={styles.title}>Company Information</Text>
        <Text style={styles.subtitle}>We'll verify your company with FMCSA</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Company Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your company name"
            placeholderTextColor="#64748B"
            value={companyName}
            onChangeText={setCompanyName}
          />

          <Text style={styles.label}>MC Number</Text>
          <TextInput
            style={styles.input}
            placeholder="MC-123456"
            placeholderTextColor="#64748B"
            value={mcNumber}
            onChangeText={setMcNumber}
            keyboardType="number-pad"
          />

          <Text style={styles.label}>DOT Number</Text>
          <TextInput
            style={styles.input}
            placeholder="1234567"
            placeholderTextColor="#64748B"
            value={dotNumber}
            onChangeText={setDotNumber}
            keyboardType="number-pad"
          />

          <Text style={styles.hint}>
            At least one (MC or DOT number) is required
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.button, (!companyName || (!mcNumber && !dotNumber)) && styles.buttonDisabled]}
          onPress={handleSubmitCompany}
          disabled={!companyName || (!mcNumber && !dotNumber)}
        >
          <Text style={styles.buttonText}>Submit for Verification</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // Submitting Screen
  if (step === "submitting") {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <View style={styles.loadingIcon}>
          <Ionicons name="shield" size={64} color="#3B82F6" />
        </View>
        <Text style={styles.loadingTitle}>Submitting...</Text>
        <Text style={styles.loadingSubtitle}>Please wait while we process your information</Text>
      </View>
    );
  }

  // Complete Screen
  if (step === "complete") {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark-circle" size={80} color="#10B981" />
        </View>
        <Text style={styles.successTitle}>Submitted!</Text>
        <Text style={styles.successSubtitle}>
          Your verification is being reviewed. We'll notify you once it's complete.
        </Text>
        <Text style={styles.timeEstimate}>
          Typical review time: 24-48 hours
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.replace("/(tabs)/chats")}
        >
          <Text style={styles.buttonText}>Continue to FleetChat</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return null;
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
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  backButton: {
    marginBottom: 16,
  },
  header: {
    alignItems: "center",
    marginBottom: 32,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#1E293B",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#F8FAFC",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 24,
  },
  infoCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 16,
  },
  infoList: {
    gap: 12,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoText: {
    fontSize: 15,
    color: "#94A3B8",
  },
  stepsList: {
    gap: 16,
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#3B82F620",
    justifyContent: "center",
    alignItems: "center",
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3B82F6",
  },
  stepText: {
    fontSize: 15,
    color: "#F8FAFC",
  },
  form: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: "#1E293B",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#F8FAFC",
  },
  hint: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 8,
  },
  stateScroll: {
    marginBottom: 8,
  },
  stateGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  stateChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#1E293B",
  },
  stateChipSelected: {
    backgroundColor: "#3B82F6",
  },
  stateChipText: {
    fontSize: 14,
    color: "#94A3B8",
  },
  stateChipTextSelected: {
    color: "#FFFFFF",
    fontWeight: "500",
  },
  classRow: {
    flexDirection: "row",
    gap: 12,
  },
  classChip: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#1E293B",
    alignItems: "center",
  },
  classChipSelected: {
    backgroundColor: "#3B82F6",
  },
  classChipText: {
    fontSize: 16,
    color: "#94A3B8",
  },
  classChipTextSelected: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  photoSection: {
    marginBottom: 20,
  },
  photoLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 8,
  },
  photoBox: {
    height: 160,
    backgroundColor: "#1E293B",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#334155",
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  photoBoxFilled: {
    borderStyle: "solid",
    borderColor: "#3B82F6",
  },
  selfieBox: {
    width: 160,
    height: 160,
    alignSelf: "center",
    borderRadius: 80,
  },
  photoBoxText: {
    marginTop: 8,
    fontSize: 14,
    color: "#64748B",
  },
  photoPreview: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  selfiePreview: {
    width: 160,
    height: 160,
    borderRadius: 80,
    resizeMode: "cover",
  },
  button: {
    height: 56,
    backgroundColor: "#3B82F6",
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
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
  skipButton: {
    marginTop: 16,
    alignItems: "center",
  },
  skipText: {
    fontSize: 14,
    color: "#64748B",
  },
  loadingIcon: {
    marginBottom: 24,
  },
  loadingTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#F8FAFC",
    marginBottom: 8,
  },
  loadingSubtitle: {
    fontSize: 16,
    color: "#94A3B8",
    textAlign: "center",
  },
  successIcon: {
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#F8FAFC",
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 16,
    color: "#94A3B8",
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 32,
    lineHeight: 24,
  },
  timeEstimate: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 32,
  },
});

