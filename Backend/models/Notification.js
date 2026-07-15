const { mongoose } = require("../config/mongoose-connection");
const { Schema } = mongoose;

// Verified against notificationsSlice.js: the real, current shape is only
// { id, description, date, time } -- no title, no type, no isRead, no
// user/relatedReport links, and no "mark as read" action anywhere in the
// UI (only Delete). `user` and `isRead` are added here anyway per the
// brief's own instruction to include industry-standard fields a real
// multi-user backend needs, even where the current single-session
// frontend doesn't yet: without `user`, there is no way to know whose
// notification this is once real accounts exist.
const notificationSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    report: {
      type: Schema.Types.ObjectId,
      ref: "Report",
      default: null,
    },
    type: {
      type: String,
      enum: ["system", "status_change", "report_update"],
      default: "system",
    },
    title: {
      type: String,
      maxlength: 100,
      default: null,
    },
    message: {
      type: String,
      required: [true, "Notification message is required."],
      maxlength: 300,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Serves both "how many unread does this user have" and "list this user's
// notifications, newest first" from one index.
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ user: 1, report: 1, message: 1, createdAt: -1 });

module.exports =
  mongoose.models.Notification || mongoose.model("Notification", notificationSchema);
