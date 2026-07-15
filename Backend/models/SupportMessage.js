const { mongoose } = require("../config/mongoose-connection");
const { Schema } = mongoose;

// Verified against the public contact form (views/users/support/index.js)
// -- matches Schema_Production.md exactly, no discrepancies found.
const supportMessageSchema = new Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required."],
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required."],
      match: [/^\+[1-9]\d{6,14}$/, "Enter a valid international phone number."],
    },
    subject: {
      type: String,
      required: [true, "Subject is required."],
      maxlength: 150,
    },
    message: {
      type: String,
      required: [true, "Message is required."],
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["unread", "read"],
      required: true,
      default: "unread",
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "support_messages",
  }
);

supportMessageSchema.index({ status: 1, createdAt: -1 });

module.exports =
  mongoose.models.SupportMessage || mongoose.model("SupportMessage", supportMessageSchema);
