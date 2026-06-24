const http = require("node:http");
const { URL } = require("node:url");

const config = require("./config");
const { ApiError, toErrorResponse } = require("./errors");
const { CatalogRepository } = require("./repositories/catalogRepository");
const { LocalFoodReasoner } = require("./services/localFoodReasoner");
const { OpenAIRecommendationClient } = require("./services/openaiRecommendationClient");
const { RecommendationService } = require("./services/recommendationService");
const { RetrievalService } = require("./services/retrievalService");
const { parseRecommendationRequest } = require("./validation");

const catalogRepository = new CatalogRepository();
const retrievalService = new RetrievalService({
  catalogRepository,
  maxContextItems: config.maxContextItems
});
const recommendationService = new RecommendationService({
  retrievalService,
  llmClient: new OpenAIRecommendationClient(config),
  localReasoner: new LocalFoodReasoner(),
  engineMode: config.recommendationEngine
});

const server = http.createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    const { statusCode, body } = toErrorResponse(error);
    if (statusCode >= 500) {
      console.error(error);
    }
    sendJson(response, statusCode, body);
  });
});

async function handleRequest(request, response) {
  setCorsHeaders(response);

  if (request.method === "OPTIONS") {
    response.writeHead(204);
    response.end();
    return;
  }

  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  const pathname = url.pathname.replace(/\/$/, "") || "/";

  if (request.method === "GET" && pathname === "/health") {
    sendJson(response, 200, {
      status: "ok",
      uptimeSeconds: Math.round(process.uptime()),
      llmConfigured: Boolean(config.llmEnabled && config.openaiApiKey),
      model: config.openaiModel,
      recommendationEngine: config.recommendationEngine
    });
    return;
  }

  if (request.method === "GET" && pathname === "/api/venues") {
    sendJson(response, 200, {
      venues: listVenues(url.searchParams)
    });
    return;
  }

  const venueRoute = pathname.match(/^\/api\/venues\/([^/]+)(?:\/menu)?$/);
  if (request.method === "GET" && venueRoute) {
    const venueId = decodeURIComponent(venueRoute[1]);
    sendJson(response, 200, getVenueWithMenu(venueId));
    return;
  }

  if (request.method === "POST" && pathname === "/api/recommendations") {
    const body = await readJsonBody(request);
    const recommendationRequest = parseRecommendationRequest(body);
    const result = await recommendationService.recommend(recommendationRequest);
    sendJson(response, 200, result);
    return;
  }

  throw new ApiError(404, "not_found", `No route found for ${request.method} ${pathname}.`);
}

function listVenues(searchParams) {
  const cuisine = searchParams.get("cuisine");
  const maxPrice = Number.parseInt(searchParams.get("maxPrice") || "", 10);
  const availableOnly = searchParams.get("availableOnly") !== "false";

  return catalogRepository
    .listVenues()
    .filter((venue) => !availableOnly || venue.available)
    .filter((venue) => {
      if (!cuisine) {
        return true;
      }

      return venue.cuisineTypes.some((type) => type.toLowerCase().includes(cuisine.toLowerCase()));
    })
    .map((venue) => {
      const items = catalogRepository.listMenuItems({
        venueId: venue.id,
        availableOnly
      });
      const affordableItemCount = Number.isFinite(maxPrice)
        ? items.filter((item) => item.price <= maxPrice).length
        : items.length;

      return {
        ...venue,
        menuItemCount: items.length,
        affordableItemCount
      };
    })
    .filter((venue) => !Number.isFinite(maxPrice) || venue.affordableItemCount > 0)
    .sort((a, b) => b.rating - a.rating || a.distanceMeters - b.distanceMeters);
}

function getVenueWithMenu(venueId) {
  const venue = catalogRepository.findVenueById(venueId);

  if (!venue) {
    throw new ApiError(404, "venue_not_found", `No venue found for id "${venueId}".`);
  }

  return {
    venue,
    menuItems: catalogRepository.listMenuItems({
      venueId,
      availableOnly: false
    })
  };
}

async function readJsonBody(request) {
  const chunks = [];
  let totalBytes = 0;

  for await (const chunk of request) {
    totalBytes += chunk.length;

    if (totalBytes > config.requestBodyLimitBytes) {
      throw new ApiError(413, "request_too_large", "Request body is too large.");
    }

    chunks.push(chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new ApiError(400, "invalid_json", "Request body must be valid JSON.");
  }
}

function sendJson(response, statusCode, body) {
  setCorsHeaders(response);
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(body, null, 2));
}

function setCorsHeaders(response) {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
}

if (require.main === module) {
  server.listen(config.port, () => {
    console.log(`Food recommendation backend listening on http://localhost:${config.port}`);
  });
}

module.exports = {
  server,
  handleRequest
};
