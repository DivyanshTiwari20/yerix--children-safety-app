import { StyleSheet, Text, TouchableOpacity, StyleProp, TextStyle, ViewStyle } from "react-native";
import { useColorScheme } from "react-native";
import { Colors } from "@/theme/colors";
import { Radius, Spacing } from "@/theme/spacing";

export type ButtonProps = {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: "primary" | "danger" | "outline" | "ghost";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};
export function Button({ children, onPress, variant = "primary", disabled, style, textStyle }: ButtonProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme === "dark" ? "dark" : "light"];
  const isDanger = variant === "danger";
  const isOutline = variant === "outline";
  const isGhost = variant === "ghost";
  const bg = disabled
    ? c.muted
    : isOutline
    ? "transparent"
    : isGhost
    ? "transparent"
    : isDanger
    ? c.danger
    : "#1B2242";
  const border = isOutline || isGhost ? c.border : "transparent";
  const color = disabled ? c.textSecondary : isDanger ? "#fff" : isOutline || isGhost ? c.text : "#fff";
  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
      onPress={onPress && !disabled ? onPress : undefined}
      disabled={disabled}
    >
      <Text style={[styles.text, { color }, textStyle]}>{children}</Text>
    </TouchableOpacity>
  );
}

  const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    minHeight: 56,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginBottom: Spacing.three,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  text: { fontWeight: "700", fontSize: 15, letterSpacing: 0.2 },
});
