import { Ionicons } from "@expo/vector-icons";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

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
  const applyFourHundredOffer = () => {
    onBudgetChange("400");
    onMembersChange("4");
    onFiltersChange({ ...filters, familyPack: true });
  };

  const applyFamilyOffer = () => {
    onBudgetChange("900");
    onMembersChange("3");
    onFiltersChange({ ...filters, kidsFriendly: true, familyPack: true });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <View style={styles.phoneCanvas}>
          <Text style={styles.pageLabel}>main page</Text>

          <View style={styles.hero}>
            <Text style={styles.welcome}>Welcome{"\n"}foodie,</Text>

            <Pressable accessibilityRole="button" onPress={onOpenStalls} style={({ pressed }) => [styles.searchBar, pressed && styles.pressed]}>
              <Text style={styles.searchText}>{selectedStall ? selectedStall.name : "Search restaurant.."}</Text>
              <View style={styles.searchIcons}>
                <View style={styles.menuLens}>
                  <Ionicons name="reorder-three-outline" size={20} color={stylesToken.red} />
                </View>
                <Ionicons name="search-outline" size={23} color="#1f1f1f" style={styles.searchIcon} />
              </View>
            </Pressable>

            {selectedStall && (
              <View style={styles.selectedPill}>
                <Ionicons name="storefront-outline" size={15} color="#ffffff" />
                <Text style={styles.selectedText}>Planning from {selectedStall.name}</Text>
                <Pressable accessibilityRole="button" onPress={onClearStall} hitSlop={8}>
                  <Text style={styles.clearText}>Use all</Text>
                </Pressable>
              </View>
            )}

            <View style={styles.actionGrid}>
              <Pressable accessibilityRole="button" onPress={onRecommend} style={({ pressed }) => [styles.actionTile, pressed && styles.pressed]}>
                <BudgetMark />
                <Text style={styles.actionText}>BUDGET</Text>
              </Pressable>

              <Pressable accessibilityRole="button" onPress={onOpenStalls} style={({ pressed }) => [styles.actionTile, pressed && styles.pressed]}>
                <NearbyMark />
                <Text style={styles.actionText}>NEARBY</Text>
              </Pressable>
            </View>

            <View style={styles.quickInputs}>
              <View style={styles.quickField}>
                <Text style={styles.quickLabel}>Budget</Text>
                <View style={styles.inlineInput}>
                  <Text style={styles.rs}>Rs.</Text>
                  <TextInput
                    value={budget}
                    onChangeText={onBudgetChange}
                    keyboardType="number-pad"
                    placeholder="1000"
                    placeholderTextColor="#9b6d6d"
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.quickField}>
                <Text style={styles.quickLabel}>Members</Text>
                <View style={styles.inlineInput}>
                  <Ionicons name="people-outline" size={17} color="#9b6d6d" />
                  <TextInput
                    value={members}
                    onChangeText={onMembersChange}
                    keyboardType="number-pad"
                    placeholder="4"
                    placeholderTextColor="#9b6d6d"
                    style={styles.input}
                  />
                </View>
              </View>
            </View>
          </View>

          <View style={styles.specialPanel}>
            <Text style={styles.specialTitle}>Today special</Text>

            <Pressable accessibilityRole="button" onPress={applyFourHundredOffer} style={({ pressed }) => [styles.offerCard, pressed && styles.pressed]}>
              <View style={styles.offerCopy}>
                <Text style={styles.offerTitle}>4 t00 4</Text>
                <Text style={styles.offerText}>Enjoy 4 members with 400 plan{"\n"}code - 4004. Taste the goodness</Text>
              </View>
              <View style={styles.offerArt}>
                <View style={styles.foodBox}>
                  <Ionicons name="fast-food-outline" size={42} color="#202020" />
                </View>
                <View style={styles.percentBox}>
                  <Ionicons name="pricetag-outline" size={35} color="#202020" />
                </View>
              </View>
            </Pressable>

            <Pressable accessibilityRole="button" onPress={applyFamilyOffer} style={({ pressed }) => [styles.offerCard, styles.familyCard, pressed && styles.pressed]}>
              <View style={styles.offerCopy}>
                <Text style={styles.offerTitle}>family-3</Text>
                <Text style={styles.offerText}>Enjoy family plan{"\n"}code - family-3. Taste the goodness</Text>
              </View>
              <FamilyArt />
            </Pressable>

            <View style={styles.footerHint}>
              <Ionicons name="restaurant-outline" size={15} color={stylesToken.red} />
              <Text style={styles.footerText}>{availableItems} foods ready for your plan</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function BudgetMark() {
  return (
    <View style={styles.markBox}>
      <View style={styles.cutleryLine}>
        <Ionicons name="restaurant-outline" size={48} color={stylesToken.red} />
      </View>
      <View style={styles.coin}>
        <Ionicons name="logo-usd" size={30} color="#222222" />
      </View>
      <View style={styles.tableLine} />
      <View style={styles.tableLegs}>
        <View style={styles.tableLeg} />
        <View style={styles.tableLeg} />
      </View>
    </View>
  );
}

function NearbyMark() {
  return (
    <View style={styles.pinWrap}>
      <View style={styles.pinCircle}>
        <Ionicons name="restaurant-outline" size={37} color={stylesToken.red} />
      </View>
      <View style={styles.pinTip} />
    </View>
  );
}

function FamilyArt() {
  return (
    <View style={styles.familyArt}>
      <View style={styles.clock}>
        <Ionicons name="time-outline" size={15} color="#f2b21b" />
      </View>
      <View style={styles.peopleRow}>
        <View style={[styles.person, styles.personBlue]}>
          <View style={styles.head} />
          <View style={styles.body} />
        </View>
        <View style={[styles.person, styles.personOrange]}>
          <View style={styles.head} />
          <View style={styles.body} />
        </View>
        <View style={[styles.person, styles.personYellow]}>
          <View style={styles.head} />
          <View style={styles.body} />
        </View>
      </View>
      <View style={styles.familyTable} />
      <View style={styles.familyPlate} />
    </View>
  );
}

const stylesToken = {
  pink: "#fb969b",
  red: "#ef4b52",
  cream: "#fff7f6",
  yellow: "#ffd95e"
};

const styles = StyleSheet.create({
  flex: {
    flex: 1
  },
  page: {
    flexGrow: 1,
    alignItems: "center",
    backgroundColor: "#ffffff",
    paddingBottom: theme.spacing.xl
  },
  phoneCanvas: {
    width: "100%",
    maxWidth: 390,
    backgroundColor: "#ffffff"
  },
  pageLabel: {
    color: "#d8d8d8",
    fontWeight: "800",
    fontSize: 14,
    marginLeft: 39,
    marginTop: 0,
    marginBottom: 9
  },
  hero: {
    marginHorizontal: 38,
    minHeight: 362,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    backgroundColor: stylesToken.pink,
    paddingHorizontal: 9,
    paddingTop: 25,
    paddingBottom: 17
  },
  welcome: {
    color: "#000000",
    fontSize: 26,
    lineHeight: 30,
    fontWeight: "900",
    marginLeft: 7,
    marginBottom: 30
  },
  searchBar: {
    minHeight: 49,
    borderRadius: 18,
    backgroundColor: "#ffffff",
    paddingLeft: 30,
    paddingRight: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3
  },
  searchText: {
    color: "#222222",
    fontSize: 16,
    flex: 1
  },
  searchIcons: {
    width: 53,
    height: 36,
    alignItems: "center",
    justifyContent: "center"
  },
  menuLens: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#202020",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff"
  },
  searchIcon: {
    position: "absolute",
    right: 0,
    bottom: 0,
    transform: [{ rotate: "35deg" }]
  },
  selectedPill: {
    marginTop: 11,
    minHeight: 34,
    borderRadius: 17,
    backgroundColor: "rgba(239,75,82,0.88)",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12
  },
  selectedText: {
    color: "#ffffff",
    fontWeight: "800",
    flex: 1,
    fontSize: 12
  },
  clearText: {
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 12
  },
  actionGrid: {
    marginTop: 37,
    flexDirection: "row",
    gap: 18
  },
  actionTile: {
    flex: 1,
    minHeight: 126,
    borderRadius: 20,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 8,
    shadowColor: "#000000",
    shadowOpacity: 0.23,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6
  },
  actionText: {
    color: "#222222",
    fontSize: 16,
    fontWeight: "500",
    marginTop: 4
  },
  markBox: {
    width: 83,
    height: 83,
    alignItems: "center",
    justifyContent: "center"
  },
  cutleryLine: {
    position: "absolute",
    top: 0,
    left: 14
  },
  coin: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 3,
    borderColor: "#222222",
    backgroundColor: stylesToken.yellow,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
    marginTop: 16
  },
  tableLine: {
    width: 78,
    height: 3,
    backgroundColor: "#555555",
    marginTop: 2
  },
  tableLegs: {
    width: 69,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  tableLeg: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: stylesToken.red
  },
  pinWrap: {
    width: 88,
    height: 86,
    alignItems: "center",
    justifyContent: "flex-start"
  },
  pinCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 6,
    borderColor: stylesToken.red,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
    zIndex: 2
  },
  pinTip: {
    width: 0,
    height: 0,
    borderLeftWidth: 19,
    borderRightWidth: 19,
    borderTopWidth: 29,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: stylesToken.red,
    marginTop: -8
  },
  quickInputs: {
    marginTop: 17,
    flexDirection: "row",
    gap: 10
  },
  quickField: {
    flex: 1
  },
  quickLabel: {
    color: "#7d3033",
    fontWeight: "900",
    fontSize: 12,
    marginBottom: 5
  },
  inlineInput: {
    height: 39,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11
  },
  rs: {
    color: "#9b6d6d",
    fontWeight: "900"
  },
  input: {
    flex: 1,
    color: "#1a1a1a",
    fontSize: 16,
    fontWeight: "900",
    minWidth: 34
  },
  specialPanel: {
    marginHorizontal: 38,
    marginTop: -11,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: "#ffffff",
    paddingTop: 18,
    paddingHorizontal: 19,
    paddingBottom: 21,
    gap: 16
  },
  specialTitle: {
    color: "#000000",
    fontSize: 27,
    lineHeight: 31,
    fontWeight: "900"
  },
  offerCard: {
    minHeight: 88,
    borderRadius: 18,
    backgroundColor: stylesToken.cream,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 14,
    paddingRight: 7,
    overflow: "hidden"
  },
  familyCard: {
    minHeight: 87
  },
  offerCopy: {
    flex: 1,
    minWidth: 0
  },
  offerTitle: {
    color: "#171717",
    fontSize: 22,
    lineHeight: 25,
    fontWeight: "900"
  },
  offerText: {
    color: "#000000",
    fontSize: 9,
    lineHeight: 13,
    fontWeight: "800",
    marginTop: 4
  },
  offerArt: {
    width: 108,
    height: 78,
    borderRadius: 13,
    borderWidth: 4,
    borderColor: "#000000",
    backgroundColor: "#fff56f",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8
  },
  foodBox: {
    width: 45,
    height: 58,
    borderRadius: 10,
    backgroundColor: "#ffbd5e",
    alignItems: "center",
    justifyContent: "center"
  },
  percentBox: {
    width: 42,
    height: 53,
    borderRadius: 8,
    backgroundColor: "#ffa5a9",
    alignItems: "center",
    justifyContent: "center"
  },
  familyArt: {
    width: 116,
    height: 83,
    alignItems: "center",
    justifyContent: "flex-end"
  },
  clock: {
    position: "absolute",
    right: 11,
    top: 4
  },
  peopleRow: {
    width: 93,
    height: 62,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    gap: 1
  },
  person: {
    width: 29,
    alignItems: "center"
  },
  personBlue: {
    transform: [{ translateY: 2 }]
  },
  personOrange: {
    transform: [{ translateY: -8 }]
  },
  personYellow: {
    transform: [{ translateY: 0 }]
  },
  head: {
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: "#7f302e",
    marginBottom: -1
  },
  body: {
    width: 25,
    height: 39,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    backgroundColor: "#236bff"
  },
  familyTable: {
    position: "absolute",
    bottom: 8,
    width: 93,
    height: 16,
    borderRadius: 9,
    backgroundColor: "#ffc41f"
  },
  familyPlate: {
    position: "absolute",
    bottom: 15,
    width: 33,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ef4b52"
  },
  footerHint: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 5
  },
  footerText: {
    color: "#7b7b7b",
    fontWeight: "800",
    fontSize: 12
  },
  pressed: {
    opacity: 0.74
  }
});
