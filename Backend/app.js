const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const cookieParser = require("cookie-parser");
const securityHeaders = require("./middlewares/securityHeaders");
const sanitizeInput = require("./middlewares/sanitizeInput");
const { generalLimiter } = require("./middlewares/rateLimiter");

const { PORT, CORS_ORIGIN } = require("./config/env");
const { connectDatabase } = require("./config/mongoose-connection");
const routes = require("./routes");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");
const seedDatabase = require("./utils/seeder");
const { ensureCounterAheadOfExistingReports } = require("./services/reportIdGeneratorService");

const app = express();

// Do not advertise the underlying framework/version.
app.disable("x-powered-by");

// Restrict cross-origin access to a configured allowlist. When no allowlist is
// set (local development), the request origin is reflected so the app keeps
// working; set CORS_ORIGIN (comma-separated) in production to lock this down.
const allowedOrigins = (CORS_ORIGIN || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

// In development we reflect any Origin (so Vite picking a fallback port like
// 3001/3002 works out of the box). In production we strictly enforce the
// CORS_ORIGIN allowlist. An explicit "*" also acts as "allow all".
const isProd = process.env.NODE_ENV === "production";
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // non-browser tools / same-origin
    if (!isProd) return callback(null, true); // dev: reflect any origin
    if (allowedOrigins.length === 0 || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
};

// Middlewares
// IMPORTANT: cors MUST be the first middleware so browser preflight (OPTIONS)
// requests get the correct Access-Control-Allow-* headers before any other
// middleware (security headers, body parsers, sanitizers) can interfere.
app.use(cors(corsOptions));
app.use(securityHeaders);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use(sanitizeInput);
app.use(morgan("dev"));

// Serve static files from public directory
app.use("/public", express.static(path.join(__dirname, "public")));

// API Routes — general limiter: 60 requests per minute per IP.
// The /auth/login and /auth/signup endpoints have their own tighter
// loginLimiter (10/min) applied directly in routes/v1/auth/index.js.
app.use("/api", generalLimiter, routes);

// Base route for health check
app.get("/", (req, res) => {
  res.send("MjzjPk API is running.");
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Connect to DB and Start Server
console.log("Connecting to MongoDB...");

connectDatabase()
  .then(async () => {
    console.log("Connected to MongoDB.");
    
    // Run Seeder
    await seedDatabase();

    // Keep the report-ID counter ahead of any pre-existing report data
    // (safe no-op on a normal restart with no drift).
    await ensureCounterAheadOfExistingReports();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error(`Failed to connect to MongoDB: ${err.message}`);
    console.error("Check that MONGODB_URI in .env points to a reachable MongoDB instance.");
    process.exit(1);
  });

module.exports = app;
