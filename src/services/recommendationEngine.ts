import {
  AppFilters,
  FoodItem,
  RecommendationItem,
  RecommendationPlan,
  Stall
} from "../types";

type RecommendationInput = {
  budget: number;
  members: number;
  foodItems: FoodItem[];
  stalls: Stall[];
  filters: AppFilters;
};

type Strategy = {
  name: string;
  reasoning: string;
  sort: (a: FoodItem, b: FoodItem, stallsById: Map<string, Stall>) => number;
};

const strategies: Strategy[] = [
  {
    name: "Budget Friendly",
    reasoning:
      "Optimized for filling portions, shared items, and the lowest total while keeping room under budget.",
    sort: (a, b, stallsById) =>
      a.price / a.serves -
      b.price / b.serves ||
      (stallsById.get(b.stallId)?.rating ?? 0) -
        (stallsById.get(a.stallId)?.rating ?? 0)
  },
  {
    name: "Variety Feast",
    reasoning:
      "Balances mains, snacks, and drinks across highly rated stalls so the group gets more choice.",
    sort: (a, b, stallsById) =>
      (stallsById.get(b.stallId)?.rating ?? 0) -
        (stallsById.get(a.stallId)?.rating ?? 0) ||
      b.serves - a.serves ||
      a.price - b.price
  },
  {
    name: "Family Smart Combo",
    reasoning:
      "Prioritizes family packs and shareable plates first, then fills gaps with individual add-ons.",
    sort: (a, b) =>
      Number(b.familyPack) - Number(a.familyPack) ||
      b.serves - a.serves ||
      a.price - b.price
  }
];

export function buildRecommendationPlans(input: RecommendationInput) {
  const stallsById = new Map(input.stalls.map((stall) => [stall.id, stall]));
  const filteredItems = applyFilters(input.foodItems, input.filters);

  if (input.budget <= 0 || filteredItems.length === 0) {
    return [];
  }

  return strategies
    .map((strategy) =>
      buildPlanForStrategy({
        ...input,
        foodItems: filteredItems,
        stallsById,
        strategy
      })
    )
    .filter((plan): plan is RecommendationPlan => Boolean(plan))
    .sort((a, b) => b.qualityScore - a.qualityScore)
    .slice(0, 3);
}

function applyFilters(items: FoodItem[], filters: AppFilters) {
  return items.filter((item) => {
    if (!item.available) {
      return false;
    }

    if (filters.vegOnly && item.preference !== "veg") {
      return false;
    }

    if (!filters.nonVegAllowed && item.preference === "non-veg") {
      return false;
    }

    if (filters.kidsFriendly && !item.kidsFriendly) {
      return false;
    }

    if (filters.healthy && !item.healthy) {
      return false;
    }

    if (!filters.familyPack && item.familyPack) {
      return false;
    }

    return true;
  });
}

function buildPlanForStrategy({
  budget,
  members,
  foodItems,
  stallsById,
  strategy
}: RecommendationInput & {
  stallsById: Map<string, Stall>;
  strategy: Strategy;
}) {
  const sortedItems = [...foodItems].sort((a, b) => strategy.sort(a, b, stallsById));
  const chosen: RecommendationItem[] = [];
  const usedCategories = new Set<string>();
  let remaining = budget;
  let portions = 0;

  for (const item of sortedItems) {
    if (remaining < item.price) {
      continue;
    }

    const alreadyChosen = chosen.find((choice) => choice.food === item.name);
    const desiredQuantity = getDesiredQuantity(item, members, portions);
    const quantity = Math.max(1, Math.min(desiredQuantity, Math.floor(remaining / item.price)));

    if (quantity < 1 || alreadyChosen) {
      continue;
    }

    const stall = stallsById.get(item.stallId);
    const linePrice = quantity * item.price;

    chosen.push({
      stall: stall?.name ?? "Unknown Stall",
      food: item.name,
      quantity,
      price: linePrice,
      unitPrice: item.price,
      category: item.category
    });
    remaining -= linePrice;
    portions += quantity * item.serves;
    usedCategories.add(item.category);

    if (portions >= members && chosen.length >= Math.min(3, foodItems.length)) {
      break;
    }
  }

  if (chosen.length === 0) {
    return null;
  }

  const totalCost = budget - remaining;
  const ratingScore = chosen.reduce((score, item) => {
    const source = foodItems.find((candidate) => candidate.name === item.food);
    return score + (source ? stallsById.get(source.stallId)?.rating ?? 0 : 0);
  }, 0);
  const qualityScore =
    portions * 10 +
    usedCategories.size * 8 +
    ratingScore * 3 +
    Math.min(remaining / Math.max(budget, 1), 0.25) * 20;

  return {
    planName: strategy.name,
    items: chosen,
    totalCost,
    remainingBudget: remaining,
    reasoning: strategy.reasoning,
    qualityScore: Number(qualityScore.toFixed(2))
  };
}

function getDesiredQuantity(item: FoodItem, members: number, portionsAlreadyCovered: number) {
  const remainingPeople = Math.max(members - portionsAlreadyCovered, 1);

  if (item.familyPack || item.serves >= members) {
    return 1;
  }

  if (item.category === "Drinks" || item.category === "Dessert") {
    return Math.min(members, 4);
  }

  return Math.ceil(remainingPeople / item.serves);
}
