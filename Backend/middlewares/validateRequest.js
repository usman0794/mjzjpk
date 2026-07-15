const { validationResult } = require("express-validator");
const ApiError = require("../utils/ApiError");

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Extract first error message
    const errorMsg = errors.array()[0].msg;
    return next(new ApiError(400, errorMsg, errors.array()));
  }
  next();
};

module.exports = validateRequest;
