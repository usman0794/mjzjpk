const { mongoose } = require("../config/mongoose-connection");
const { Schema } = mongoose;

// Supports the JWT session/refresh flow described in App_Flow.md ("ek JWT
// token banega... session/refresh ke liye"). Only the storage shape is
// defined here -- issuing, rotating, and verifying tokens is auth-service
// logic for a later phase.
const refreshTokenSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "refresh_tokens",
  }
);

// Fast lookup of a user's active tokens; TTL-style cleanup queries can use
// expiresAt directly.
refreshTokenSchema.index({ user: 1 });
refreshTokenSchema.index({ expiresAt: 1 });

module.exports =
  mongoose.models.RefreshToken || mongoose.model("RefreshToken", refreshTokenSchema);
