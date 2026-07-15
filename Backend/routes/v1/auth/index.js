const express = require("express");
const router = express.Router();
const authController = require("../../../controllers/authController");
const authValidator = require("../../../validators/authValidator");
const authenticate = require("../../../middlewares/authenticate");
const { loginLimiter } = require("../../../middlewares/rateLimiter");

// loginLimiter: 10 requests per minute per IP — applied only to login and
// signup so legitimate users are never rate-limited on other auth endpoints.
router.post("/signup", loginLimiter, authValidator.signupValidator, authController.signup);
router.post("/login", loginLimiter, authValidator.loginValidator, authController.login);
router.post("/logout", authController.logout);
router.post("/google", authController.googleAuth);

router.get("/profile", authenticate, authController.getProfile);
router.get("/session", authController.getSession);
router.put("/profile", authenticate, authValidator.updateProfileValidator, authController.updateProfile);
router.post("/avatar", authenticate, require("../../../middlewares/uploadMiddleware").uploadAvatar, authController.uploadAvatar);
router.put("/change-password", authenticate, loginLimiter, authValidator.changePasswordValidator, authController.changePassword);

module.exports = router;
