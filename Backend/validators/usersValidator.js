const { body } = require("express-validator");
const validateRequest = require("../middlewares/validateRequest");

const PHONE_REGEX = /^\+[1-9]\d{6,14}$/;

const createUserValidator = [
  body("fullName")
    .if(body("name").not().exists())
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ max: 80 })
    .withMessage("Full name must be at most 80 characters"),
  body("name")
    .if(body("fullName").not().exists())
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ max: 80 })
    .withMessage("Full name must be at most 80 characters"),
  body("email").trim().notEmpty().withMessage("Email is required").isEmail().withMessage("Enter a valid email address").normalizeEmail(),
  body("password").optional({ checkFalsy: true }).isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("role").optional({ checkFalsy: true }).isIn(["user", "admin"]).withMessage("Invalid role"),
  body("status").optional({ checkFalsy: true }).isIn(["active", "blocked"]).withMessage("Invalid status"),
  body("phoneNumber").optional({ checkFalsy: true }).matches(PHONE_REGEX).withMessage("Enter a valid international phone number"),
  body("phone").optional({ checkFalsy: true }).matches(PHONE_REGEX).withMessage("Enter a valid international phone number"),
  body("gender").optional({ checkFalsy: true }).isIn(["male", "female", "other"]).withMessage("Invalid gender"),
  body("description").optional({ checkFalsy: true }).isLength({ max: 300 }).withMessage("Description must be at most 300 characters"),
  validateRequest,
];

const updateUserValidator = [
  body("fullName").optional({ checkFalsy: true }).trim().isLength({ max: 80 }).withMessage("Full name must be at most 80 characters"),
  body("name").optional({ checkFalsy: true }).trim().isLength({ max: 80 }).withMessage("Full name must be at most 80 characters"),
  body("email").optional({ checkFalsy: true }).trim().isEmail().withMessage("Enter a valid email address").normalizeEmail(),
  body("role").optional({ checkFalsy: true }).isIn(["user", "admin"]).withMessage("Invalid role"),
  body("status").optional({ checkFalsy: true }).isIn(["active", "blocked"]).withMessage("Invalid status"),
  body("phoneNumber").optional({ checkFalsy: true }).matches(PHONE_REGEX).withMessage("Enter a valid international phone number"),
  body("phone").optional({ checkFalsy: true }).matches(PHONE_REGEX).withMessage("Enter a valid international phone number"),
  body("gender").optional({ checkFalsy: true }).isIn(["male", "female", "other"]).withMessage("Invalid gender"),
  body("description").optional({ checkFalsy: true }).isLength({ max: 300 }).withMessage("Description must be at most 300 characters"),
  validateRequest,
];

module.exports = { createUserValidator, updateUserValidator };
