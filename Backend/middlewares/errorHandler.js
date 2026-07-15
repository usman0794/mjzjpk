const ApiError = require("../utils/ApiError");
const mongoose = require("mongoose");
const multer = require("multer");

// Centralized error handler.
// - Logs full technical detail on the server only (for developers).
// - Returns a safe, consistently-shaped, user-friendly payload to clients.
// - Never exposes stack traces, Mongoose/Mongo internals, or raw messages.
const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = "Something went wrong. Please try again.";
  let errors = [];

  if (err instanceof ApiError) {
    // Operational errors we raised on purpose already carry safe messages.
    statusCode = err.statusCode || 500;
    message = err.message;
    errors = Array.isArray(err.errors)
      ? err.errors.map((e) =>
          typeof e === "string" ? e : e && (e.msg || e.message) ? e.msg || e.message : "Invalid value"
        )
      : [];
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = "Please check the submitted details and try again.";
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = "The requested resource could not be found.";
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === "LIMIT_FILE_SIZE") {
      message = "The uploaded file is too large. Maximum size is 5MB.";
    } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
      message = "Too many files were uploaded or an unexpected file was provided.";
    } else {
      message = "There was a problem with the uploaded file. Please try again.";
    }
  } else if (err && err.code === 11000) {
    statusCode = 409;
    message = "This record already exists.";
  }

  // Server-side logging only. This is intentionally kept so developers retain
  // full diagnostics; it is never sent to the client.
  // eslint-disable-next-line no-console
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);

  res.status(statusCode).json({
    statusCode,
    success: false,
    message,
    errors,
    data: null,
  });
};

module.exports = errorHandler;
