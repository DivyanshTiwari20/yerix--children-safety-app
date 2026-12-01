import { useEffect, useRef, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";
import { router, usePathname } from "expo-router";
import { useAppState } from "@/state/store";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { SOSButton } from "@/components/SOSButton";
import { StatusPill } from "@/components/StatusPill";
import { startSafeMode, stopSafeMode } from "@/services/safeMode";
import { startEmergencyFlow, subscribe } from "@/services/emergency";
import { SAFE_MODE_DEFAULT_MIN, SAFE_MODE_OPTIONS_MIN } from "@/constants";
import { Colors } from "@/theme/colors";
import { Radius, Spacing } from "@/theme/spacing";
import { useTheme } from "@/state/theme";

export default function HomeScreen() {
  const { state, dispatch } = useAppState();
  const { resolved } = useTheme();
  const colors = Colors[resolved];
  const isDark = resolved === "dark";
  const [duration, setDuration] = useState(SAFE_MODE_DEFAULT_MIN);
  const [safeModeEnd, setSafeModeEnd] = useState<number | null>(null);
  const [armSecondsLeft, setArmSecondsLeft] = useState(0);
  const pathname = usePathname();
  const currentPath = useRef(pathname);
  const emergencyRouteOpen = useRef(pathname === "/emergency");

  const active = safeModeEnd != null && Date.now() < safeModeEnd;
  const remaining = active ? Math.max(0, Math.ceil((safeModeEnd - Date.now()) / 60000)) : 0;
  const remainingHours = Math.floor(remaining / 60);
  const remainingMinutes = remaining % 60;
  const remainingLabel = remainingHours > 0 ? `${remainingHours}h ${remainingMinutes}m remaining` : `${remainingMinutes}m remaining`;
  const endTime = safeModeEnd == null ? "" : new Date(safeModeEnd).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  useEffect(() => {
    currentPath.current = pathname;
    emergencyRouteOpen.current = pathname === "/emergency";
  }, [pathname]);

  useEffect(() => {
    return subscribe((status) => {
      if (status === "idle") {
        emergencyRouteOpen.current = false;
        return;
      }
      if (
        (status === "countdown" || status === "active") &&
        currentPath.current !== "/emergency" &&
        !emergencyRouteOpen.current
      ) {
        emergencyRouteOpen.current = true;
        router.push("/emergency");
      }
    });
  }, []);

  useEffect(() => {
    if (state.safeModeEnd != null) setSafeModeEnd(state.safeModeEnd);
  }, [state.safeModeEnd]);

  useEffect(() => {
    const expiresAt = state.armExpiresAt;
    if (!state.armed || expiresAt == null) {
      setArmSecondsLeft(0);
      return;
    }
    const updateCountdown = () => {
      setArmSecondsLeft(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)));
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [state.armed, state.armExpiresAt]);

  const handleStart = async () => {
    try {
      await startSafeMode(duration);
      const end = Date.now() + duration * 60 * 1000;
      setSafeModeEnd(end);
      dispatch({ type: "setSafeModeEnd", end });
    } catch (error) {
      Alert.alert("Safe Mode failed to start", String((error as Error).message ?? error));
    }
  };

  const handleStop = async () => {
    try {
      await stopSafeMode();
    } catch (error) {
      console.error("Failed to stop Safe Mode", error);
    }
    setSafeModeEnd(null);
    dispatch({ type: "setSafeModeEnd", end: null });
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heading}>
          <View style={[styles.logoBadge, { backgroundColor: colors.card }]}>
            <SymbolView name={{ ios: "shield.fill", android: "security", web: "shield" }} tintColor={colors.primary} size={22} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>YERIX</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Children&apos;s safety, with you.</Text>
        </View>

        <Card style={[styles.hero, { backgroundColor: isDark ? "#1B2242" : colors.primary, borderColor: isDark ? "#1B2242" : colors.primary }]}>
          <Text style={styles.heroEyebrow}>SAFE MODE</Text>
          <Text style={styles.heroStatus}>{active ? `ON until ${endTime}` : "OFF"}</Text>
          <Text style={styles.heroDetail}>{active ? remainingLabel : "Listening only while you choose to keep it on."}</Text>
          <Button
            onPress={active ? handleStop : handleStart}
            style={[
              styles.heroButton,
              {
                backgroundColor: isDark ? "#111629" : "#FFFFFF",
                borderColor: isDark ? "#111629" : "#FFFFFF",
              },
            ]}
            textStyle={{ color: colors.primary }}
          >
            {active ? "Stop Safe Mode" : "Start Safe Mode"}
          </Button>
        </Card>

        {state.armed && (
          <View style={styles.armedPill}>
            <StatusPill label={`Listening… ${armSecondsLeft}s`} variant="listening" />
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Duration</Text>
          <View style={styles.chips}>
            {SAFE_MODE_OPTIONS_MIN.map((minutes) => {
              const selected = duration === minutes;
              return (
                <TouchableOpacity
                  key={minutes}
                  style={[
                    styles.chip,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    selected && {
                      backgroundColor: isDark ? "#1B2242" : colors.primary,
                      borderColor: isDark ? "#1B2242" : colors.primary,
                    },
                  ]}
                  onPress={() => setDuration(minutes)}
                >
                  <Text style={[styles.chipText, { color: selected ? "#FFFFFF" : colors.text }]}>{minutes} min</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Card style={styles.sosCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Emergency SOS</Text>
          <SOSButton onSos={() => startEmergencyFlow("sos")} />
        </Card>

        <Button variant="outline" onPress={() => startEmergencyFlow("test")} style={[styles.testButton, { borderColor: colors.border }]} textStyle={{ color: colors.primary }}>
          Test emergency
        </Button>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Last heard</Text>
          <Card style={styles.lastHeardCard}>
            {state.heardHistory.length === 0 ? (
              <Text style={[styles.lastHeard, { color: colors.textSecondary }]}>—</Text>
            ) : (
              state.heardHistory.slice(-5).reverse().map((entry, index) => (
                <View key={`${entry.timestamp}-${index}`} style={styles.heardEntry}>
                  <Text style={[styles.heardTimestamp, { color: colors.textSecondary }]}>
                    {new Date(entry.timestamp).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })}
                  </Text>
                  <Text numberOfLines={1} style={[styles.lastHeard, { color: colors.text }]}>{entry.text}</Text>
                </View>
              ))
            )}
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { padding: Spacing.screen, gap: Spacing.section },
  heading: { gap: 10 },
  logoBadge: { width: 44, height: 44, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -1 },
  subtitle: { fontSize: 14, lineHeight: 20 },
  hero: { width: "100%", padding: 24, gap: 14 },
  heroEyebrow: { color: "rgba(255,255,255,0.85)", fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  heroStatus: { color: "#FFFFFF", fontSize: 24, fontWeight: "800" },
  heroDetail: { color: "rgba(255,255,255,0.9)", fontSize: 14, lineHeight: 20 },
  heroButton: { backgroundColor: "#111629", borderColor: "#111629", borderRadius: 16, height: 52 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: "700" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 40, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, alignItems: "center", justifyContent: "center" },
  chipText: { fontSize: 13, fontWeight: "700" },
  sosCard: { alignItems: "center", gap: 14, paddingHorizontal: 0 },
  testButton: { height: 52, borderRadius: 16 },
  lastHeardCard: { padding: 16 },
  armedPill: { alignItems: "flex-start" },
  heardEntry: { flexDirection: "row", alignItems: "center", gap: 8 },
  heardTimestamp: { fontSize: 11 },
  lastHeard: { fontSize: 13 },
});
