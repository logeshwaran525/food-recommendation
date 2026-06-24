const assert = require("node:assert/strict");
const test = require("node:test");

const { CatalogRepository } = require("../src/repositories/catalogRepository");
const { LocalFoodReasoner } = require("../src/services/localFoodReasoner");
const { RecommendationService } = require("../src/services/recommendationService");
const { RetrievalService } = require("../src/services/retrievalService");

function createService(
  llmClient = { generateRecommendations: async () => ({ plans: [], warnings: [] }) },
  engineMode = "openai"
) {
  const catalogRepository = new CatalogRepository();
  const retrievalService = new RetrievalService({
    catalogRepository,
    maxContextItems: 80
  });

  return new RecommendationService({
    retrievalService,
    llmClient,
    localReasoner: new LocalFoodReasoner(),
    engineMode
  });
}

test("venue-specific recommendations only include selected venue items", async () => {
  const service = createService({
    generateRecommendations: async () => ({
      plans: [
        {
          planName: "Dosa Plan",
          reasoning: "Uses only Dosa House menu items.",
          items: [
            { itemId: "dosa-family", quantity: 1 },
            { itemId: "dominos-margherita", quantity: 1 }
          ]
        }
      ],
      warnings: []
    })
  });

  const response = await service.recommend({
    budget: 1000,
    members: 4,
    venueId: "dosa-house",
    maxPlans: 3,
    filters: {
      vegOnly: false,
      nonVegAllowed: true,
      kidsFriendly: false,
      healthy: false,
      familyPack: true
    }
  });

  assert.equal(response.status, "ok");
  assert.equal(response.flow, "venue");
  assert.equal(response.plans[0].items.every((item) => item.venueId === "dosa-house"), true);
});

test("insufficient budget returns a structured empty response", async () => {
  const service = createService();
  const response = await service.recommend({
    budget: 10,
    members: 2,
    maxPlans: 3,
    filters: {
      vegOnly: false,
      nonVegAllowed: true,
      kidsFriendly: false,
      healthy: false,
      familyPack: true
    }
  });

  assert.equal(response.status, "insufficient_budget");
  assert.deepEqual(response.plans, []);
  assert.match(response.warnings.join(" "), /cheapest/i);
});

test("missing venues fail before LLM invocation", async () => {
  const service = createService({
    generateRecommendations: async () => {
      throw new Error("LLM should not be called for an unknown venue");
    }
  });

  await assert.rejects(
    () =>
      service.recommend({
        budget: 500,
        members: 2,
        venueId: "missing",
        maxPlans: 3,
        filters: {
          vegOnly: false,
          nonVegAllowed: true,
          kidsFriendly: false,
          healthy: false,
          familyPack: true
        }
      }),
    /No venue found/
  );
});

test("local reasoner creates a varied global plan from expanded catalog", async () => {
  const service = createService(undefined, "local");
  const response = await service.recommend({
    budget: 1200,
    members: 4,
    maxPlans: 3,
    filters: {
      vegOnly: false,
      nonVegAllowed: true,
      kidsFriendly: false,
      healthy: false,
      familyPack: true
    }
  });

  assert.equal(response.status, "ok");
  assert.equal(response.source, "local-food-reasoner");
  assert.ok(response.catalogSnapshot.venuesConsidered >= 10);
  assert.ok(response.catalogSnapshot.itemsConsidered >= 40);
  assert.ok(response.plans.length > 0);
  assert.ok(response.plans[0].totalCost <= 1200);
  assert.ok(new Set(response.plans[0].items.map((item) => item.category)).size >= 2);
});
