const express = require("express");
const router = express.Router();
const settingsController = require("../../../controllers/settingsController");
const authenticate = require("../../../middlewares/authenticate");
const authorizeRole = require("../../../middlewares/authorizeRole");

// All settings endpoints are admin-only. Selecting the active image provider
// controls where every newly uploaded image is stored, so it must never be
// reachable by regular users.
router.use(authenticate, authorizeRole("admin"));

router.get("/image-provider", settingsController.getImageProvider);
router.put("/image-provider", settingsController.updateImageProvider);

module.exports = router;
