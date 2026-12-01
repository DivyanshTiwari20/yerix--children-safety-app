import { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";
import { useRouter } from "expo-router";
import { useAuth } from "@/state/auth";
import { Colors } from "@/theme/colors";
import { Spacing } from "@/theme/spacing";

export default function LoginScreen() {
  const { signInWithGoogle, error: authError } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const scheme = useColorScheme();
  const colors = Colors[scheme === "dark" ? "dark" : "light"];

  const handleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert("Google sign-in failed", String((error as Error).message ?? error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={styles.brand}>
          <View style={[styles.logoBadge, { backgroundColor: colors.card }]}>
            <SymbolView
              name={{ ios: "shield.fill", android: "security", web: "shield" }}
              tintColor={colors.primary}
              size={30}
            />
          </View>
          <View style={styles.logoTextWrap}>
            <Text style={[styles.logoMain, { color: colors.text }]}>yeric</Text>
            <Text style={[styles.logoDot, { color: colors.success }]}>•</Text>
          </View>
          <Text style={[styles.tagline, { color: colors.textSecondary }]}>
            Your personal safety scout, buddy and assistant.
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Continue with Google"
            style={[styles.googleButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleSignIn}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.primary} size="small" />
            ) : (
              <>
                <Text style={[styles.googleMark, { color: colors.primary }]}>G</Text>
                <Text style={[styles.googleLabel, { color: colors.text }]}>Continue with Google</Text>
              </>
            )}
          </TouchableOpacity>
          {authError ? (
            <View style={styles.errorRow}>
              <SymbolView name={{ ios: "exclamationmark.triangle.fill", android: "error", web: "error" }} tintColor={colors.danger} size={14} />
              <Text style={[styles.error, { color: colors.danger }]}>{authError}</Text>
            </View>
          ) : null}
          <Text style={[styles.privacy, { color: colors.textSecondary }]}>
            Your account keeps your profile and safety settings in sync.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { flex: 1, justifyContent: "center", padding: Spacing.screen },
  brand: { alignItems: "center", gap: 16 },
  logoBadge: { width: 64, height: 64, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  logoTextWrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  logoMain: { fontSize: 34, fontWeight: "800", letterSpacing: -1 },
  logoDot: { fontSize: 16, fontWeight: "700", lineHeight: 1 },
  tagline: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  actions: { gap: 14, marginTop: 24 },
  googleButton: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#FFFFFF",
    width: "100%",
  },
  googleLabel: { fontSize: 15, fontWeight: "700" },
  googleMark: { fontSize: 20, fontWeight: "800", color: "#4285F4" },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  error: { fontSize: 13, fontWeight: "600" },
  privacy: { fontSize: 12, textAlign: "center", lineHeight: 18 },
});
