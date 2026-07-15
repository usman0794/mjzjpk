const express = require("express");
const router = express.Router();
const platformController = require("../../../controllers/platformController");
const platformValidator = require("../../../validators/platformValidator");
const platformFieldValidator = require("../../../validators/platformFieldValidator");
const authenticate = require("../../../middlewares/authenticate");
const authorizeRole = require("../../../middlewares/authorizeRole");

// Public routes (or authenticated for user form)
router.get("/", platformController.getAllPlatforms);
router.get("/:platformId/fields", platformController.getPlatformFields);

// Admin only
router.use(authenticate, authorizeRole("admin"));

// Platform Routes
router.post("/", platformValidator.createPlatformValidator, platformController.createPlatform);
router.put("/:id", platformValidator.updatePlatformValidator, platformController.updatePlatform);
router.patch("/:id/toggle-status", platformController.toggleStatus);
router.delete("/:id", platformController.deletePlatform);

// Platform Field Routes
router.post("/:platformId/fields", platformFieldValidator.createPlatformFieldValidator, platformController.createPlatformField);
router.put("/fields/:fieldId", platformFieldValidator.updatePlatformFieldValidator, platformController.updatePlatformField);
router.patch("/fields/:fieldId/toggle-status", platformController.toggleFieldStatus);
router.delete("/fields/:fieldId", platformController.deletePlatformField);

module.exports = router;
