const { LlmUnavailableError } = require("../errors");
const {
  scorePlan,
  toRecommendationLine
} = require("./fallbackRecommendationService");

class RecommendationService {
  constructor({ retrievalService, llmClient, localReasoner, engineMode = "local" }) {
    this.retrievalService = retrievalService;
    this.llmClient = llmClient;
    this.localReasoner = localReasoner;
    this.engineMode = engineMode;
  }

  async recommend(request) {
    const context = this.retrievalService.buildRecommendationContext(request);
    const warnings = [...context.warnings];
    let plans = [];
    let source = "local-food-reasoner";
    const canPlan = context.items.length > 0 && context.cheapestItem && context.budget >= context.cheapestItem.price;

    if (canPlan && shouldUseOpenAi(this.engineMode)) {
      try {
        const rawLlmResponse = await this.llmClient.generateRecommendations(context);
        plans = reconcileLlmPlans(rawLlmResponse.plans || [], context);
        warnings.push(...normalizeWarnings(rawLlmResponse.warnings));

        if (plans.length > 0) {
          source = "llm";
        } else {
          warnings.push("LLM response did not contain a valid in-budget plan, so the local food reasoner was used.");
        }
      } catch (error) {
        if (error instanceof LlmUnavailableError || error.name === "LlmUnavailableError") {
          warnings.push("LLM recommendation service unavailable; the local food reasoner was used.");
        } else {
          throw error;
        }
      }
    }

    if (canPlan && (plans.length === 0 || shouldUseLocalFirst(this.engineMode))) {
      plans = this.localReasoner.generateRecommendations(context);
      source = this.engineMode === "hybrid" ? "hybrid-local-reasoner" : "local-food-reasoner";
    }

    return {
      status: resolveStatus(plans, context),
      flow: context.mode,
      budget: context.budget,
      members: context.members,
      venue: context.selectedVenue,
      plans,
      warnings: uniqueWarnings(warnings),
      source,
      catalogSnapshot: {
        venuesConsidered: context.venues.length,
        itemsConsidered: context.items.length,
        cheapestItem: context.cheapestItem
          ? {
              itemId: context.cheapestItem.id,
              name: context.cheapestItem.name,
              price: context.cheapestItem.price,
              venueId: context.cheapestItem.venueId
            }
          : null
      }
    };
  }
}

function shouldUseOpenAi(engineMode) {
  return engineMode === "openai" || engineMode === "hybrid";
}

function shouldUseLocalFirst(engineMode) {
  return engineMode === "local";
}

function reconcileLlmPlans(rawPlans, context) {
  const allowedItemsById = new Map(context.items.map((item) => [item.id, item]));
  const venuesById = new Map(context.venues.map((venue) => [venue.id, venue]));

  return rawPlans
    .map((plan) => reconcileOnePlan(plan, context, allowedItemsById, venuesById))
    .filter(Boolean)
    .sort((a, b) => b.qualityScore - a.qualityScore)
    .slice(0, context.maxPlans);
}

function reconcileOnePlan(rawPlan, context, allowedItemsById, venuesById) {
  const requestedItems = Array.isArray(rawPlan.items) ? rawPlan.items : [];
  const mergedQuantities = new Map();

  for (const requestedItem of requestedItems) {
    if (!allowedItemsById.has(requestedItem.itemId)) {
      continue;
    }

    const quantity = clampQuantity(requestedItem.quantity);
    mergedQuantities.set(
      requestedItem.itemId,
      (mergedQuantities.get(requestedItem.itemId) || 0) + quantity
    );
  }

  const chosen = [];
  const usedCategories = new Set();
  const usedVenues = new Set();
  let remaining = context.budget;
  let portions = 0;

  for (const [itemId, requestedQuantity] of mergedQuantities) {
    const item = allowedItemsById.get(itemId);
    const affordableQuantity = Math.min(requestedQuantity, Math.floor(remaining / item.price));

    if (affordableQuantity < 1) {
      continue;
    }

    const venue = venuesById.get(item.venueId);
    chosen.push(toRecommendationLine(item, venue, affordableQuantity));
    remaining -= item.price * affordableQuantity;
    portions += item.serves * affordableQuantity;
    usedCategories.add(item.category);
    usedVenues.add(item.venueId);
  }

  if (chosen.length === 0) {
    return null;
  }

  const totalCost = context.budget - remaining;

  return {
    planName: sanitizePlanName(rawPlan.planName, context),
    items: chosen,
    totalCost,
    remainingBudget: remaining,
    reasoning: sanitizeReasoning(rawPlan.reasoning),
    qualityScore: scorePlan({
      budget: context.budget,
      totalCost,
      portions,
      usedCategories,
      usedVenues
    })
  };
}

function clampQuantity(quantity) {
  const parsed = Number.parseInt(quantity, 10);
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, 20) : 1;
}

function sanitizePlanName(planName, context) {
  const value = typeof planName === "string" ? planName.trim() : "";
  const fallback = context.mode === "venue" ? `${context.selectedVenue.name} Food Plan` : "Mall Food Plan";
  return value ? value.slice(0, 80) : fallback;
}

function sanitizeReasoning(reasoning) {
  const value = typeof reasoning === "string" ? reasoning.trim() : "";
  return value
    ? value.slice(0, 280)
    : "Selected from available menu items while keeping the total within budget.";
}

function normalizeWarnings(warnings) {
  return Array.isArray(warnings)
    ? warnings.filter((warning) => typeof warning === "string" && warning.trim()).map((warning) => warning.trim())
    : [];
}

function uniqueWarnings(warnings) {
  return [...new Set(warnings.filter(Boolean))];
}

function resolveStatus(plans, context) {
  if (plans.length > 0) {
    return "ok";
  }

  if (context.items.length === 0) {
    return "no_matching_options";
  }

  if (context.cheapestItem && context.budget < context.cheapestItem.price) {
    return "insufficient_budget";
  }

  return "no_plan";
}

module.exports = {
  RecommendationService,
  reconcileLlmPlans
};
