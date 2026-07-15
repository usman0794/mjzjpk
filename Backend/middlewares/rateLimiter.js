// Lightweight in-memory rate limiter with no external dependency. Suitable for
// a single-instance deployment; for horizontal scaling, back this with a shared
// store such as Redis. Each client+endpoint pair gets an independent budget.
const buckets = new Map();

const createRateLimiter = (options = {}) => {
  const windowMs = options.windowMs || 15 * 60 * 1000;
  const max = options.max || 100;
  const message =
    options.message || "Too many requests. Please try again later.";

  return (req, res, next) => {
    const now = Date.now();
    const ip = req.ip || (req.socket && req.socket.remoteAddress) || "unknown";
    const key = ip + ":" + (req.baseUrl || "") + (req.path || "");

    let entry = buckets.get(key);
    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
    }
    entry.count += 1;
    buckets.set(key, entry);

    if (entry.count > max) {
      const retrySec = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(retrySec));
      return res.status(429).json({
        statusCode: 429,
        success: false,
        message,
        errors: [],
        data: null,
      });
    }
    next();
  };
};

// Periodically drop expired buckets so memory usage stays bounded.
const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of buckets.entries()) {
    if (now > entry.resetAt) buckets.delete(key);
  }
}, 10 * 60 * 1000);
if (typeof cleanup.unref === "function") cleanup.unref();

// ─── Named preset limiters ─────────────────────────────────────────────────
// Login endpoint: 10 requests per minute per IP.
// Tighter window reduces brute-force exposure without locking out real users.
const loginLimiter = createRateLimiter({
  windowMs: 60 * 1000,          // 1 minute
  max: 10,
  message: "Too many login attempts. Please wait a minute and try again.",
});

// All other API endpoints: 60 requests per minute per IP.
// Generous enough for normal app usage; tight enough to blunt scripted abuse.
const generalLimiter = createRateLimiter({
  windowMs: 60 * 1000,          // 1 minute
  max: 60,
  message: "Too many requests. Please slow down and try again shortly.",
});

module.exports = { createRateLimiter, loginLimiter, generalLimiter };
