const { menuItems, venues } = require("../../data/catalog");

const DEFAULT_FILTERS = Object.freeze({
  vegOnly: false,
  nonVegAllowed: true,
  kidsFriendly: false,
  healthy: false,
  familyPack: true
});

class CatalogRepository {
  constructor(seed = { venues, menuItems }) {
    this.venues = seed.venues;
    this.menuItems = seed.menuItems;
    this.venuesById = new Map(this.venues.map((venue) => [venue.id, venue]));
    this.itemsById = new Map(this.menuItems.map((item) => [item.id, item]));
  }

  listVenues() {
    return [...this.venues];
  }

  findVenueById(venueId) {
    return this.venuesById.get(venueId) || null;
  }

  findMenuItemById(itemId) {
    return this.itemsById.get(itemId) || null;
  }

  listMenuItems({ venueId, availableOnly = false, filters = DEFAULT_FILTERS } = {}) {
    const normalizedFilters = normalizeFilters(filters);

    return this.menuItems.filter((item) => {
      if (venueId && item.venueId !== venueId) {
        return false;
      }

      if (availableOnly && !item.available) {
        return false;
      }

      return itemMatchesFilters(item, normalizedFilters);
    });
  }

  listVenuesWithMenus({ venueId, filters = DEFAULT_FILTERS, availableOnly = true } = {}) {
    const candidateVenues = venueId
      ? this.venues.filter((venue) => venue.id === venueId)
      : this.venues.filter((venue) => venue.available);

    return candidateVenues
      .map((venue) => ({
        ...venue,
        menuItems: this.listMenuItems({
          venueId: venue.id,
          filters,
          availableOnly
        })
      }))
      .filter((venue) => venue.menuItems.length > 0);
  }
}

function normalizeFilters(filters = {}) {
  return {
    vegOnly: Boolean(filters.vegOnly ?? DEFAULT_FILTERS.vegOnly),
    nonVegAllowed: Boolean(filters.nonVegAllowed ?? DEFAULT_FILTERS.nonVegAllowed),
    kidsFriendly: Boolean(filters.kidsFriendly ?? DEFAULT_FILTERS.kidsFriendly),
    healthy: Boolean(filters.healthy ?? DEFAULT_FILTERS.healthy),
    familyPack: Boolean(filters.familyPack ?? DEFAULT_FILTERS.familyPack)
  };
}

function itemMatchesFilters(item, filters) {
  if (filters.vegOnly && item.preference !== "veg") {
    return false;
  }

  if (!filters.nonVegAllowed && item.preference === "non-veg") {
    return false;
  }

  if (filters.kidsFriendly && !item.kidsFriendly) {
    return false;
  }

  if (filters.healthy && !item.healthy) {
    return false;
  }

  if (!filters.familyPack && item.familyPack) {
    return false;
  }

  return true;
}

module.exports = {
  CatalogRepository,
  DEFAULT_FILTERS,
  itemMatchesFilters,
  normalizeFilters
};
