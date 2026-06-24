const { loadEnv } = require("./loadEnv");

loadEnv();

const config = {
  port: readInteger("PORT", 8787),
  llmEnabled: readBoolean("LLM_ENABLED", true),
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "gpt-4.1-mini",
  openaiBaseUrl: (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, ""),
  recommendationEngine: process.env.RECOMMENDATION_ENGINE || "local",
  llmTimeoutMs: readInteger("LLM_TIMEOUT_MS", 12000),
  maxContextItems: readInteger("MAX_CONTEXT_ITEMS", 80),
  requestBodyLimitBytes: readInteger("REQUEST_BODY_LIMIT_BYTES", 1024 * 1024)
};

function readBoolean(name, fallback) {
  const value = process.env[name];

  if (value === undefined) {
    return fallback;
  }

  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

function readInteger(name, fallback) {
  const value = Number.parseInt(process.env[name] || "", 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

module.exports = config;
