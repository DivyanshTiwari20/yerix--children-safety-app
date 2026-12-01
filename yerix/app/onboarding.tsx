import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useAuth } from "@/state/auth";
import { Colors } from "@/theme/colors";
import { Spacing } from "@/theme/spacing";

export default function OnboardingScreen() {
  const { user, error: authError, saveProfile, signOut } = useAuth();
  const suggestedName = user?.user_metadata?.full_name ?? user?.user_metadata?.name;
  const [fullName, setFullName] = useState(typeof suggestedName === "string" ? suggestedName : "");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const scheme = useColorScheme();
  const colors = Colors[scheme === "dark" ? "dark" : "light"];

  const handleContinue = async () => {
    if (!fullName.trim()) {
      Alert.alert("Name required", "Enter your name to continue.");
      return;
    }
    setSaving(true);
    try {
      await saveProfile({ full_name: fullName.trim(), phone: phone.trim() });
    } catch (error) {
      Alert.alert("Could not save profile", String((error as Error).message ?? error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <SymbolView name={{ ios: "person.fill", android: "person", web: "person" }} tintColor={colors.primary} size={26} />
          <Text style={[styles.title, { color: colors.text }]}>Your safety profile</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Add your details so your YERIX profile is ready. You can update them later.
          </Text>
        </View>

        <Card style={styles.formCard}>
          {authError ? (
            <View style={styles.errorRow}>
              <SymbolView name={{ ios: "exclamationmark.triangle.fill", android: "error", web: "error" }} tintColor={colors.danger} size={14} />
              <Text style={[styles.error, { color: colors.danger }]}>{authError}</Text>
            </View>
          ) : null}
          <Text style={[styles.label, { color: colors.text }]}>Your name</Text>
          <TextInput
            accessibilityLabel="Your name"
            style={[styles.input, { backgroundColor: colors.muted, color: colors.text }]}
            placeholder="Full name"
            placeholderTextColor={colors.textSecondary}
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            autoComplete="name"
            returnKeyType="next"
          />
          <Text style={[styles.label, { color: colors.text }]}>Phone number (optional)</Text>
          <View style={[styles.phoneField, { backgroundColor: colors.muted }]}>
            <Text style={[styles.countryCode, { color: colors.text }]}>+91</Text>
            <TextInput
              accessibilityLabel="Phone number"
              style={[styles.phoneInput, { color: colors.text }]}
              placeholder="10-digit mobile number"
              placeholderTextColor={colors.textSecondary}
              value={phone}
              onChangeText={(text) => setPhone(text.replace(/\D/g, "").slice(0, 10))}
              keyboardType="phone-pad"
              maxLength={10}
            />
          </View>
          <Button onPress={handleContinue} disabled={saving} style={styles.continueButton}>
            {saving ? "Saving..." : "Continue"}
          </Button>
          {authError ? (
            <Button variant="outline" onPress={signOut} style={styles.signOutButton}>
              Sign out and try again
            </Button>
          ) : null}
          <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "center", padding: Spacing.screen, gap: Spacing.section },
  header: { gap: 10 },
  title: { fontSize: 26, fontWeight: "800", letterSpacing: -1 },
  subtitle: { fontSize: 14, lineHeight: 20 },
  formCard: { gap: 16, paddingHorizontal: 0 },
  label: { fontSize: 13, fontWeight: "700" },
  input: {
    height: 56,
    borderRadius: 14,
    paddingHorizontal: 20,
    fontSize: 15,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: "transparent",
  },
  phoneField: {
    height: 56,
    borderRadius: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "transparent",
  },
  countryCode: { fontSize: 15, fontWeight: "700" },
  phoneInput: { flex: 1, height: 56, fontSize: 15, paddingHorizontal: 16 },
  continueButton: { width: "100%", height: 56, marginTop: Spacing.two },
  signOutButton: { width: "100%", height: 56, marginTop: Spacing.two },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  error: { fontSize: 13, fontWeight: "600" },
  email: { fontSize: 12, textAlign: "center" },
});
