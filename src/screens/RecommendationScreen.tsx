import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "../components/AppButton";
import { theme } from "../styles/theme";
import { RecommendationPlan, Stall } from "../types";
import { formatCurrency } from "../utils/currency";

type RecommendationScreenProps = {
  budget: number;
  members: number;
  selectedStall: Stall | null;
  plans: RecommendationPlan[];
  isLoading?: boolean;
  onBack: () => void;
  onStartOver: () => void;
};

export function RecommendationScreen({
  budget,
  members,
  selectedStall,
  plans,
  isLoading = false,
  onBack,
  onStartOver
}: RecommendationScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.topActions}>
        <AppButton label="Back" icon="chevron-back" variant="ghost" onPress={onBack} style={styles.ghostButton} />
        <AppButton label="Start over" icon="refresh-outline" variant="secondary" onPress={onStartOver} />
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>LLM Food Plan Suggestions</Text>
        <Text style={styles.subtitle}>
          {selectedStall ? `Planned only from ${selectedStall.name}` : "Planned across different nearby food stalls"} for {members} member
          {members === 1 ? "" : "s"} within {formatCurrency(budget)}.
        </Text>
      </View>

      {isLoading && (
        <View style={styles.empty}>
          <Ionicons name="sparkles-outline" size={34} color={theme.colors.primary} />
          <Text style={styles.emptyTitle}>Finding your food plan</Text>
          <Text style={styles.emptyText}>Checking budget, members, portions, and stall menus.</Text>
        </View>
      )}

      {!isLoading && plans.length === 0 && (
        <View style={styles.empty}>
          <Ionicons name="alert-circle-outline" size={34} color={theme.colors.danger} />
          <Text style={styles.emptyTitle}>No plan fits this budget</Text>
          <Text style={styles.emptyText}>Try increasing the budget or relaxing filters.</Text>
        </View>
      )}

      {plans.map((plan, index) => (
        <View key={plan.planName} style={styles.planCard}>
          <View style={styles.planHeader}>
            <View style={styles.rank}>
              <Text style={styles.rankText}>{index + 1}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.planName}>{plan.planName}</Text>
              <Text style={styles.reasoning}>{plan.reasoning}</Text>
            </View>
          </View>

          <View style={styles.items}>
            {plan.items.map((item) => (
              <View key={`${plan.planName}-${item.food}`} style={styles.itemRow}>
                <View style={styles.itemIcon}>
                  <Ionicons name={item.category === "Drinks" ? "cafe-outline" : "fast-food-outline"} size={17} color={theme.colors.primary} />
                </View>
                <View style={styles.itemText}>
                  <Text style={styles.food}>{item.quantity} x {item.food}</Text>
                  <Text style={styles.stall}>{item.stall} - {formatCurrency(item.unitPrice)} each</Text>
                </View>
                <Text style={styles.price}>{formatCurrency(item.price)}</Text>
              </View>
            ))}
          </View>

          <View style={styles.totalBox}>
            <View>
              <Text style={styles.totalLabel}>Total cost</Text>
              <Text style={styles.totalValue}>{formatCurrency(plan.totalCost)}</Text>
            </View>
            <View style={styles.remaining}>
              <Text style={styles.remainingLabel}>Remaining</Text>
              <Text style={styles.remainingValue}>{formatCurrency(plan.remainingBudget)}</Text>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.lg,
    gap: theme.spacing.lg
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.sm
  },
  ghostButton: {
    paddingHorizontal: 0
  },
  header: {
    gap: theme.spacing.xs
  },
  title: {
    color: theme.colors.text,
    fontSize: 31,
    fontWeight: "900"
  },
  subtitle: {
    color: theme.colors.subtleText,
    fontSize: 15,
    lineHeight: 22
  },
  empty: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    alignItems: "center",
    gap: theme.spacing.sm
  },
  emptyTitle: {
    color: theme.colors.text,
    fontWeight: "900",
    fontSize: 18
  },
  emptyText: {
    color: theme.colors.subtleText
  },
  planCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: theme.spacing.md
  },
  planHeader: {
    flexDirection: "row",
    gap: theme.spacing.md
  },
  rank: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primary
  },
  rankText: {
    color: theme.colors.surface,
    fontWeight: "900",
    fontSize: 18
  },
  flex: {
    flex: 1
  },
  planName: {
    color: theme.colors.text,
    fontWeight: "900",
    fontSize: 20
  },
  reasoning: {
    color: theme.colors.subtleText,
    lineHeight: 20,
    marginTop: 3
  },
  items: {
    gap: theme.spacing.sm
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    minHeight: 54
  },
  itemIcon: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e6f2ed"
  },
  itemText: {
    flex: 1
  },
  food: {
    color: theme.colors.text,
    fontWeight: "800"
  },
  stall: {
    color: theme.colors.subtleText,
    marginTop: 2,
    fontSize: 12
  },
  price: {
    color: theme.colors.text,
    fontWeight: "900"
  },
  totalBox: {
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.mutedSurface,
    padding: theme.spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  totalLabel: {
    color: theme.colors.subtleText,
    fontWeight: "700"
  },
  totalValue: {
    color: theme.colors.text,
    fontWeight: "900",
    fontSize: 21,
    marginTop: 2
  },
  remaining: {
    alignItems: "flex-end"
  },
  remainingLabel: {
    color: theme.colors.subtleText,
    fontWeight: "700"
  },
  remainingValue: {
    color: theme.colors.success,
    fontWeight: "900",
    fontSize: 18,
    marginTop: 2
  }
});
