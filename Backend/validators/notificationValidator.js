const { body } = require("express-validator");
const validateRequest = require("../middlewares/validateRequest");

const createNotificationValidator = [
  body("userId").notEmpty().withMessage("Recipient user is required.").isMongoId().withMessage("Invalid user ID."),
  body("title").trim().notEmpty().withMessage("Title is required.").isLength({ max: 120 }).withMessage("Title must be at most 120 characters."),
  body("message").trim().notEmpty().withMessage("Message is required.").isLength({ max: 1000 }).withMessage("Message must be at most 1000 characters."),
  validateRequest,
];

module.exports = { createNotificationValidator };
