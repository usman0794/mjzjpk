require("dotenv").config();

const required = (key, fallback) => {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const NODE_ENV = process.env.NODE_ENV || "development";

// In production a strong, unique secret MUST be supplied via the environment.
// The development fallback below must never be used to sign real tokens.
const JWT_FALLBACK = "supersecretjwtkeythatshouldbechanged";
let JWT_SECRET = process.env.JWT_SECRET;
if (NODE_ENV === "production" && (!JWT_SECRET || JWT_SECRET === JWT_FALLBACK)) {
  throw new Error(
    "JWT_SECRET must be set to a strong, unique value in production."
  );
}
JWT_SECRET = JWT_SECRET || JWT_FALLBACK;

module.exports = {
  NODE_ENV,
  PORT: process.env.PORT || 5000,
  MONGODB_URI: required("MONGODB_URI", "mongodb://127.0.0.1:27017/mjzjpk"),
  JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  CORS_ORIGIN: process.env.CORS_ORIGIN || "",

  // ---- Image storage provider configuration -----------------------------
  // Which provider is active by default when no setting has been saved yet.
  // Per product spec the default is ImageShack. The persisted Admin Panel
  // setting (ImageProviderSettings) overrides this at runtime.
  IMAGE_PROVIDER_DEFAULT: process.env.IMAGE_PROVIDER_DEFAULT || "imageshack",

  // ImageShack credentials & endpoints. Leave IMAGESHACK_API_KEY empty until
  // you receive a real key from https://imageshack.com/contact/api -- the
  // provider then reports itself as "not configured" and returns a clear error
  // instead of failing silently. Endpoints have sensible documented defaults
  // so only the credentials normally need to be supplied.
  IMAGESHACK_API_KEY: process.env.IMAGESHACK_API_KEY || "",
  // Per ImageShack's official v2 API spec, the upload/delete endpoints require
  // an auth_token (account-level auth), not just the api_key. Supply either a
  // pre-obtained IMAGESHACK_AUTH_TOKEN, or IMAGESHACK_USERNAME +
  // IMAGESHACK_PASSWORD so the provider can log in and obtain one itself.
  IMAGESHACK_AUTH_TOKEN: process.env.IMAGESHACK_AUTH_TOKEN || "",
  IMAGESHACK_USERNAME: process.env.IMAGESHACK_USERNAME || "",
  IMAGESHACK_PASSWORD: process.env.IMAGESHACK_PASSWORD || "",
  IMAGESHACK_LOGIN_ENDPOINT: process.env.IMAGESHACK_LOGIN_ENDPOINT || "",
  IMAGESHACK_UPLOAD_ENDPOINT:
    process.env.IMAGESHACK_UPLOAD_ENDPOINT || "https://api.imageshack.com/v2/images",
  IMAGESHACK_DELETE_ENDPOINT:
    process.env.IMAGESHACK_DELETE_ENDPOINT || "https://api.imageshack.com/v2/images",
  IMAGESHACK_ALBUM: process.env.IMAGESHACK_ALBUM || "",
  IMAGESHACK_PUBLIC: process.env.IMAGESHACK_PUBLIC || "yes",
};
