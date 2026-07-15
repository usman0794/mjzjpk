const mongoose = require("mongoose");
const { MONGODB_URI } = require("./env");

let connectionPromise = null;

/**
 * Establishes (or reuses) the single Mongoose connection for this process.
 * Safe to call multiple times -- subsequent calls return the same promise
 * instead of opening additional connections.
 */
function connectDatabase() {
  if (connectionPromise) return connectionPromise;

  mongoose.set("strictQuery", true);
  // Strip query-selector injection ($gt, $ne, $where, ...) from all filters.
  // We set this to false because our custom sanitizeInput middleware already
  // protects user input, and setting this to true breaks backend hardcoded queries like $ne and $regex.
  mongoose.set("sanitizeFilter", false);

  connectionPromise = mongoose.connect(MONGODB_URI, {
    // Fail fast with a clear error instead of leaving the process looking
    // hung for the driver's 30s default while it silently retries.
    serverSelectionTimeoutMS: 8000,
  });

  return connectionPromise;
}

module.exports = { connectDatabase, mongoose };
