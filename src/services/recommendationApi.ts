import { AppFilters, RecommendationPlan } from "../types";

const API_BASE_URL = "http://localhost:8787";

type RecommendationApiInput = {
  budget: number;
  members: number;
  venueId?: string;
  filters: AppFilters;
};

type RecommendationApiResponse = {
  plans: RecommendationPlan[];
};

export async function fetchRecommendationPlans(input: RecommendationApiInput) {
  const response = await fetch(`${API_BASE_URL}/api/recommendations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(input)
  });

  const payload = (await response.json()) as RecommendationApiResponse | { error?: { message?: string } };

  if (!response.ok) {
    throw new Error("error" in payload ? payload.error?.message || "Recommendation request failed." : "Recommendation request failed.");
  }

  return (payload as RecommendationApiResponse).plans;
}
