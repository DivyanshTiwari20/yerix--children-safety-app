import { useEffect } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import { Linking } from "react-native";
import { useRouter } from "expo-router";
import { useColorScheme } from "react-native";
import * as SecureStore from "expo-secure-store";
import { Colors } from "@/theme/colors";
import { API_URL } from "@/constants";

const SESSION_KEY = "yerix_auth_session";
const CODE_VERIFIER_KEY = "yerix_code_verifier";

export default function AuthCallbackScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = Colors[scheme === "dark" ? "dark" : "light"];

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        await WebBrowser.maybeCompleteAuthSession();

        const url = await Linking.getInitialURL();
        if (!url) {
          router.replace("/(tabs)");
          return;
        }

        const callbackUrl = new URL(url);
        const code = callbackUrl.searchParams.get("code");
        const error = callbackUrl.searchParams.get("error") || callbackUrl.searchParams.get("error_description");

        if (error) throw new Error(error);
        if (!code) throw new Error("No authorization code received");

        const codeVerifier = await SecureStore.getItemAsync(CODE_VERIFIER_KEY);
        if (!codeVerifier) throw new Error("Session expired, please sign in again");

        const exchangeResponse = await fetch(`${API_URL}/api/auth/google/exchange`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ code, codeVerifier }),
        });

        if (!exchangeResponse.ok) {
          const body = await exchangeResponse.json().catch(() => ({}));
          throw new Error(typeof body.error === "string" && body.error ? body.error : "Could not complete sign-in");
        }

        const session = await exchangeResponse.json();
        const normalized = {
          ...session,
          expires_at: session.expires_at ?? Math.floor(Date.now() / 1000) + (session.expires_in ?? 3600),
        };
        await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(normalized));
        await SecureStore.deleteItemAsync(CODE_VERIFIER_KEY);

        router.replace("/(tabs)");
      } catch (error) {
        Alert.alert("Sign-in failed", String((error as Error).message ?? error));
        router.replace("/");
      }
    };

    handleAuthCallback();
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.text, { color: colors.text }]}>Signing in...</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  text: { marginTop: 12, fontSize: 15, fontWeight: "600" },
});
