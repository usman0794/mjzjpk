const { mongoose } = require("../config/mongoose-connection");
const { Schema } = mongoose;

const PHONE_REGEX = /^\+[1-9]\d{6,14}$/; // International format, e.g. +923001234567
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // matches src/views/users/auth/model.js EMAIL_PATTERN

const userSchema = new Schema(
  {
    // --- Collected at signup (Signup.js): required from day one ---
    fullName: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, "Enter a valid email address."],
    },
    password: {
      type: String,
      // Required only for local accounts -- a Google-authenticated user has
      // no password to hash. Enforced via custom validator instead of a
      // static `required: true` because it depends on authProvider.
      required: [
        function () {
          return this.authProvider === "local";
        },
        "Password is required for local accounts.",
      ],
      minlength: [6, "Password must be at least 6 characters."],
      select: false, // never returned by default queries
    },
    authProvider: {
      type: String,
      enum: ["local", "google"],
      required: true,
      default: "local",
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true, // allows many docs with no googleId without violating uniqueness
    },

    // --- Collected later, at profile-edit time (UserAccountDetails.js): ---
    // optional at the schema level -- a freshly signed-up user has none of
    // these yet, and User.create() at signup must still succeed.
    username: {
      type: String,
      unique: true,
      sparse: true,
      minlength: [3, "Username must be at least 3 characters."],
      maxlength: 30,
      trim: true,
    },
    phoneNumber: {
      type: String,
      match: [PHONE_REGEX, "Enter a valid 10-digit phone number."],
      default: null,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      default: null,
    },
    description: {
      type: String,
      maxlength: 300,
      default: "I am a new user on this platform. I am looking forward to exploring and connecting with others!",
    },
    avatar: {
      type: String, // plain URL -- no publicId; nothing in the app uploads to a
      // hosted image service yet, avatar is a client-side preview only
      default: null,
    },

    // --- Authorization / moderation ---
    role: {
      type: String,
      enum: ["user", "admin"],
      required: true,
      default: "user",
    },
    status: {
      type: String,
      enum: ["active", "blocked"],
      required: true,
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

const bcrypt = require("bcryptjs");

// email is already unique via the field option; role+status supports the
// admin users table's filter-by-role/status queries.
userSchema.index({ role: 1, status: 1 });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
