import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "@/theme/colors";
import { useTheme } from "@/state/theme";
import { SOS_HOLD_MS } from "@/constants";

type Props = { onSos: () => void; label?: string };
export function SOSButton({ onSos, label = "Hold for help" }: Props) {
  const { resolved } = useTheme();
  const c = Colors[resolved];
  const [held, setHeld] = useState(false);
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAt = useRef<number | null>(null);

  const start = () => {
    if (timer.current) clearInterval(timer.current);
    setHeld(true);
    setProgress(0);
    startedAt.current = Date.now();
    timer.current = setInterval(() => {
      const elapsed = startedAt.current == null ? 0 : Date.now() - startedAt.current;
      const next = Math.min(100, (elapsed / SOS_HOLD_MS) * 100);
      setProgress(next);
      if (next >= 100) {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        startedAt.current = null;
        setHeld(false);
        onSos();
      }
    }, 50);
  };
  const stop = () => {
    setHeld(false);
    startedAt.current = null;
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
    setProgress(0);
  };
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    []
  );

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={[styles.button, held && styles.active, { backgroundColor: resolved === "dark" ? "#1B2242" : c.danger }]}
        onPressIn={start}
        onPressOut={stop}
      >
        <View pointerEvents="none" style={styles.ring}>
          <View style={[styles.fill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.hint}>hold 2s</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: 150, height: 150, alignSelf: "center" },
  button: {
    position: "relative",
    width: 150,
    height: 150,
    borderRadius: 75,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.2)",
  },
  active: { transform: [{ scale: 0.96 }] },
  ring: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 150,
    height: 150,
    borderRadius: 75,
    overflow: "hidden",
  },
  fill: {
    position: "absolute",
    top: 0,
    left: 0,
    height: 150,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  label: { color: "#fff", fontWeight: "800", fontSize: 18 },
  hint: { color: "rgba(255,255,255,0.8)", fontSize: 11, marginTop: 4 },
});
