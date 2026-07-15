const express = require("express");
const router = express.Router();
const notificationController = require("../../../controllers/notificationController");
const { createNotificationValidator } = require("../../../validators/notificationValidator");
const authenticate = require("../../../middlewares/authenticate");
const authorizeRole = require("../../../middlewares/authorizeRole");

router.use(authenticate);

router.get("/", notificationController.getAll);
router.patch("/:id/read", notificationController.markAsRead);
router.delete("/:id", notificationController.deleteNotification);

// Admin
router.post("/", authorizeRole("admin"), createNotificationValidator, notificationController.create);

module.exports = router;
