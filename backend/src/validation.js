const { ApiError } = require("./errors");
const { DEFAULT_FILTERS, normalizeFilters } = require("./repositories/catalogRepository");

function parseRecommendationRequest(body) {
  const budget = readPositiveNumber(body.budget, "budget");
  const members = readPositiveInteger(body.members, "members");
  const venueId = readOptionalId(body.venueId ?? body.stallId ?? body.selectedVenueId);
  const maxPlans = Math.min(readPositiveInteger(body.maxPlans ?? 3, "maxPlans"), 5);
  const filters = normalizeFilters(body.filters || DEFAULT_FILTERS);

  if (members > 50) {
    throw new ApiError(400, "invalid_members", "Members must be 50 or fewer for one recommendation request.");
  }

  return {
    budget,
    members,
    venueId,
    filters,
    maxPlans
  };
}

function readPositiveNumber(value, fieldName) {
  const parsed = typeof value === "number" ? value : Number.parseFloat(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new ApiError(400, "invalid_request", `${fieldName} must be a positive number.`);
  }

  return Math.round(parsed);
}

function readPositiveInteger(value, fieldName) {
  const parsed = typeof value === "number" ? value : Number.parseInt(value, 10);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new ApiError(400, "invalid_request", `${fieldName} must be a positive integer.`);
  }

  return parsed;
}

function readOptionalId(value) {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  if (typeof value !== "string" || !/^[a-z0-9-]{2,64}$/i.test(value)) {
    throw new ApiError(400, "invalid_venue", "venueId must be a simple venue identifier.");
  }

  return value;
}

module.exports = {
  parseRecommendationRequest
};
