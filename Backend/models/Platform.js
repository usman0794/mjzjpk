const { mongoose } = require("../config/mongoose-connection");
const { Schema } = mongoose;

// Fields verified directly against PlatformFormModal.js: name, icon
// (a Google Material Icon name string, not an image URL -- e.g. "message",
// "email"), description, status. displayOrder is read/displayed by
// PlatformsTable.js but not yet editable from this specific modal.
const platformSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Platform name is required."],
      unique: true,
      trim: true,
      maxlength: 50,
    },
    icon: {
      type: String, // Material Icon name, e.g. "message", "email"
      default: null,
    },
    description: {
      type: String,
      maxlength: 200,
      default: null,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      required: true,
      default: "active",
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

platformSchema.index({ status: 1, displayOrder: 1 });

module.exports = mongoose.models.Platform || mongoose.model("Platform", platformSchema);
