import { Ionicons } from "@expo/vector-icons";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { AppButton } from "../components/AppButton";
import { FilterChip } from "../components/FilterChip";
import { theme } from "../styles/theme";
import { AppFilters, Stall } from "../types";

type HomeScreenProps = {
  budget: string;
  members: string;
  filters: AppFilters;
  availableItems: number;
  selectedStall: Stall | null;
  onBudgetChange: (value: string) => void;
  onMembersChange: (value: string) => void;
  onFiltersChange: (value: AppFilters) => void;
  onRecommend: () => void;
  onOpenStalls: () => void;
  onClearStall: () => void;
};

export function HomeScreen({
  budget,
  members,
  filters,
  availableItems,
  selectedStall,
  onBudgetChange,
  onMembersChange,
  onFiltersChange,
  onRecommend,
  onOpenStalls,
  onClearStall
}: HomeScreenProps) {
  const updateFilter = (key: keyof AppFilters) => {
    onFiltersChange({ ...filters, [key]: !filters[key] });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.badge}>
            <Ionicons name="fast-food-outline" size={17} color={theme.colors.primary} />
            <Text style={styles.badgeText}>Mall food court planner</Text>
          </View>
          <Text style={styles.title}>Mall Food Recommendation System</Text>
          <Text style={styles.subtitle}>
            Enter your budget and member count. The planner can suggest a mixed food plan
            across the mall or help you choose from one selected hotel or stall.
          </Text>
        </View>

        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Start with your group budget</Text>
          {selectedStall && (
            <View style={styles.selectedStall}>
              <Ionicons name="storefront-outline" size={18} color={theme.colors.primary} />
              <Text style={styles.selectedStallText}>Planning only from {selectedStall.name}</Text>
              <Text onPress={onClearStall} style={styles.clearStallText}>Use all</Text>
            </View>
          )}
          <View style={styles.inputGrid}>
            <View style={styles.field}>
              <Text style={styles.label}>Budget</Text>
              <View style={styles.inputWrap}>
                <Text style={styles.currency}>Rs.</Text>
                <TextInput
                  value={budget}
                  onChangeText={onBudgetChange}
                  keyboardType="number-pad"
                  placeholder="1000"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Members</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="people-outline" size={20} color={theme.colors.subtleText} />
                <TextInput
                  value={members}
                  onChangeText={onMembersChange}
                  keyboardType="number-pad"
                  placeholder="4"
                  style={styles.input}
                />
              </View>
            </View>
          </View>

          <View style={styles.filterBlock}>
            <Text style={styles.label}>Food preferences</Text>
            <View style={styles.chips}>
              <FilterChip label="Veg" icon="leaf-outline" selected={filters.vegOnly} onPress={() => updateFilter("vegOnly")} />
              <FilterChip
                label="Non-veg"
                icon="restaurant-outline"
                selected={filters.nonVegAllowed}
                onPress={() => updateFilter("nonVegAllowed")}
              />
              <FilterChip
                label="Kids"
                icon="happy-outline"
                selected={filters.kidsFriendly}
                onPress={() => updateFilter("kidsFriendly")}
              />
              <FilterChip label="Healthy" icon="fitness-outline" selected={filters.healthy} onPress={() => updateFilter("healthy")} />
              <FilterChip
                label="Family packs"
                icon="basket-outline"
                selected={filters.familyPack}
                onPress={() => updateFilter("familyPack")}
              />
            </View>
          </View>

          <View style={styles.actions}>
            <AppButton
              label={selectedStall ? "Suggest plan from selected stall" : "Suggest mall food plan"}
              icon="sparkles-outline"
              onPress={onRecommend}
            />
            <AppButton label="Choose food hotel / stall" icon="storefront-outline" variant="secondary" onPress={onOpenStalls} />
          </View>
        </View>

        <View style={styles.flowPanel}>
          <View style={styles.flowItem}>
            <Ionicons name="wallet-outline" size={22} color={theme.colors.primary} />
            <View style={styles.flowText}>
              <Text style={styles.flowTitle}>Budget route</Text>
              <Text style={styles.flowDescription}>Get a plan with different foods from different nearby stalls.</Text>
            </View>
          </View>
          <View style={styles.flowItem}>
            <Ionicons name="storefront-outline" size={22} color={theme.colors.coral} />
            <View style={styles.flowText}>
              <Text style={styles.flowTitle}>Stall route</Text>
              <Text style={styles.flowDescription}>Pick one food hotel or stall, then plan within that menu only.</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{availableItems}</Text>
            <Text style={styles.statLabel}>Food items</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>3</Text>
            <Text style={styles.statLabel}>Plans ranked</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>LLM</Text>
            <Text style={styles.statLabel}>Backend ready</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1
  },
  container: {
    padding: theme.spacing.lg,
    gap: theme.spacing.lg
  },
  header: {
    paddingTop: theme.spacing.md
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: theme.radius.sm,
    backgroundColor: "#e6f2ed",
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.md
  },
  badgeText: {
    color: theme.colors.primary,
    fontWeight: "800",
    fontSize: 13
  },
  title: {
    color: theme.colors.text,
    fontWeight: "900",
    fontSize: 34,
    lineHeight: 39
  },
  subtitle: {
    color: theme.colors.subtleText,
    fontSize: 16,
    lineHeight: 23,
    marginTop: theme.spacing.sm
  },
  panel: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: theme.spacing.md
  },
  panelTitle: {
    color: theme.colors.text,
    fontWeight: "900",
    fontSize: 19
  },
  selectedStall: {
    borderRadius: theme.radius.sm,
    backgroundColor: "#e6f2ed",
    padding: theme.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs
  },
  selectedStallText: {
    color: theme.colors.primaryDark,
    fontWeight: "800",
    flex: 1
  },
  clearStallText: {
    color: theme.colors.primary,
    fontWeight: "900"
  },
  inputGrid: {
    flexDirection: "row",
    gap: theme.spacing.md
  },
  field: {
    flex: 1,
    gap: theme.spacing.xs
  },
  label: {
    color: theme.colors.text,
    fontWeight: "800",
    fontSize: 13
  },
  inputWrap: {
    height: 52,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: "#fffcf7",
    paddingHorizontal: theme.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs
  },
  currency: {
    color: theme.colors.subtleText,
    fontSize: 15,
    fontWeight: "900"
  },
  input: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "800"
  },
  filterBlock: {
    gap: theme.spacing.sm
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  },
  actions: {
    gap: theme.spacing.sm
  },
  flowPanel: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: theme.spacing.md
  },
  flowItem: {
    flexDirection: "row",
    gap: theme.spacing.md,
    alignItems: "flex-start"
  },
  flowText: {
    flex: 1
  },
  flowTitle: {
    color: theme.colors.text,
    fontWeight: "900",
    fontSize: 16
  },
  flowDescription: {
    color: theme.colors.subtleText,
    lineHeight: 20,
    marginTop: 2
  },
  statsRow: {
    flexDirection: "row",
    gap: theme.spacing.sm
  },
  stat: {
    flex: 1,
    minHeight: 84,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.mutedSurface,
    padding: theme.spacing.sm,
    justifyContent: "center"
  },
  statValue: {
    color: theme.colors.primaryDark,
    fontWeight: "900",
    fontSize: 23
  },
  statLabel: {
    color: theme.colors.subtleText,
    fontWeight: "700",
    marginTop: 2
  }
});
