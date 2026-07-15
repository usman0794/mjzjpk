const { body } = require("express-validator");
const validateRequest = require("../middlewares/validateRequest");

const signupValidator = [
  body("fullName").trim().notEmpty().withMessage("Full name is required").isLength({ max: 80 }).escape(),
  body("email").trim().isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("gender").notEmpty().withMessage("Gender is required").isIn(["male", "female", "other"]).withMessage("Invalid gender"),
  body("phoneNumber").optional({ checkFalsy: true }).matches(/^\+[1-9]\d{6,14}$/).withMessage("Enter a valid international phone number"),
  validateRequest,
];

const loginValidator = [
  body("email").trim().isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
  validateRequest,
];

const changePasswordValidator = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword").isLength({ min: 6 }).withMessage("New password must be at least 6 characters"),
  body("confirmPassword").notEmpty().withMessage("Please confirm your new password")
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),
  validateRequest,
];

const updateProfileValidator = [
  body("fullName").optional().trim().isLength({ max: 80 }).escape(),
  body("username").optional().trim().isLength({ min: 3, max: 30 }).escape(),
  body("phoneNumber").optional({ checkFalsy: true }).matches(/^\+[1-9]\d{6,14}$/).withMessage("Enter a valid international phone number"),
  body("description").optional({ checkFalsy: true }).isLength({ min: 10, max: 300 }).escape(),
  validateRequest,
];

module.exports = { signupValidator, loginValidator, changePasswordValidator, updateProfileValidator };
