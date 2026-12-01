import { Alert, AppState, Linking } from "react-native";

let pendingUrl: string | null = null;
let pendingLaunchTimer: ReturnType<typeof setTimeout> | null = null;

function clearPendingLaunch(): void {
  if (pendingLaunchTimer) {
    clearTimeout(pendingLaunchTimer);
    pendingLaunchTimer = null;
  }
  pendingUrl = null;
}

async function launchWhatsAppUrl(url: string): Promise<void> {
  const supported = await Linking.canOpenURL(url);
  if (!supported) throw new Error("WhatsApp is not available");
  await Linking.openURL(url);
}

AppState.addEventListener("change", (state) => {
  if (state !== "active" || !pendingUrl || pendingLaunchTimer) return;

  pendingLaunchTimer = setTimeout(() => {
    pendingLaunchTimer = null;
    if (AppState.currentState !== "active" || !pendingUrl) return;

    const url = pendingUrl;
    pendingUrl = null;
    launchWhatsAppUrl(url).catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      console.error("Failed to open queued WhatsApp alert", error);
      Alert.alert("Unable to open WhatsApp", message);
    });
  }, 500);
});

export async function openWhatsApp(phoneDigits: string, message: string): Promise<void> {
  const normalizedPhone = phoneDigits.replace(/\D/g, "");
  if (!normalizedPhone) throw new Error("Contact phone number is invalid");
  const url = `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;

  if (AppState.currentState !== "active") {
    pendingUrl = url;
    return;
  }

  clearPendingLaunch();
  await launchWhatsAppUrl(url);
}
