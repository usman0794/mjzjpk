const { mongoose } = require("../config/mongoose-connection");
const { Schema } = mongoose;

// Verified against supportSlice.js (defaults) and admin/support/index.js
// (the editable form): companyName, supportEmail, phoneNumbers,
// whatsappNumber, supportDescription are all required and editable.
// businessHours has real default data but no field in the current
// editable form -- kept here as a real, intended field; the admin form
// gap is a separate fix for a later phase.
//
// This is meant to hold exactly one document for the whole app. A fixed
// singletonKey with a unique index is the simplest way to make a second
// insert fail at the database level rather than relying on application
// code to remember not to create one.
const supportSettingsSchema = new Schema(
  {
    singletonKey: {
      type: String,
      required: true,
      unique: true,
      default: "support_settings",
      immutable: true,
    },
    companyName: {
      type: String,
      required: [true, "Company name is required."],
    },
    supportEmail: {
      type: String,
      required: [true, "Support email is required."],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."],
    },
    phoneNumbers: {
      type: String,
      required: [true, "Phone numbers are required."],
    },
    whatsappNumber: {
      type: String,
      default: null,
    },
    businessHours: {
      type: String,
      default: null,
    },
    supportDescription: {
      type: String,
      required: [true, "Support description is required."],
      maxlength: 500,
    },
  },
  {
    timestamps: true,
    collection: "support_settings",
  }
);

module.exports =
  mongoose.models.SupportSettings || mongoose.model("SupportSettings", supportSettingsSchema);
