import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text } from "react-native";

import { theme } from "../styles/theme";

type FilterChipProps = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  selected: boolean;
  onPress: () => void;
};

export function FilterChip({ label, icon, selected, onPress }: FilterChipProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected]}
    >
      <Ionicons
        name={icon}
        size={16}
        color={selected ? theme.colors.surface : theme.colors.primary}
      />
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 38,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.sm,
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs
  },
  selected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  label: {
    color: theme.colors.text,
    fontWeight: "700",
    fontSize: 13
  },
  selectedLabel: {
    color: theme.colors.surface
  }
});
