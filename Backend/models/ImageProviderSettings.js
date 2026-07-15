const { mongoose } = require("../config/mongoose-connection");
const { Schema } = mongoose;
const { PROVIDER_KEYS, DEFAULT_PROVIDER_KEY } = require("../services/imageProviders");

// Singleton settings document that stores which image provider is currently
// active for the whole application. Mirrors the existing SupportSettings
// pattern (fixed singletonKey + unique index) so there is exactly one row.
//
// `activeProvider` is constrained to the registered provider keys so a bad
// value can never be persisted. The default is ImageShack, per product spec.
const imageProviderSettingsSchema = new Schema(
  {
    singletonKey: {
      type: String,
      required: true,
      unique: true,
      default: "image_provider_settings",
      immutable: true,
    },
    activeProvider: {
      type: String,
      required: true,
      enum: PROVIDER_KEYS, // ["local", "imageshack"] -- extend the registry to add more
      default: DEFAULT_PROVIDER_KEY, // "imageshack"
    },
  },
  {
    timestamps: true,
    collection: "image_provider_settings",
  }
);

module.exports =
  mongoose.models.ImageProviderSettings ||
  mongoose.model("ImageProviderSettings", imageProviderSettingsSchema);
