const strategies = [
  {
    name: "Budget Friendly",
    reasoning:
      "Optimized for filling portions, shared items, and the lowest total while keeping room under budget.",
    sort: (a, b, venuesById) =>
      a.price / a.serves -
        b.price / b.serves ||
      (venuesById.get(b.venueId)?.rating ?? 0) -
        (venuesById.get(a.venueId)?.rating ?? 0)
  },
  {
    name: "Variety Feast",
    reasoning:
      "Balances mains, snacks, and drinks across highly rated stalls so the group gets more choice.",
    sort: (a, b, venuesById) =>
      (venuesById.get(b.venueId)?.rating ?? 0) -
        (venuesById.get(a.venueId)?.rating ?? 0) ||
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

function buildDeterministicPlans(context) {
  if (context.budget <= 0 || context.items.length === 0) {
    return [];
  }

  const venuesById = new Map(context.venues.map((venue) => [venue.id, venue]));

  return strategies
    .map((strategy) => buildPlanForStrategy(context, strategy, venuesById))
    .filter(Boolean)
    .sort((a, b) => b.qualityScore - a.qualityScore)
    .slice(0, context.maxPlans);
}

function buildPlanForStrategy(context, strategy, venuesById) {
  const sortedItems = [...context.items].sort((a, b) => strategy.sort(a, b, venuesById));
  const chosen = [];
  const usedCategories = new Set();
  const usedVenues = new Set();
  let remaining = context.budget;
  let portions = 0;

  for (const item of sortedItems) {
    if (remaining < item.price || chosen.some((choice) => choice.itemId === item.id)) {
      continue;
    }

    const desiredQuantity = getDesiredQuantity(item, context.members, portions);
    const quantity = Math.max(1, Math.min(desiredQuantity, Math.floor(remaining / item.price)));

    if (quantity < 1) {
      continue;
    }

    const venue = venuesById.get(item.venueId);
    const linePrice = quantity * item.price;
    chosen.push(toRecommendationLine(item, venue, quantity));
    remaining -= linePrice;
    portions += quantity * item.serves;
    usedCategories.add(item.category);
    usedVenues.add(item.venueId);

    if (portions >= context.members && chosen.length >= Math.min(3, sortedItems.length)) {
      break;
    }
  }

  if (chosen.length === 0) {
    return null;
  }

  const totalCost = context.budget - remaining;
  return {
    planName: context.mode === "venue" ? `${strategy.name} at ${context.selectedVenue.name}` : strategy.name,
    items: chosen,
    totalCost,
    remainingBudget: remaining,
    reasoning: strategy.reasoning,
    qualityScore: scorePlan({
      budget: context.budget,
      totalCost,
      portions,
      usedCategories,
      usedVenues
    })
  };
}

function getDesiredQuantity(item, members, portionsAlreadyCovered) {
  const remainingPeople = Math.max(members - portionsAlreadyCovered, 1);

  if (item.familyPack || item.serves >= members) {
    return 1;
  }

  if (item.category === "Drinks" || item.category === "Dessert") {
    return Math.min(members, 4);
  }

  return Math.ceil(remainingPeople / item.serves);
}

function toRecommendationLine(item, venue, quantity) {
  return {
    itemId: item.id,
    venueId: item.venueId,
    stall: venue?.name || "Unknown Venue",
    venueName: venue?.name || "Unknown Venue",
    food: item.name,
    quantity,
    price: item.price * quantity,
    unitPrice: item.price,
    category: item.category,
    serves: item.serves,
    preference: item.preference
  };
}

function scorePlan({ budget, totalCost, portions, usedCategories, usedVenues }) {
  const budgetFit = 1 - Math.min(Math.abs(budget - totalCost) / Math.max(budget, 1), 1);
  const score =
    portions * 10 +
    usedCategories.size * 8 +
    usedVenues.size * 6 +
    budgetFit * 20;

  return Number(Math.min(score, 100).toFixed(2));
}

module.exports = {
  buildDeterministicPlans,
  scorePlan,
  toRecommendationLine
};
