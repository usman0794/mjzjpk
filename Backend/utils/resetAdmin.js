/**
 * resetAdmin.js — Run this ONE TIME to fix the admin account.
 *
 * Usage:
 *   node utils/resetAdmin.js
 *
 * What it does:
 *   1. Deletes any existing admin user from the DB.
 *   2. Creates a fresh admin using ADMIN_EMAIL + ADMIN_PASSWORD from .env
 *   3. Exits cleanly.
 *
 * Run AFTER updating ADMIN_EMAIL and ADMIN_PASSWORD in your .env file.
 */

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mjzjpk";
const adminEmail    = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

if (!adminEmail || !adminPassword) {
  console.error("\n❌  ERROR: ADMIN_EMAIL and ADMIN_PASSWORD must be set in your .env file.\n");
  process.exit(1);
}

// Minimal inline schema so this script has no import-chain dependencies.
const userSchema = new mongoose.Schema({
  fullName:     { type: String, required: true },
  username:     { type: String, unique: true, sparse: true },
  email:        { type: String, required: true, unique: true, lowercase: true },
  password:     { type: String, select: false },
  authProvider: { type: String, default: "local" },
  gender:       { type: String, default: "male" },
  role:         { type: String, default: "user" },
  status:       { type: String, default: "active" },
}, { timestamps: true });

(async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅  Connected to MongoDB:", MONGODB_URI);

    const User = mongoose.models.User || mongoose.model("User", userSchema);

    // Remove ALL existing admin accounts so we start clean.
    const deleted = await User.deleteMany({ role: "admin" });
    console.log(`🗑   Removed ${deleted.deletedCount} existing admin account(s).`);

    // Hash password manually (pre-save hook not used with insertOne).
    const salt   = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(adminPassword, salt);

    await User.create({
      fullName:     "System Admin",
      username:     "system_admin",
      gender:       "male",
      email:        adminEmail,
      password:     hashed,
      role:         "admin",
      status:       "active",
      authProvider: "local",
    });

    console.log(`\n✅  Admin account created successfully!`);
    console.log(`    Email   : ${adminEmail}`);
    console.log(`    Password: ${adminPassword}`);
    console.log(`\n👉  You can now log in at the frontend with these credentials.\n`);
  } catch (err) {
    console.error("❌  Error:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
})();
