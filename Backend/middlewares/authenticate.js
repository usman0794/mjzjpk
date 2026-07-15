const { verifyToken } = require("../services/tokenService");
const ApiError = require("../utils/ApiError");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const authenticate = asyncHandler(async (req, res, next) => {
  // Try to get token from cookies first, then fallback to Authorization header
  let token = req.cookies?.token;

  if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return next(new ApiError(401, "Not authorized, token missing"));
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (error) {
    return next(new ApiError(401, "Not authorized, token invalid or expired"));
  }

  // The JWT can stay valid for up to 7 days, but role/status must reflect
  // the current DB state on every request -- never trust a stale claim in
  // an old token. Without this check, blocking a user or demoting an admin
  // would have no real effect until their existing token happened to
  // expire, which is not acceptable for authorization decisions.
  const user = await User.findById(decoded.userId).select("role status");
  if (!user) {
    return next(new ApiError(401, "Not authorized, account no longer exists"));
  }
  if (user.status === "blocked" && req.method !== "GET") {
    return next(new ApiError(403, "Your account has been temporarily restricted. Please contact support."));
  }

  // JWT payload uses `userId`; expose `_id` as an alias so controllers and
  // services that reference `req.user._id` (the reports domain) resolve the
  // same authenticated user id. Role is taken from the freshly-read DB
  // record, not the token, so it can never be stale.
  req.user = { ...decoded, _id: decoded.userId, role: user.role };
  next();
});

module.exports = authenticate;
