const { mongoose } = require("../config/mongoose-connection");
const { Schema } = mongoose;

// Backs the Report Details "Timeline" section's real-history requirement
// (App_Flow.md #9): every status change -- including a user's own cancel,
// which is also a status change to "rejected" -- creates one entry here,
// so the page can show who changed what, when, and why.
const reportActivitySchema = new Schema(
  {
    report: {
      type: Schema.Types.ObjectId,
      ref: "Report",
      required: true,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    oldStatus: {
      type: String,
      required: true,
    },
    newStatus: {
      type: String,
      required: true,
    },
    note: {
      type: String,
      maxlength: 300,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "report_activity",
  }
);

// The timeline is always rendered as "this report's history, in order" --
// a single compound index serves that query directly.
reportActivitySchema.index({ report: 1, createdAt: 1 });

module.exports =
  mongoose.models.ReportActivity || mongoose.model("ReportActivity", reportActivitySchema);
