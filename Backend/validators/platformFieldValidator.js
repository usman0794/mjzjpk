const { body } = require("express-validator");
const validateRequest = require("../middlewares/validateRequest");

const FIELD_TYPES = [
  "text", "number", "email", "url", "phone", "textarea",
  "date", "select", "country-code", "checkbox", "radio"
];

const createPlatformFieldValidator = [
  body("label").trim().notEmpty().withMessage("Label is required").isLength({ max: 80 }),
  body("fieldKey").trim().notEmpty().withMessage("Field key is required"),
  body("type").isIn(FIELD_TYPES).withMessage("Invalid field type"),
  body("placeholder").optional({ checkFalsy: true }).isString(),
  body("required").optional().isBoolean(),
  body("options")
    .optional({ checkFalsy: true })
    .custom((value) => Array.isArray(value) || typeof value === "string")
    .withMessage("Options must be an array or comma-separated string"),
  body("validationRules").optional({ checkFalsy: true }).isString(),
  validateRequest,
];

const updatePlatformFieldValidator = [
  body("label").optional().trim().notEmpty().isLength({ max: 80 }),
  body("fieldKey").optional().trim().notEmpty(),
  body("type").optional().isIn(FIELD_TYPES),
  body("placeholder").optional({ checkFalsy: true }).isString(),
  body("required").optional().isBoolean(),
  body("options")
    .optional({ checkFalsy: true })
    .custom((value) => Array.isArray(value) || typeof value === "string")
    .withMessage("Options must be an array or comma-separated string"),
  body("validationRules").optional({ checkFalsy: true }).isString(),
  validateRequest,
];

module.exports = {
  createPlatformFieldValidator,
  updatePlatformFieldValidator,
};
