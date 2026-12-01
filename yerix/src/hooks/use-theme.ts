import { Colors } from "@/theme/colors";
import { useTheme as useAppTheme } from "@/state/theme";

export function useTheme() {
  const { resolved } = useAppTheme();
  const colors = Colors[resolved];
  return {
    text: colors.text,
    background: colors.background,
    backgroundElement: colors.card,
    backgroundSelected: colors.blueTint,
    textSecondary: colors.textSecondary,
  };
}
