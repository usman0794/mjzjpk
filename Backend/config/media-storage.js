const multer = require("multer");
const path = require("path");
const ApiError = require("../utils/ApiError");

// Files are now buffered IN MEMORY instead of being written straight to disk.
// This is the key change that enables the provider-based storage architecture:
// once a file is in memory, the active image provider (Local, ImageShack, ...)
// decides where it is actually persisted (see middlewares/processImageUploads.js
// and services/imageProviders/*). The Local provider reproduces the exact same
// on-disk layout, filename scheme and public URL as before, so behaviour is
// unchanged when Local Storage is the active provider.
const storage = multer.memoryStorage();

// Accept common image uploads even when the browser reports a generic or
// missing MIME type. We still gate the request to real image extensions so the
// storage path remains safe while avoiding false negatives from form-data.
const ALLOWED_MIME = ["image/png", "image/jpeg", "image/gif", "image/webp", "application/octet-stream", "image/jpg"];
const ALLOWED_EXT = [".png", ".jpg", ".jpeg", ".gif", ".webp"];

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || "").toLowerCase();
  const mimetype = (file.mimetype || "").toLowerCase();
  const isAllowedMime = ALLOWED_MIME.includes(mimetype);
  const isAllowedExt = ALLOWED_EXT.includes(ext);

  if (isAllowedExt && (!mimetype || isAllowedMime)) {
    return cb(null, true);
  }
  return cb(
    new ApiError(
      400,
      "The uploaded file format is not supported. Please upload an image (PNG, JPG, GIF, or WEBP)."
    ),
    false
  );
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

module.exports = upload;
