const { body } = require("express-validator");
const validateRequest = require("../middlewares/validateRequest");

const sendMessageValidator = [
  body("fullName").trim().notEmpty().withMessage("Full name is required.").isLength({ max: 80 }).withMessage("Full name must be at most 80 characters."),
  body("email").trim().notEmpty().withMessage("Email address is required.").isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
  body("phone").trim().notEmpty().withMessage("Phone number is required.").matches(/^\+[1-9]\d{6,14}$/).withMessage("Enter a valid international phone number."),
  body("subject").trim().notEmpty().withMessage("Subject is required.").isLength({ max: 150 }).withMessage("Subject must be at most 150 characters."),
  body("message").trim().notEmpty().withMessage("Message is required.").isLength({ max: 1000 }).withMessage("Message must be at most 1000 characters."),
  validateRequest,
];

const updateSettingsValidator = [
  body("companyName").optional({ checkFalsy: true }).trim().isLength({ max: 120 }).withMessage("Company name must be at most 120 characters."),
  body("supportEmail").optional({ checkFalsy: true }).trim().isEmail().withMessage("Enter a valid support email address.").normalizeEmail(),
  body("phoneNumbers").optional({ checkFalsy: true }).trim().notEmpty().withMessage("Phone numbers cannot be empty."),
  body("whatsappNumber").optional({ checkFalsy: true }).trim(),
  body("businessHours").optional({ checkFalsy: true }).trim().isLength({ max: 120 }).withMessage("Business hours must be at most 120 characters."),
  body("supportDescription").optional({ checkFalsy: true }).trim().isLength({ max: 500 }).withMessage("Support description must be at most 500 characters."),
  validateRequest,
];

module.exports = { sendMessageValidator, updateSettingsValidator };
