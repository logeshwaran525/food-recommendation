import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native";

import { allFoodItems, stalls } from "./src/data/stalls";
import { buildRecommendationPlans } from "./src/services/recommendationEngine";
import { fetchRecommendationPlans } from "./src/services/recommendationApi";
import { HomeScreen } from "./src/screens/HomeScreen";
import { RecommendationScreen } from "./src/screens/RecommendationScreen";
import { StallsScreen } from "./src/screens/StallsScreen";
import { AppFilters, RecommendationPlan, ScreenName, Stall } from "./src/types";
import { theme } from "./src/styles/theme";

export default function App() {
  const [screen, setScreen] = useState<ScreenName>("home");
  const [budget, setBudget] = useState("1000");
  const [members, setMembers] = useState("4");
  const [selectedStall, setSelectedStall] = useState<Stall | null>(null);
  const [filters, setFilters] = useState<AppFilters>({
    vegOnly: false,
    nonVegAllowed: true,
    kidsFriendly: false,
    healthy: false,
    familyPack: true
  });
  const [plans, setPlans] = useState<RecommendationPlan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);

  const parsedBudget = Number.parseInt(budget, 10) || 0;
  const parsedMembers = Math.max(Number.parseInt(members, 10) || 1, 1);

  const availableItems = useMemo(() => {
    if (!selectedStall) {
      return allFoodItems;
    }

    return allFoodItems.filter((item) => item.stallId === selectedStall.id);
  }, [selectedStall]);

  const generatePlans = async (stall?: Stall | null) => {
    const activeStall = typeof stall === "undefined" ? selectedStall : stall;
    const sourceItems = activeStall
      ? allFoodItems.filter((item) => item.stallId === activeStall.id)
      : allFoodItems;

    setSelectedStall(activeStall ?? null);
    setPlans([]);
    setIsLoadingPlans(true);
    setScreen("recommendations");

    try {
      const backendPlans = await fetchRecommendationPlans({
        budget: parsedBudget,
        members: parsedMembers,
        venueId: activeStall?.id,
        filters
      });
      setPlans(backendPlans);
    } catch (error) {
      console.warn("Backend recommendation failed, using local fallback.", error);
      setPlans(
        buildRecommendationPlans({
          budget: parsedBudget,
          members: parsedMembers,
          foodItems: sourceItems,
          stalls,
          filters
        })
      );
    } finally {
      setIsLoadingPlans(false);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        {screen === "home" && (
          <HomeScreen
            budget={budget}
            members={members}
            filters={filters}
            availableItems={availableItems.length}
            selectedStall={selectedStall}
            onBudgetChange={setBudget}
            onMembersChange={setMembers}
            onFiltersChange={setFilters}
            onRecommend={() => generatePlans()}
            onOpenStalls={() => setScreen("stalls")}
            onClearStall={() => setSelectedStall(null)}
          />
        )}

        {screen === "stalls" && (
          <StallsScreen
            stalls={stalls}
            selectedStall={selectedStall}
            onBack={() => setScreen("home")}
            onSelect={(stall) => {
              setSelectedStall(stall);
              setScreen("home");
            }}
            onRecommendFromStall={(stall) => generatePlans(stall)}
          />
        )}

        {screen === "recommendations" && (
          <RecommendationScreen
            budget={parsedBudget}
            members={parsedMembers}
            selectedStall={selectedStall}
            plans={plans}
            isLoading={isLoadingPlans}
            onBack={() => setScreen(selectedStall ? "stalls" : "home")}
            onStartOver={() => {
              setSelectedStall(null);
              setIsLoadingPlans(false);
              setScreen("home");
            }}
          />
        )}

        <StatusBar style="dark" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background
  }
});
