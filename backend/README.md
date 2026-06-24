# Mall Food Recommendation Backend

Node backend for two recommendation flows:

- Global recommendations across mall venues.
- Venue-specific recommendations constrained to one venue's real menu.

The default recommendation engine is an in-house local food reasoner. It generates candidate plans from the catalog, scores them for budget fit, portion coverage, cuisine/category variety, venue diversity, rating, healthy options, shareable packs, and practical meal balance, then returns the best plans with explanations.

OpenAI can still be used optionally by setting `RECOMMENDATION_ENGINE=openai` or `RECOMMENDATION_ENGINE=hybrid`. Every model-generated plan is reconciled against the catalog before it is returned, so unknown menu items, wrong-venue items, and over-budget quantities are removed or reduced.

## Run

```bash
cp .env.example .env
npm run backend
```

On PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed. The local engine works without any external API key. Set `OPENAI_API_KEY`, `LLM_ENABLED=true`, and `RECOMMENDATION_ENGINE=openai` only when you want to test external LLM recommendations.

## Endpoints

```http
GET /health
GET /api/venues
GET /api/venues/:venueId
GET /api/venues/:venueId/menu
POST /api/recommendations
```

Example recommendation request:

```json
{
  "budget": 1000,
  "members": 4,
  "venueId": "dosa-house",
  "filters": {
    "vegOnly": false,
    "nonVegAllowed": true,
    "kidsFriendly": false,
    "healthy": false,
    "familyPack": true
  }
}
```

`venueId` is optional. Omit it for global recommendations across venues. `stallId` is also accepted for compatibility with the existing Expo prototype.

Example response:

```json
{
  "status": "ok",
  "flow": "venue",
  "budget": 1000,
  "members": 4,
  "venue": {
    "id": "dosa-house",
    "name": "Dosa House"
  },
  "plans": [
    {
      "planName": "Budget Friendly at Dosa House",
      "items": [
        {
          "itemId": "dosa-family",
          "venueId": "dosa-house",
          "stall": "Dosa House",
          "food": "South Indian Family Combo",
          "quantity": 1,
          "price": 430,
          "unitPrice": 430,
          "category": "Combo"
        }
      ],
      "totalCost": 430,
      "remainingBudget": 570,
      "reasoning": "Selected from available menu items while keeping the total within budget.",
      "qualityScore": 74
    }
  ],
  "warnings": [],
  "source": "local-food-reasoner"
}
```

## Data Model

The current implementation is seeded from `backend/data/catalog.js`, with multiple mall venue types including pizza, burgers, South Indian, biryani, Chinese, chaat, wraps, desserts, coffee, juice, and thali options. A SQL schema for a production database lives at `backend/db/schema.sql` and stores:

- Venues with location, cuisine metadata, rating, price range, and availability.
- Menu items with venue ownership, price, serving size, dietary flags, and availability.

## Verification

```bash
npm run backend:test
```
