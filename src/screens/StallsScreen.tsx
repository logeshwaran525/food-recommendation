import { FlatList, StyleSheet, Text, View } from "react-native";

import { AppButton } from "../components/AppButton";
import { StallCard } from "../components/StallCard";
import { theme } from "../styles/theme";
import { Stall } from "../types";

type StallsScreenProps = {
  stalls: Stall[];
  selectedStall: Stall | null;
  onBack: () => void;
  onSelect: (stall: Stall) => void;
  onRecommendFromStall: (stall: Stall) => void;
};

export function StallsScreen({
  stalls,
  selectedStall,
  onBack,
  onSelect,
  onRecommendFromStall
}: StallsScreenProps) {
  const rankedStalls = [...stalls].sort(
    (a, b) => b.rating - a.rating || a.distanceMeters - b.distanceMeters
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppButton label="Back" icon="chevron-back" variant="ghost" onPress={onBack} style={styles.backButton} />
        <Text style={styles.title}>Food Hotels & Stalls Nearby</Text>
        <Text style={styles.subtitle}>
          Select a mall food hotel or stall, then generate a plan only from that menu.
        </Text>
      </View>

      <FlatList
        data={rankedStalls}
        keyExtractor={(stall) => stall.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <StallCard
            stall={item}
            selected={selectedStall?.id === item.id}
            onPress={() => onSelect(item)}
            onRecommend={() => onRecommendFromStall(item)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  header: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm
  },
  backButton: {
    alignSelf: "flex-start",
    paddingHorizontal: 0,
    marginBottom: theme.spacing.sm
  },
  title: {
    color: theme.colors.text,
    fontSize: 31,
    fontWeight: "900"
  },
  subtitle: {
    color: theme.colors.subtleText,
    fontSize: 15,
    marginTop: theme.spacing.xs
  },
  list: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl
  }
});
