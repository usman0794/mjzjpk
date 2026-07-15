const { mongoose } = require("../config/mongoose-connection");
const { Schema } = mongoose;

// Verified directly against PlatformFieldsModal.js and model.js's
// fieldTypesList -- the real type enum has 11 values, including
// "country-code" (a dedicated country-code dropdown type), which
// Schema_Production.md's list of 10 omitted.
const FIELD_TYPES = [
  "text",
  "number",
  "email",
  "url",
  "phone",
  "textarea",
  "date",
  "select",
  "country-code",
  "checkbox",
  "radio",
];

const platformFieldSchema = new Schema(
  {
    platformId: {
      type: Schema.Types.ObjectId,
      ref: "Platform",
      required: true,
    },
    label: {
      type: String,
      required: [true, "Field label is required."],
      maxlength: 80,
    },
    fieldKey: {
      type: String,
      required: [true, "Field key is required."],
      trim: true,
    },
    type: {
      type: String,
      enum: FIELD_TYPES,
      required: true,
      default: "text",
    },
    placeholder: {
      type: String,
      default: null,
    },
    required: {
      type: Boolean,
      default: false,
    },
    // The real admin form (PlatformFieldsModal.js) collects this as a single
    // comma-separated string ("Option 1, Option 2, Option 3"). Stored here
    // as an array -- the correct shape for querying/validating against --
    // so the controller layer will need to split-and-trim the incoming
    // string before saving. Only meaningful when type is "select" or
    // "radio".
    options: {
      type: [String],
      default: [],
    },
    // Free-form regex source string, e.g. "^https?://" -- matched against
    // submitted values with `new RegExp(...)` on the frontend today.
    validationRules: {
      type: String,
      default: null,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      required: true,
      default: "active",
    },
  },
  {
    timestamps: true,
    collection: "platform_fields",
  }
);

// A platform can't have two fields sharing the same key; lookups are
// almost always scoped to "this platform's active fields, in order".
platformFieldSchema.index({ platformId: 1, fieldKey: 1 }, { unique: true });
platformFieldSchema.index({ platformId: 1, status: 1, displayOrder: 1 });

module.exports =
  mongoose.models.PlatformField || mongoose.model("PlatformField", platformFieldSchema);
