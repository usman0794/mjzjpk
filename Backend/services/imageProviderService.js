// ---------------------------------------------------------------------------
// imageProviderService
// ---------------------------------------------------------------------------
// Application-facing service for the image provider feature. Two concerns:
//   1. Persisting / reading which provider is active (Admin Panel setting).
//   2. Resolving the concrete provider instance for the active setting so the
//      upload flow can route to it.
//
// The active provider is cached in-memory and refreshed whenever the setting
// is read or updated, so the hot upload path does not hit the database on
// every single file.
// ---------------------------------------------------------------------------

const ImageProviderSettings = require("../models/ImageProviderSettings");
const {
  resolveProvider,
  listProviders,
  PROVIDER_KEYS,
  DEFAULT_PROVIDER_KEY,
} = require("./imageProviders");
const ApiError = require("../utils/ApiError");

const SINGLETON_KEY = "image_provider_settings";

// Simple in-process cache of the active provider key.
let cachedActiveKey = null;

/**
 * Read the settings document, creating the default (ImageShack) singleton the
 * first time it is accessed.
 * @returns {Promise<import("mongoose").Document>}
 */
const getSettings = async () => {
  let settings = await ImageProviderSettings.findOne({ singletonKey: SINGLETON_KEY });
  if (!settings) {
    settings = await ImageProviderSettings.create({
      activeProvider: DEFAULT_PROVIDER_KEY,
    });
  }
  cachedActiveKey = settings.activeProvider;
  return settings;
};

/**
 * Return a UI-friendly settings view: the active provider plus the list of
 * available providers (with configured flags) for the Admin Panel dropdown.
 */
const getSettingsView = async () => {
  const settings = await getSettings();
  return {
    activeProvider: settings.activeProvider,
    providers: listProviders(),
  };
};

/**
 * Update the active provider. Validates against the registered provider keys.
 * @param {Object} data
 * @param {string} data.activeProvider  One of the registered provider keys.
 */
const updateSettings = async (data = {}) => {
  const next = typeof data.activeProvider === "string" ? data.activeProvider.toLowerCase() : "";
  if (!PROVIDER_KEYS.includes(next)) {
    throw new ApiError(
      400,
      `Invalid image provider. Allowed values: ${PROVIDER_KEYS.join(", ")}.`
    );
  }

  let settings = await ImageProviderSettings.findOne({ singletonKey: SINGLETON_KEY });
  if (!settings) {
    settings = await ImageProviderSettings.create({ activeProvider: next });
  } else {
    settings.activeProvider = next;
    await settings.save();
  }
  cachedActiveKey = settings.activeProvider;

  return {
    activeProvider: settings.activeProvider,
    providers: listProviders(),
  };
};

/**
 * Resolve the concrete provider instance for the currently active setting.
 * Used by the upload middleware. Uses the in-memory cache when available and
 * lazily loads from the database on a cold start.
 * @returns {Promise<import("./imageProviders/BaseImageProvider")>}
 */
const getActiveProvider = async () => {
  if (!cachedActiveKey) {
    await getSettings(); // populates cachedActiveKey
  }
  const provider = resolveProvider(cachedActiveKey || DEFAULT_PROVIDER_KEY);
  // If the active provider is not configured (e.g. ImageShack without an API
  // key), fall back to LocalStorageProvider so uploads never fail silently.
  if (!provider.isConfigured()) {
    return resolveProvider("local");
  }
  return provider;
};

module.exports = {
  getSettings,
  getSettingsView,
  updateSettings,
  getActiveProvider,
};
