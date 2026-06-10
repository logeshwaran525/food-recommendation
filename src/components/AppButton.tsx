import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";

import { theme } from "../styles/theme";

type AppButtonProps = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost";
  style?: ViewStyle;
};

export function AppButton({ label, icon, onPress, variant = "primary", style }: AppButtonProps) {
  const isPrimary = variant === "primary";
  const isGhost = variant === "ghost";

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isPrimary && styles.primary,
        variant === "secondary" && styles.secondary,
        isGhost && styles.ghost,
        pressed && styles.pressed,
        style
      ]}
    >
      <Ionicons
        name={icon}
        size={18}
        color={isPrimary ? theme.colors.surface : theme.colors.primary}
      />
      <Text style={[styles.label, isPrimary && styles.primaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: theme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.primary
  },
  primary: {
    backgroundColor: theme.colors.primary
  },
  secondary: {
    backgroundColor: theme.colors.surface
  },
  ghost: {
    borderColor: "transparent",
    backgroundColor: "transparent"
  },
  pressed: {
    opacity: 0.78
  },
  label: {
    color: theme.colors.primary,
    fontWeight: "800",
    fontSize: 15
  },
  primaryLabel: {
    color: theme.colors.surface
  }
});
