const { ApiError } = require("../errors");

class RetrievalService {
  constructor({ catalogRepository, maxContextItems }) {
    this.catalogRepository = catalogRepository;
    this.maxContextItems = maxContextItems;
  }

  buildRecommendationContext(request) {
    const selectedVenue = request.venueId
      ? this.catalogRepository.findVenueById(request.venueId)
      : null;

    if (request.venueId && !selectedVenue) {
      throw new ApiError(404, "venue_not_found", `No venue found for id "${request.venueId}".`);
    }

    const venuesWithMenus = this.catalogRepository
      .listVenuesWithMenus({
        venueId: request.venueId,
        filters: request.filters,
        availableOnly: true
      })
      .sort(rankVenueWithMenu);

    const rankedItems = venuesWithMenus
      .flatMap((venue) => venue.menuItems)
      .sort((a, b) => a.price / a.serves - b.price / b.serves || a.price - b.price)
      .slice(0, this.maxContextItems);

    const warnings = [];
    const cheapestItem = rankedItems[0] || null;

    if (venuesWithMenus.length === 0) {
      warnings.push(
        request.venueId
          ? "The selected venue has no available items matching the current filters."
          : "No venues have available items matching the current filters."
      );
    }

    if (cheapestItem && request.budget < cheapestItem.price) {
      warnings.push(`Budget is below the cheapest matching item (${cheapestItem.name} at Rs. ${cheapestItem.price}).`);
    }

    if (request.venueId && rankedItems.length > 0 && rankedItems.length < 3) {
      warnings.push("The selected venue has limited matching menu options, so variety may be constrained.");
    }

    return {
      mode: request.venueId ? "venue" : "global",
      budget: request.budget,
      members: request.members,
      filters: request.filters,
      maxPlans: request.maxPlans,
      selectedVenue,
      venues: venuesWithMenus.map((venue) => ({
        ...stripMenu(venue),
        menuItems: venue.menuItems.filter((item) => rankedItems.includes(item))
      })),
      items: rankedItems,
      cheapestItem,
      warnings
    };
  }
}

function stripMenu(venue) {
  const { menuItems, ...rest } = venue;
  return rest;
}

function rankVenueWithMenu(a, b) {
  return b.rating - a.rating || a.distanceMeters - b.distanceMeters || a.name.localeCompare(b.name);
}

module.exports = {
  RetrievalService
};
