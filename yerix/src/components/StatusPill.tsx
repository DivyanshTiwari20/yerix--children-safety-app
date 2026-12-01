import { StyleSheet, Text, View } from "react-native";
import { Colors } from "@/theme/colors";
import { useTheme } from "@/state/theme";

export type StatusPillProps = {
  label: string;
  variant?: "active" | "ended" | "cancelled" | "default" | "listening" | "danger";
};
export function StatusPill({ label, variant = "default" }: StatusPillProps) {
  const { resolved } = useTheme();
  const c = Colors[resolved];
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
