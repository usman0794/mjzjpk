const express = require("express");
const router = express.Router();
const usersController = require("../../../controllers/usersController");
const usersValidator = require("../../../validators/usersValidator");
const authenticate = require("../../../middlewares/authenticate");
const authorizeRole = require("../../../middlewares/authorizeRole");

router.use(authenticate, authorizeRole("admin"));

router.get("/", usersController.getAllUsers);
router.post("/", usersValidator.createUserValidator, usersController.createUser);
router.get("/:id", usersController.getUserById);
router.put("/:id", usersValidator.updateUserValidator, usersController.updateUser);
router.patch("/:id/toggle-block", usersController.toggleBlockStatus);
router.delete("/:id", usersController.deleteUser);

module.exports = router;
