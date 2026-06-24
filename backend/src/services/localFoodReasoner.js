const { scorePlan, toRecommendationLine } = require("./fallbackRecommendationService");

const MEAL_ROLES = Object.freeze({
  main: new Set(["Biryani", "Burger", "Chinese", "Combo", "Pizza", "South Indian", "Thali", "Wrap"]),
  side: new Set(["Healthy", "Snacks"]),
  drink: new Set(["Drinks"]),
  dessert: new Set(["Dessert"])
});

const INTENTS = [
  {
    id: "value",
    name: "Smart Value Plan",
    description: "Prioritizes filling portions and low cost per person, then uses remaining budget for useful add-ons.",
    weights: {
      budgetFit: 24,
      portionFit: 26,
      categoryVariety: 12,
      cuisineVariety: 8,
      venueVariety: 8,
      rating: 8,
      mealBalance: 10,
      health: 4
    },
    order: (a, b, ctx) => costPerServing(a) - costPerServing(b) || compareRating(a, b, ctx)
  },
  {
    id: "variety",
    name: "Mall Variety Mix",
    description: "Looks for different cuisines, categories, and venues while keeping the plan practical for the group.",
    weights: {
      budgetFit: 18,
      portionFit: 18,
      categoryVariety: 22,
      cuisineVariety: 18,
      venueVariety: 14,
      rating: 6,
      mealBalance: 10,
      health: 4
    },
    order: (a, b, ctx) =>
      compareRating(a, b, ctx) ||
      a.category.localeCompare(b.category) ||
      costPerServing(a) - costPerServing(b)
  },
  {
    id: "family",
    name: "Group Sharing Plan",
    description: "Favors family packs and shareable dishes, then fills missing portions with individual items.",
    weights: {
      budgetFit: 20,
      portionFit: 24,
      categoryVariety: 10,
      cuisineVariety: 8,
      venueVariety: 8,
      rating: 6,
      mealBalance: 12,
      health: 4,
      familyPack: 10
    },
    order: (a, b, ctx) =>
      Number(b.familyPack) - Number(a.familyPack) ||
      b.serves - a.serves ||
      costPerServing(a) - costPerServing(b) ||
      compareRating(a, b, ctx)
  },
  {
    id: "balanced",
    name: "Balanced Meal Plan",
    description: "Builds a full meal shape with mains first, then sides, drinks, or dessert when the budget allows.",
    weights: {
      budgetFit: 18,
      portionFit: 22,
      categoryVariety: 14,
      cuisineVariety: 10,
      venueVariety: 8,
      rating: 8,
      mealBalance: 18,
      health: 6
    },
    order: (a, b, ctx) =>
      rolePriority(a) - rolePriority(b) ||
      compareRating(a, b, ctx) ||
      costPerServing(a) - costPerServing(b)
  },
  {
    id: "healthy",
    name: "Lighter Choice Plan",
    description: "Gives healthy options extra preference while still covering enough food for the group.",
    weights: {
      budgetFit: 16,
      portionFit: 22,
      categoryVariety: 12,
      cuisineVariety: 10,
      venueVariety: 8,
      rating: 8,
      mealBalance: 12,
      health: 18
    },
    order: (a, b, ctx) =>
      Number(b.healthy) - Number(a.healthy) ||
      rolePriority(a) - rolePriority(b) ||
      costPerServing(a) - costPerServing(b) ||
      compareRating(a, b, ctx)
  }
];

class LocalFoodReasoner {
  generateRecommendations(context) {
    const candidatePlans = [];

    for (const intent of getApplicableIntents(context)) {
      candidatePlans.push(...buildCandidatesForIntent(context, intent));
    }

    return dedupePlans(candidatePlans)
      .sort((a, b) => b.qualityScore - a.qualityScore || b.totalCost - a.totalCost)
      .slice(0, context.maxPlans);
  }
}

function getApplicableIntents(context) {
  if (context.filters.healthy) {
    return INTENTS.filter((intent) => ["healthy", "balanced", "value"].includes(intent.id));
  }

  if (context.mode === "venue") {
    return INTENTS.filter((intent) => intent.id !== "variety" || context.items.length >= 4);
  }

  return INTENTS;
}

function buildCandidatesForIntent(context, intent) {
  const venuesById = new Map(context.venues.map((venue) => [venue.id, venue]));
  const orderedItems = [...context.items].sort((a, b) => intent.order(a, b, { ...context, venuesById }));
  const candidates = [];

  candidates.push(buildGreedyCandidate(context, intent, orderedItems, venuesById));
  candidates.push(buildMealShapeCandidate(context, intent, orderedItems, venuesById));
  candidates.push(buildBestSingleVenueCandidate(context, intent, orderedItems, venuesById));

  if (context.mode === "global") {
    candidates.push(buildCrossVenueCandidate(context, intent, orderedItems, venuesById));
  }

  return candidates.filter(Boolean);
}

function buildGreedyCandidate(context, intent, orderedItems, venuesById) {
  return makePlan(context, intent, chooseGreedyItems(context, orderedItems), venuesById);
}

function chooseGreedyItems(context, orderedItems) {
  const state = createEmptyState(context);

  for (const item of orderedItems) {
    if (state.remaining < item.price) {
      continue;
    }

    const quantity = desiredQuantityForItem(item, context.members, state.portions);
    addAffordableItem(state, item, quantity);

    if (state.portions >= context.members && state.lines.length >= Math.min(3, orderedItems.length)) {
      break;
    }
  }

  fillUsefulAddOns(state, orderedItems);
  return state.lines;
}

function buildMealShapeCandidate(context, intent, orderedItems, venuesById) {
  const state = createEmptyState(context);
  const roleOrder = ["main", "side", "drink", "dessert"];

  for (const role of roleOrder) {
    const item = orderedItems.find((candidate) => roleForItem(candidate) === role && canAdd(state, candidate));

    if (!item) {
      continue;
    }

    const targetQuantity = role === "main"
      ? desiredQuantityForItem(item, context.members, state.portions)
      : Math.min(context.members, Math.max(1, Math.ceil(context.members / 2)));
    addAffordableItem(state, item, targetQuantity);
  }

  for (const item of orderedItems) {
    if (state.portions >= context.members && hasMealBalance(state)) {
      break;
    }

    addAffordableItem(state, item, desiredQuantityForItem(item, context.members, state.portions));
  }

  fillUsefulAddOns(state, orderedItems);
  return makePlan(context, intent, state.lines, venuesById);
}

function buildBestSingleVenueCandidate(context, intent, orderedItems, venuesById) {
  const groups = groupBy(orderedItems, (item) => item.venueId);
  let bestPlan = null;

  for (const items of groups.values()) {
    const state = createEmptyState(context);

    for (const item of items) {
      addAffordableItem(state, item, desiredQuantityForItem(item, context.members, state.portions));

      if (state.portions >= context.members && state.lines.length >= Math.min(3, items.length)) {
        break;
      }
    }

    fillUsefulAddOns(state, items);
    const plan = makePlan(context, intent, state.lines, venuesById, "single-venue");
    if (!plan) {
      continue;
    }

    if (!bestPlan || plan.qualityScore > bestPlan.qualityScore) {
      bestPlan = plan;
    }
  }

  return bestPlan;
}

function buildCrossVenueCandidate(context, intent, orderedItems, venuesById) {
  const state = createEmptyState(context);
  const seenVenues = new Set();
  const itemsByRole = groupBy(orderedItems, roleForItem);

  for (const role of ["main", "side", "drink", "dessert"]) {
    const candidates = itemsByRole.get(role) || [];
    const item = candidates.find((candidate) => !seenVenues.has(candidate.venueId) && canAdd(state, candidate)) ||
      candidates.find((candidate) => canAdd(state, candidate));

    if (!item) {
      continue;
    }

    addAffordableItem(state, item, desiredQuantityForItem(item, context.members, state.portions));
    seenVenues.add(item.venueId);
  }

  for (const item of orderedItems) {
    if (state.portions >= context.members && seenVenues.size >= Math.min(3, context.venues.length)) {
      break;
    }

    if (seenVenues.has(item.venueId) && seenVenues.size < Math.min(3, context.venues.length)) {
      continue;
    }

    if (addAffordableItem(state, item, desiredQuantityForItem(item, context.members, state.portions))) {
      seenVenues.add(item.venueId);
    }
  }

  fillUsefulAddOns(state, orderedItems);
  return makePlan(context, intent, state.lines, venuesById, "cross-venue");
}

function createEmptyState(context) {
  return {
    budget: context.budget,
    remaining: context.budget,
    members: context.members,
    lines: [],
    quantitiesByItemId: new Map(),
    portions: 0,
    categories: new Set(),
    cuisines: new Set(),
    venues: new Set(),
    roles: new Set(),
    healthyCount: 0,
    familyPackCount: 0,
    ratingTotal: 0
  };
}

function addAffordableItem(state, item, requestedQuantity) {
  if (!canAdd(state, item)) {
    return false;
  }

  const currentQuantity = state.quantitiesByItemId.get(item.id) || 0;
  const maxQuantity = Math.floor(state.remaining / item.price);
  const quantity = Math.max(0, Math.min(requestedQuantity, maxQuantity));

  if (quantity < 1) {
    return false;
  }

  state.quantitiesByItemId.set(item.id, currentQuantity + quantity);
  state.remaining -= item.price * quantity;
  state.portions += item.serves * quantity;
  state.categories.add(item.category);
  state.cuisines.add(item.cuisineType);
  state.venues.add(item.venueId);
  state.roles.add(roleForItem(item));
  state.healthyCount += item.healthy ? quantity : 0;
  state.familyPackCount += item.familyPack ? quantity : 0;

  const existingLine = state.lines.find((line) => line.item.id === item.id);
  if (existingLine) {
    existingLine.quantity += quantity;
  } else {
    state.lines.push({ item, quantity });
  }

  return true;
}

function canAdd(state, item) {
  return item.available && item.price <= state.remaining;
}

function fillUsefulAddOns(state, orderedItems) {
  const addOnItems = orderedItems
    .filter((item) => ["Drinks", "Dessert", "Snacks", "Healthy"].includes(item.category))
    .sort((a, b) => a.price - b.price);

  for (const item of addOnItems) {
    if (state.remaining < item.price || state.lines.length >= 8) {
      continue;
    }

    if (state.quantitiesByItemId.has(item.id) && item.category !== "Drinks") {
      continue;
    }

    const quantity = item.category === "Drinks"
      ? Math.min(Math.floor(state.remaining / item.price), Math.max(1, Math.ceil(state.members / 2)))
      : 1;
    addAffordableItem(state, item, quantity);
  }
}

function makePlan(context, intent, chosenLines, venuesById, shape = "mixed") {
  if (!chosenLines.length) {
    return null;
  }

  const normalizedLines = chosenLines.filter((line) => line.quantity > 0);
  if (!normalizedLines.length) {
    return null;
  }

  const recommendationItems = normalizedLines.map(({ item, quantity }) =>
    toRecommendationLine(item, venuesById.get(item.venueId), quantity)
  );
  const totalCost = recommendationItems.reduce((total, item) => total + item.price, 0);

  if (totalCost > context.budget) {
    return null;
  }

  const metrics = calculateMetrics(context, normalizedLines, totalCost, venuesById);
  const qualityScore = calculateLocalScore(intent, metrics, context);

  return {
    planName: buildPlanName(context, intent, shape),
    items: recommendationItems,
    totalCost,
    remainingBudget: context.budget - totalCost,
    reasoning: buildReasoning(context, intent, metrics),
    qualityScore
  };
}

function calculateMetrics(context, chosenLines, totalCost, venuesById) {
  const usedCategories = new Set();
  const usedCuisines = new Set();
  const usedVenues = new Set();
  const usedRoles = new Set();
  let portions = 0;
  let healthyItems = 0;
  let familyPacks = 0;
  let ratingTotal = 0;
  let lineCount = 0;

  for (const { item, quantity } of chosenLines) {
    usedCategories.add(item.category);
    usedCuisines.add(item.cuisineType);
    usedVenues.add(item.venueId);
    usedRoles.add(roleForItem(item));
    portions += item.serves * quantity;
    healthyItems += item.healthy ? quantity : 0;
    familyPacks += item.familyPack ? quantity : 0;
    ratingTotal += (venuesById.get(item.venueId)?.rating || 3.5) * quantity;
    lineCount += quantity;
  }

  return {
    totalCost,
    portions,
    usedCategories,
    usedCuisines,
    usedVenues,
    usedRoles,
    healthyItems,
    familyPacks,
    averageRating: ratingTotal / Math.max(lineCount, 1),
    mealBalance: mealBalanceScore(usedRoles),
    baseQuality: scorePlan({
      budget: context.budget,
      totalCost,
      portions,
      usedCategories,
      usedVenues
    })
  };
}

function calculateLocalScore(intent, metrics, context) {
  const weights = intent.weights;
  const spendTarget = context.budget * 0.88;
  const budgetFit = 1 - Math.min(Math.abs(metrics.totalCost - spendTarget) / Math.max(context.budget, 1), 1);
  const portionFit = Math.min(metrics.portions / Math.max(context.members, 1), 1);
  const categoryVariety = Math.min(metrics.usedCategories.size / 4, 1);
  const cuisineVariety = Math.min(metrics.usedCuisines.size / 4, 1);
  const venueVariety = Math.min(metrics.usedVenues.size / 3, 1);
  const rating = Math.min(Math.max((metrics.averageRating - 3.5) / 1.5, 0), 1);
  const mealBalance = metrics.mealBalance;
  const health = Math.min(metrics.healthyItems / 3, 1);
  const familyPack = Math.min(metrics.familyPacks / 2, 1);

  const weighted =
    budgetFit * weights.budgetFit +
    portionFit * weights.portionFit +
    categoryVariety * weights.categoryVariety +
    cuisineVariety * weights.cuisineVariety +
    venueVariety * weights.venueVariety +
    rating * weights.rating +
    mealBalance * weights.mealBalance +
    health * weights.health +
    familyPack * (weights.familyPack || 0);

  const maxWeight = Object.values(weights).reduce((sum, value) => sum + value, 0);
  return Number(Math.max(1, Math.min(100, (weighted / maxWeight) * 100)).toFixed(2));
}

function buildPlanName(context, intent, shape) {
  if (context.mode === "venue") {
    return `${intent.name} at ${context.selectedVenue.name}`;
  }

  if (shape === "cross-venue") {
    return `${intent.name}: Multi-Stall`;
  }

  if (shape === "single-venue") {
    return `${intent.name}: One-Stop`;
  }

  return intent.name;
}

function buildReasoning(context, intent, metrics) {
  const parts = [
    intent.description,
    `Covers about ${metrics.portions} portion${metrics.portions === 1 ? "" : "s"} for ${context.members} member${context.members === 1 ? "" : "s"}.`
  ];

  if (metrics.usedCategories.size > 1) {
    parts.push(`Uses ${metrics.usedCategories.size} food categories for variety.`);
  }

  if (context.mode === "global" && metrics.usedVenues.size > 1) {
    parts.push(`Combines ${metrics.usedVenues.size} stalls to avoid a one-note plan.`);
  }

  if (metrics.healthyItems > 0) {
    parts.push("Includes lighter or healthier choices.");
  }

  if (metrics.familyPacks > 0) {
    parts.push("Uses shareable packs where they improve value.");
  }

  return parts.join(" ");
}

function desiredQuantityForItem(item, members, portionsAlreadyCovered) {
  const remainingPeople = Math.max(members - portionsAlreadyCovered, 1);

  if (item.familyPack || item.serves >= members) {
    return 1;
  }

  if (roleForItem(item) === "drink" || roleForItem(item) === "dessert") {
    return Math.min(members, 4);
  }

  return Math.ceil(remainingPeople / item.serves);
}

function hasMealBalance(state) {
  return state.roles.has("main") && (state.roles.has("side") || state.roles.has("drink") || state.roles.has("dessert"));
}

function mealBalanceScore(roles) {
  let score = 0;

  if (roles.has("main")) {
    score += 0.5;
  }

  if (roles.has("side")) {
    score += 0.2;
  }

  if (roles.has("drink")) {
    score += 0.15;
  }

  if (roles.has("dessert")) {
    score += 0.15;
  }

  return Math.min(score, 1);
}

function roleForItem(item) {
  for (const [role, categories] of Object.entries(MEAL_ROLES)) {
    if (categories.has(item.category)) {
      return role;
    }
  }

  return "side";
}

function rolePriority(item) {
  const role = roleForItem(item);
  return {
    main: 0,
    side: 1,
    drink: 2,
    dessert: 3
  }[role];
}

function costPerServing(item) {
  return item.price / Math.max(item.serves, 1);
}

function compareRating(a, b, context) {
  return (context.venuesById.get(b.venueId)?.rating || 0) - (context.venuesById.get(a.venueId)?.rating || 0);
}

function groupBy(items, getKey) {
  const groups = new Map();

  for (const item of items) {
    const key = getKey(item);
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(item);
  }

  return groups;
}

function dedupePlans(plans) {
  const seen = new Set();
  const unique = [];

  for (const plan of plans) {
    const signature = plan.items
      .map((item) => `${item.itemId}:${item.quantity}`)
      .sort()
      .join("|");

    if (seen.has(signature)) {
      continue;
    }

    seen.add(signature);
    unique.push(plan);
  }

  return unique;
}

module.exports = {
  LocalFoodReasoner
};
