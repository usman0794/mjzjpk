// ---------------------------------------------------------------------------
// Image provider registry + selection logic
// ---------------------------------------------------------------------------
// This module is the single place that knows about the concrete providers.
// Everything else selects a provider through `resolveProvider(key)` and only
// depends on the BaseImageProvider contract.
//
// TO ADD A NEW PROVIDER LATER:
//   1. Create `MyProvider.js` (extends BaseImageProvider) in this folder.
//   2. Add one line to `PROVIDERS` below.
//   3. Allow its key in `models/ImageProviderSettings.js`.
// No other file needs to change.
// ---------------------------------------------------------------------------

const LocalStorageProvider = require("./LocalStorageProvider");
const ImageShackProvider = require("./ImageShackProvider");

// Provider instances are stateless (config is read at construction), so a
// single shared instance per provider is safe and avoids per-request churn.
const PROVIDERS = {
  local: new LocalStorageProvider(),
  imageshack: new ImageShackProvider(),
};

// The only providers offered by the app, in the order shown in the Admin Panel.
const PROVIDER_KEYS = ["local", "imageshack"];

// Default active provider (per product spec: ImageShack is the default).
// Can be overridden via env for different deployments without code changes.
const DEFAULT_PROVIDER_KEY = PROVIDER_KEYS.includes(
  (process.env.IMAGE_PROVIDER_DEFAULT || "").toLowerCase()
)
  ? process.env.IMAGE_PROVIDER_DEFAULT.toLowerCase()
  : "imageshack";

/**
 * Resolve a provider instance by key. Falls back to the default provider when
 * the key is unknown so a bad/missing setting can never crash the upload path.
 * @param {string} key
 * @returns {import("./BaseImageProvider")}
 */
function resolveProvider(key) {
  return PROVIDERS[key] || PROVIDERS[DEFAULT_PROVIDER_KEY];
}

/**
 * Lightweight metadata for the Admin Panel dropdown (no secrets exposed).
 * @returns {Array<{ key: string, label: string, configured: boolean }>}
 */
function listProviders() {
  return PROVIDER_KEYS.map((key) => ({
    key,
    label: PROVIDERS[key].label,
    configured: PROVIDERS[key].isConfigured(),
  }));
}

module.exports = {
  PROVIDERS,
  PROVIDER_KEYS,
  DEFAULT_PROVIDER_KEY,
  resolveProvider,
  listProviders,
};
