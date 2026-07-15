// ---------------------------------------------------------------------------
// processImageUploads
// ---------------------------------------------------------------------------
// Runs immediately AFTER multer (which now buffers files in memory) and BEFORE
// the controller. It implements the provider-agnostic upload flow:
//
//   1. Read the currently active provider (Admin Panel setting).
//   2. Route each uploaded file to that provider.
//   3. Receive the uploaded image URL from the provider.
//   4. Attach that URL onto the file object as `file.url`.
//
// Controllers then simply read `file.url` and persist it -- exactly the same
// string contract as before -- so they no longer need to know (or care) which
// provider handled the upload.
//
// The folder/category is derived from the form field name, preserving the
// original behaviour: avatars go to "avatars", everything else to "reports".
// ---------------------------------------------------------------------------

const asyncHandler = require("../utils/asyncHandler");
const imageProviderService = require("../services/imageProviderService");

/**
 * Collect every uploaded file into a flat array, regardless of whether multer
 * used .single() (req.file), .array() (req.files as array) or .fields()
 * (req.files as an object of arrays).
 */
const collectFiles = (req) => {
  const files = [];
  if (req.file) files.push(req.file);
  if (Array.isArray(req.files)) {
    files.push(...req.files);
  } else if (req.files && typeof req.files === "object") {
    Object.values(req.files).forEach((group) => {
      if (Array.isArray(group)) files.push(...group);
    });
  }
  return files;
};

// Preserves the original destination logic from config/media-storage.js.
const folderForField = (fieldname) => (fieldname === "avatar" ? "avatars" : "reports");

const processImageUploads = asyncHandler(async (req, res, next) => {
  const files = collectFiles(req);

  // No files on this request -> nothing to do (keeps text-only updates working).
  if (files.length === 0) return next();

  const provider = await imageProviderService.getActiveProvider();

  // Upload sequentially to keep memory/pressure predictable and to surface the
  // first meaningful error clearly. (Volumes here are tiny: max 5 files.)
  for (const file of files) {
    const folder = folderForField(file.fieldname);
    const result = await provider.upload(file, { folder, req });

    // The one piece of state controllers consume. Extra fields are attached for
    // observability / future use but are optional.
    file.url = result.url;
    file.storageProvider = result.provider;
    file.publicId = result.publicId;
    // Keep a `filename` alias so any legacy reference still resolves.
    if (result.filename && !file.filename) file.filename = result.filename;
  }

  return next();
});

module.exports = processImageUploads;
