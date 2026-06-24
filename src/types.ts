export type ScreenName = "home" | "stalls" | "recommendations";

export type FoodPreference = "veg" | "non-veg";

export type FoodCategory =
  | "Biryani"
  | "Pizza"
  | "Burger"
  | "Chinese"
  | "South Indian"
  | "Drinks"
  | "Dessert"
  | "Combo"
  | "Healthy"
  | "Snacks"
  | "Thali"
  | "Wrap";

export type Stall = {
  id: string;
  name: string;
  category: string;
  rating: number;
  distanceMeters: number;
  location: string;
  imageUrl: string;
  accent: string;
};

export type FoodItem = {
  id: string;
  stallId: string;
  name: string;
  category: FoodCategory;
  price: number;
  preference: FoodPreference;
  available: boolean;
  serves: number;
  kidsFriendly: boolean;
  healthy: boolean;
  familyPack: boolean;
};

export type AppFilters = {
  vegOnly: boolean;
  nonVegAllowed: boolean;
  kidsFriendly: boolean;
  healthy: boolean;
  familyPack: boolean;
};

export type RecommendationItem = {
  stall: string;
  food: string;
  quantity: number;
  price: number;
  unitPrice: number;
  category: FoodCategory;
};

export type RecommendationPlan = {
  planName: string;
  items: RecommendationItem[];
  totalCost: number;
  remainingBudget: number;
  reasoning: string;
  qualityScore: number;
};
