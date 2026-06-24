# Food Budget Planner for Mall Food Courts

Expo SDK 55 prototype based on the provided app plan PDF.

## What is included

- Budget-first recommendation flow.
- Stall-first recommendation flow.
- Nearby food stalls with logo initials, rating, distance, category, and location.
- Ranked recommendation plans with item quantity, stall name, unit price, total price, and remaining budget.
- Preference filters for veg, non-veg, kids friendly, healthy, and family packs.
- A local food reasoning engine that mirrors the planned LLM-agent JSON contract.

## Run

```bash
npm install
npm run start
```

## Backend

This repo now includes a production-oriented Node backend in `backend/` for both recommendation pathways:

- `POST /api/recommendations` without `venueId` builds a global mall food plan across venues.
- `POST /api/recommendations` with `venueId` builds a venue-specific plan using only that venue's menu.
- `GET /api/venues` and `GET /api/venues/:venueId/menu` expose venue and menu data.

Run it with:

```bash
cp .env.example .env
npm run backend
```

On PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed. The backend defaults to the in-house local food reasoner, so it works without an external API key. Set `OPENAI_API_KEY`, `LLM_ENABLED=true`, and `RECOMMENDATION_ENGINE=openai` in `.env` only when you want external LLM recommendations.

## Structure

```text
App.tsx
backend/
src/
  components/
  data/
  screens/
  services/
  styles/
  utils/
  types.ts
```

## Backend integration shape

The current mobile app uses `src/services/recommendationEngine.ts` locally so it runs without a server. Replace that function with a REST call to the included Node backend when wiring the app to the API:

```http
POST /api/recommendations
Content-Type: application/json

{
  "budget": 1000,
  "members": 4,
  "stallId": "kfc",
  "filters": {
    "vegOnly": false,
    "nonVegAllowed": true,
    "kidsFriendly": false,
    "healthy": false,
    "familyPack": true
  },
  "foodItems": []
}
```

Expected response:

```json
{
  "plans": [
    {
      "planName": "Budget Friendly",
      "items": [
        {
          "stall": "KFC",
          "food": "Chicken Burger",
          "quantity": 2,
          "price": 300,
          "unitPrice": 150,
          "category": "Burger"
        }
      ],
      "totalCost": 900,
      "remainingBudget": 100,
      "reasoning": "Stays within budget and maximizes variety.",
      "qualityScore": 96
    }
  ]
}
```

## Suggested backend modules

- `FoodStallController`
- `FoodItemController`
- `RecommendationController`
- `FoodStallRepository`
- `FoodItemRepository`
- `RecommendationService`
- `LangChainRecommendationAgent`

## MySQL schema

```sql
CREATE TABLE food_stalls (
  stall_id VARCHAR(64) PRIMARY KEY,
  stall_name VARCHAR(120) NOT NULL,
  category VARCHAR(120) NOT NULL,
  rating DECIMAL(2,1) NOT NULL,
  location VARCHAR(160) NOT NULL,
  image_url TEXT
);

CREATE TABLE food_items (
  item_id VARCHAR(64) PRIMARY KEY,
  stall_id VARCHAR(64) NOT NULL,
  item_name VARCHAR(140) NOT NULL,
  category VARCHAR(80) NOT NULL,
  price INT NOT NULL,
  veg_nonveg VARCHAR(16) NOT NULL,
  availability BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (stall_id) REFERENCES food_stalls(stall_id)
);
```
