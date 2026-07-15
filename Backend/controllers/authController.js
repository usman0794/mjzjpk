const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const authService = require("../services/authService");
const { verifyToken } = require("../services/tokenService");

// Works in BOTH production (Vercel→Render) and local development
const isProd = process.env.NODE_ENV === "production";

const setTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: isProd, // true in prod (HTTPS), false on localhost
    sameSite: isProd ? "none" : "lax", // "none" for cross-origin prod, "lax" for localhost
    maxAge: 24 * 60 * 60 * 1000,
  });
};

const signup = asyncHandler(async (req, res) => {
  const { user, token } = await authService.registerUser(req.body);
  setTokenCookie(res, token);
  res
    .status(201)
    .json(new ApiResponse(201, { user }, "User registered successfully"));
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginUser(email, password);
  setTokenCookie(res, token);
  res.status(200).json(new ApiResponse(200, { user }, "Login successful"));
});

const getProfile = asyncHandler(async (req, res) => {
  const user = await authService.getUserProfile(req.user.userId);
  res
    .status(200)
    .json(new ApiResponse(200, user, "Profile fetched successfully"));
});

const updateProfile = asyncHandler(async (req, res) => {
  // avatar must only ever be set via POST /auth/avatar, which routes the
  // file through the active image provider (Local/ImageShack/...). Allowing
  // it here would let a client persist an arbitrary string (e.g. a local
  // blob: URL) directly to the DB, bypassing the provider entirely.
  const { avatar, ...safeUpdateData } = req.body;
  const user = await authService.updateUserProfile(
    req.user.userId,
    safeUpdateData,
  );
  res
    .status(200)
    .json(new ApiResponse(200, user, "Profile updated successfully"));
});

const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res
      .status(400)
      .json(new ApiResponse(400, null, "No image provided"));
  }
  // The active image provider (set by processImageUploads) has already stored
  // the file and attached its public URL as `req.file.url`. We persist exactly
  // that URL, unchanged, keeping the same DB contract and response shape.
  const avatarUrl = req.file.url;
  const user = await authService.updateUserProfile(req.user.userId, {
    avatar: avatarUrl,
  });
  res
    .status(200)
    .json(new ApiResponse(200, user, "Avatar updated successfully"));
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await authService.changePassword(
    req.user.userId,
    currentPassword,
    newPassword,
  );
  res
    .status(200)
    .json(new ApiResponse(200, null, "Password changed successfully"));
});

// const logout = asyncHandler(async (req, res) => {
//   res.clearCookie("token");
//   res.status(200).json(new ApiResponse(200, null, "Logout successful"));
// });

const logout = asyncHandler(async (req, res) => {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie("token", {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
  });
  res.status(200).json(new ApiResponse(200, null, "Logout successful"));
});

// Mocked endpoint to avoid breaking frontend Google Auth completely if it calls it
const googleAuth = asyncHandler(async (req, res) => {
  res
    .status(501)
    .json(
      new ApiResponse(
        501,
        null,
        "Google Auth is not implemented yet. Please use local login.",
      ),
    );
});

const getSession = asyncHandler(async (req, res) => {
  let token = req.cookies?.token;
  if (
    !token &&
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res
      .status(200)
      .json(new ApiResponse(200, { user: null }, "No active session"));
  }

  try {
    const decoded = verifyToken(token);
    const user = await authService.getUserProfile(decoded.userId);
    if (user.status === "blocked") {
      return res
        .status(200)
        .json(new ApiResponse(200, { user: null }, "Account blocked"));
    }
    res.status(200).json(new ApiResponse(200, { user }, "Session active"));
  } catch (error) {
    // Invalid or expired token
    return res
      .status(200)
      .json(new ApiResponse(200, { user: null }, "Session expired"));
  }
});

module.exports = {
  signup,
  login,
  getProfile,
  getSession,
  updateProfile,
  uploadAvatar,
  changePassword,
  logout,
  googleAuth,
};
