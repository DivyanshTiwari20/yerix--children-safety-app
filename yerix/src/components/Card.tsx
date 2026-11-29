import { StyleSheet, View, StyleProp, ViewStyle } from "react-native";
import { useColorScheme } from "react-native";
import { Colors } from "@/theme/colors";
import { Spacing } from "@/theme/spacing";

export type CardProps = { children: React.ReactNode; style?: StyleProp<ViewStyle> };
export function Card({ children, style }: CardProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme === "dark" ? "dark" : "light"];
  return (
    <View style={[styles.container, { backgroundColor: c.card, borderColor: c.border, shadowColor: c.shadow }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    borderWidth: 1,
    padding: Spacing.four,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
    backgroundColor: "#FFFFFF",
  },
});
