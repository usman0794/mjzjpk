// -----------------------------------------------------------------------
// Centralized environment configuration.
//
// This is the ONLY file in the app that should read import.meta.env.
// Every component, hook, util, and service imports the `config` object
// (or one of the named helpers) from here instead. That gives the app a
// single source of truth for configurable values, and means adding a new
// environment (staging, testing, ...) or changing a URL is a one-file
// change instead of a project-wide search-and-replace.
//
// Vite only exposes variables prefixed VITE_ to client code -- anything
// else in a .env file is stripped from the bundle at build time. See
// .env.example for the full list of variables this file reads.
// -----------------------------------------------------------------------

// Reads a var, trims stray whitespace (a common source of "works locally,
// breaks in CI" bugs when a .env value has a trailing space), and falls
// back to `fallback` if it's missing or empty.
function readEnv(key, fallback = "") {
  const raw = import.meta.env[key];
  const value = typeof raw === "string" ? raw.trim() : raw;
  return value || fallback;
}

// Fails the build/dev-server startup immediately, with a message that
// says exactly which variable is missing, instead of letting the app boot
// into a broken state (e.g. every API call silently hitting "undefined/v1/...").
// Only used for values that have no safe default -- see the two call
// sites below.
function requireEnv(key) {
  const value = readEnv(key);
  if (!value) {
    throw new Error(
      `[env] Missing required environment variable: ${key}. ` +
      `Copy .env.example to .env.${import.meta.env.MODE} (or .env) and set it.`
    );
  }
  return value;
}

// Strips one or more trailing slashes so callers can safely do
// `${BASE_URL}/${path}` without worrying whether BASE_URL was configured
// with or without a trailing slash.
function stripTrailingSlash(value) {
  return value.replace(/\/+$/, "");
}

const APP_NAME = readEnv("VITE_APP_NAME", "MjzjPk");
// NOTE: public/manifest.json also has "MjzjPk" as a literal. Vite's
// %VITE_XXX% templating (used for index.html's <title> below) only
// applies to index.html specifically -- static files under public/ are
// copied to the build output byte-for-byte with no templating. Keep that
// literal in sync with VITE_APP_NAME by hand if the app name ever
// changes; a build-time JSON generation step would be the next step if
// this needs to be fully automated.

// import.meta.env.MODE is Vite's own built-in ("development" | "production",
// or whatever --mode was passed). VITE_ENV_MODE is a separate, app-level
// label that also supports values Vite itself has no built-in concept of
// (e.g. "staging", "testing"), for when this app is deployed to more
// environments than Vite's dev/prod split covers.
const ENV_MODE = readEnv("VITE_ENV_MODE", import.meta.env.MODE || "development");

const BASENAME = readEnv("VITE_BASENAME", "");

// Falls back to the same default that was previously hardcoded inline in
// withTracker.js, so behavior is unchanged for anyone who hasn't set up
// a real .env file yet.
const GA_TRACKING_ID = readEnv("VITE_GAID", "UA-115105611-2");

const FRONTEND_BASE_URL = stripTrailingSlash(
  readEnv("VITE_FRONTEND_BASE_URL", "http://localhost:3000")
);

// ---- Backend integration ------------------------------------------------
//
// No backend exists yet -- auth-context.js currently mocks every request
// in memory. These are still validated and exported now (rather than
// added later) so that the day someone wires a real fetch()/axios call in
// auth-context.js, or builds the report-submission/file-upload flow, the
// URL is already centralized here instead of getting hardcoded inline at
// the call site.
//
// requireEnv() is used for API_BASE_URL specifically: an app silently
// calling "undefined/v1/whatever" because a var was missing is a much
// worse failure mode than the dev server refusing to start with a clear
// error telling you to set VITE_API_BASE_URL. Everything derived from it
// below has a workable default instead, since they're less likely to be
// individually misconfigured once the base URL itself is correct.
const API_BASE_URL = stripTrailingSlash(requireEnv("VITE_API_BASE_URL"));
const API_VERSION = readEnv("VITE_API_VERSION", "v1");
const API_URL = `${API_BASE_URL}/${API_VERSION}`;

const FILE_UPLOAD_URL = readEnv("VITE_FILE_UPLOAD_URL", `${API_URL}/uploads`);
const GOOGLE_AUTH_URL = readEnv("VITE_GOOGLE_AUTH_URL", `${API_URL}/auth/google`);

const IS_PRODUCTION = ENV_MODE === "production";
const IS_DEVELOPMENT = ENV_MODE === "development";

// Frozen so nothing downstream can accidentally mutate a shared config
// value at runtime (e.g. `config.APP_NAME = "typo"` in one component
// silently changing it everywhere else that already read it).
export const config = Object.freeze({
  APP_NAME,
  ENV_MODE,
  IS_PRODUCTION,
  IS_DEVELOPMENT,
  BASENAME,
  GA_TRACKING_ID,
  FRONTEND_BASE_URL,
  API_BASE_URL,
  API_VERSION,
  API_URL,
  FILE_UPLOAD_URL,
  GOOGLE_AUTH_URL
});

export default config;
