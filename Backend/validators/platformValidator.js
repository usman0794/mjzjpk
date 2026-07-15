const { body } = require("express-validator");
const validateRequest = require("../middlewares/validateRequest");

const createPlatformValidator = [
  body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 50 }),
  body("icon").optional({ checkFalsy: true }).isString(),
  body("description").optional({ checkFalsy: true }).isLength({ max: 200 }),
  body("status").optional().isIn(["active", "inactive"]),
  validateRequest,
];

const updatePlatformValidator = [
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty").isLength({ max: 50 }),
  body("icon").optional({ checkFalsy: true }).isString(),
  body("description").optional({ checkFalsy: true }).isLength({ max: 200 }),
  body("status").optional().isIn(["active", "inactive"]),
  validateRequest,
];

module.exports = {
  createPlatformValidator,
  updatePlatformValidator,
};
