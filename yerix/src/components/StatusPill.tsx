import { StyleSheet, Text, View } from "react-native";
import { useColorScheme } from "react-native";
import { Colors } from "@/theme/colors";
import { Spacing } from "@/theme/spacing";

export type StatusPillProps = {
  label: string;
  variant?: "active" | "ended" | "cancelled" | "default" | "listening" | "danger";
};
export function StatusPill({ label, variant = "default" }: StatusPillProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme === "dark" ? "dark" : "light"];
  const conf = {
    active: { bg: c.successTint, color: c.success },
    ended: { bg: c.muted, color: c.textSecondary },
    cancelled: { bg: c.muted, color: c.textSecondary },
    default: { bg: c.muted, color: c.textSecondary },
    listening: { bg: c.blueTint, color: c.primary },
    danger: { bg: c.dangerTint, color: c.danger },
  }[variant];
  return (
    <View style={[styles.container, { backgroundColor: conf.bg }]}>
      <Text style={[styles.text, { color: conf.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { fontSize: 12, fontWeight: "700", letterSpacing: 0.5 },
});
