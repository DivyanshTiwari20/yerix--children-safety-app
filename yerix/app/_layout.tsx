import { StatusBar } from "expo-status-bar";
import { ThemeProvider, useTheme } from "@/state/theme";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "@/state/auth";
import { AppProvider } from "@/state/store";
import { Stack } from "expo-router";

// Login/onboarding flow disabled — go directly to the homepage with dummy dev creds.
function AppNavigator() {
  const { resolved } = useTheme();
  return (
    <>
      <StatusBar style={resolved === "dark" ? "light" : "dark"} hidden={false} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppProvider>
            <AppNavigator />
          </AppProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
