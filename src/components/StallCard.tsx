import { Ionicons } from "@expo/vector-icons";
import { ImageBackground, Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "../styles/theme";
import { Stall } from "../types";
import { formatDistance } from "../utils/currency";

type StallCardProps = {
  stall: Stall;
  selected?: boolean;
  onPress: () => void;
  onRecommend: () => void;
};

export function StallCard({ stall, selected = false, onPress, onRecommend }: StallCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.card, selected && styles.selected]}
    >
      <ImageBackground source={{ uri: `${stall.imageUrl}?auto=format&fit=crop&w=800&q=80` }} style={styles.image}>
        <View style={[styles.logo, { backgroundColor: stall.accent }]}>
          <Text style={styles.logoText}>{stall.name.slice(0, 2).toUpperCase()}</Text>
        </View>
      </ImageBackground>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <View style={styles.flex}>
            <Text style={styles.name}>{stall.name}</Text>
            <Text style={styles.category}>{stall.category}</Text>
          </View>
          <View style={styles.rating}>
            <Ionicons name="star" size={14} color={theme.colors.amber} />
            <Text style={styles.ratingText}>{stall.rating.toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={15} color={theme.colors.subtleText} />
          <Text style={styles.meta}>{formatDistance(stall.distanceMeters)}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.meta}>{stall.location}</Text>
        </View>

        <Pressable accessibilityRole="button" onPress={onRecommend} style={styles.recommend}>
          <Ionicons name="sparkles-outline" size={16} color={theme.colors.primary} />
          <Text style={styles.recommendText}>Recommend here</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.radius.md,
    overflow: "hidden",
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md
  },
  selected: {
    borderColor: theme.colors.primary,
    borderWidth: 2
  },
  image: {
    height: 118,
    justifyContent: "flex-end",
    padding: theme.spacing.md,
    backgroundColor: theme.colors.mutedSurface
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.sm,
    alignItems: "center",
    justifyContent: "center"
  },
  logoText: {
    color: theme.colors.surface,
    fontWeight: "900",
    fontSize: 16
  },
  content: {
    padding: theme.spacing.md,
    gap: theme.spacing.sm
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing.md
  },
  flex: {
    flex: 1
  },
  name: {
    color: theme.colors.text,
    fontWeight: "900",
    fontSize: 20
  },
  category: {
    color: theme.colors.subtleText,
    marginTop: 2
  },
  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: theme.colors.mutedSurface,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.sm,
    height: 30
  },
  ratingText: {
    color: theme.colors.text,
    fontWeight: "800"
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: theme.spacing.xs
  },
  meta: {
    color: theme.colors.subtleText,
    fontWeight: "600"
  },
  dot: {
    color: theme.colors.subtleText
  },
  recommend: {
    alignSelf: "flex-start",
    minHeight: 38,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs
  },
  recommendText: {
    color: theme.colors.primary,
    fontWeight: "800"
  }
});
