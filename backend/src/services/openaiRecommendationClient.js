const { LlmUnavailableError } = require("../errors");

const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["plans", "warnings"],
  properties: {
    plans: {
      type: "array",
      maxItems: 5,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["planName", "reasoning", "items"],
        properties: {
          planName: { type: "string" },
          reasoning: { type: "string" },
          items: {
            type: "array",
            minItems: 0,
            maxItems: 12,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["itemId", "quantity"],
              properties: {
                itemId: { type: "string" },
                quantity: { type: "integer", minimum: 1, maximum: 20 }
              }
            }
          }
        }
      }
    },
    warnings: {
      type: "array",
      items: { type: "string" }
    }
  }
};

class OpenAIRecommendationClient {
  constructor(config) {
    this.config = config;
  }

  isConfigured() {
    return Boolean(this.config.llmEnabled && this.config.openaiApiKey);
  }

  async generateRecommendations(context) {
    if (!this.isConfigured()) {
      throw new LlmUnavailableError("OpenAI API key is not configured.");
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.llmTimeoutMs);

    try {
      const response = await fetch(`${this.config.openaiBaseUrl}/responses`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${this.config.openaiApiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: this.config.openaiModel,
          input: [
            {
              role: "system",
              content: buildSystemPrompt()
            },
            {
              role: "user",
              content: JSON.stringify(buildPromptPayload(context))
            }
          ],
          text: {
            format: {
              type: "json_schema",
              name: "mall_food_recommendation",
              strict: true,
              schema: RESPONSE_SCHEMA
            }
          }
        })
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new LlmUnavailableError("OpenAI recommendation call failed.", {
          status: response.status,
          payload
        });
      }

      const outputText = extractOutputText(payload);
      return JSON.parse(outputText);
    } catch (error) {
      if (error instanceof LlmUnavailableError) {
        throw error;
      }

      throw new LlmUnavailableError("OpenAI recommendation call was unavailable.", {
        message: error.message
      });
    } finally {
      clearTimeout(timeout);
    }
  }
}

function buildSystemPrompt() {
  return [
    "You are a food planning engine for a mall food court.",
    "Recommend practical food plans for the provided budget and member count.",
    "Use only itemId values that exist in the provided menu context.",
    "For venue mode, use only the selected venue's menu.",
    "Keep each plan total at or below budget when item prices and quantities are multiplied.",
    "Prefer variety across categories and cuisines when possible.",
    "Use serves to estimate portions for the group.",
    "If no practical plan exists, return an empty plans array with concise warnings.",
    "Return only data that matches the JSON schema."
  ].join(" ");
}

function buildPromptPayload(context) {
  return {
    mode: context.mode,
    budget: context.budget,
    members: context.members,
    selectedVenueId: context.selectedVenue?.id || null,
    filters: context.filters,
    requiredRules: [
      "Total cost per plan must be <= budget.",
      "Use itemId exactly as supplied.",
      "Do not invent menu items, prices, venues, discounts, or combos.",
      "Recommend 1 to maxPlans plans unless no valid plan exists.",
      "Use empty plans when the budget cannot buy any matching item."
    ],
    maxPlans: context.maxPlans,
    venues: context.venues.map((venue) => ({
      id: venue.id,
      name: venue.name,
      location: venue.location,
      category: venue.category,
      cuisineTypes: venue.cuisineTypes,
      priceRange: venue.priceRange,
      rating: venue.rating,
      distanceMeters: venue.distanceMeters,
      menuItems: venue.menuItems.map((item) => ({
        itemId: item.id,
        name: item.name,
        category: item.category,
        cuisineType: item.cuisineType,
        price: item.price,
        preference: item.preference,
        serves: item.serves,
        kidsFriendly: item.kidsFriendly,
        healthy: item.healthy,
        familyPack: item.familyPack
      }))
    }))
  };
}

function extractOutputText(responsePayload) {
  if (typeof responsePayload.output_text === "string") {
    return responsePayload.output_text;
  }

  for (const output of responsePayload.output || []) {
    for (const content of output.content || []) {
      if (typeof content.text === "string") {
        return content.text;
      }
    }
  }

  throw new LlmUnavailableError("OpenAI response did not contain output text.", responsePayload);
}

module.exports = {
  OpenAIRecommendationClient,
  buildPromptPayload,
  RESPONSE_SCHEMA
};
