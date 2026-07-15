const express = require("express");
const router = express.Router();

// Route modules will be imported here
const authRoutes = require("./auth");
const usersRoutes = require("./users");
const incidentTypesRoutes = require("./incident-types");
const rolesRoutes = require("./roles");
const platformsRoutes = require("./platforms");
const reportsRoutes = require("./reports");
const supportRoutes = require("./support");
const notificationsRoutes = require("./notifications");
const dashboardRoutes = require("./dashboard");
const settingsRoutes = require("./settings");
const publicRoutes = require("./public");

// Mount routes
router.use("/public", publicRoutes);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/incident-types", incidentTypesRoutes);
router.use("/roles", rolesRoutes);
router.use("/platforms", platformsRoutes);
router.use("/reports", reportsRoutes);
router.use("/support", supportRoutes);
router.use("/notifications", notificationsRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/settings", settingsRoutes);

module.exports = router;