const express = require("express");
const router = express.Router();
const supportController = require("../../../controllers/supportController");
const { sendMessageValidator, updateSettingsValidator } = require("../../../validators/supportValidator");
const authenticate = require("../../../middlewares/authenticate");
const authorizeRole = require("../../../middlewares/authorizeRole");
const { createRateLimiter } = require("../../../middlewares/rateLimiter");

// Limit unauthenticated contact-form submissions to curb spam/abuse.
const contactLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: "Too many messages sent. Please try again later.",
});

// Public endpoints (users fetching support contact info, or sending messages)
router.get("/settings", supportController.getSettings);
router.post("/messages", contactLimiter, sendMessageValidator, supportController.sendMessage);

// Admin only
router.use(authenticate, authorizeRole("admin"));

router.put("/settings", updateSettingsValidator, supportController.updateSettings);
router.get("/messages", supportController.getMessages);
router.patch("/messages/:id/read", supportController.markMessageAsRead);
router.delete("/messages/:id", supportController.deleteMessage);

module.exports = router;
