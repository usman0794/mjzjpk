// ---------------------------------------------------------------------------
// BaseImageProvider
// ---------------------------------------------------------------------------
// The provider interface that every image storage backend MUST implement.
//
// This is deliberately a small, stable contract. The rest of the application
// (controllers, services, models) never talks to a concrete provider -- it
// only ever receives the URL string returned by `upload()`. That is what keeps
// the storage backend swappable without touching business logic.
//
// To add a NEW provider in the future (e.g. S3, Cloudinary, ImgBB):
//   1. Create a new class in this folder that `extends BaseImageProvider`.
//   2. Implement `upload()`, `delete()` and (optionally) `isConfigured()`.
//   3. Register it in `./index.js` under a unique key.
//   4. Add the key to the allowed values in `models/ImageProviderSettings.js`.
// No changes to controllers, routes or models are required.
// ---------------------------------------------------------------------------

const ApiError = require("../../utils/ApiError");

/**
 * @typedef {Object} UploadedFile
 * @property {Buffer} buffer        Raw file bytes (multer memoryStorage).
 * @property {string} originalname  Original client filename.
 * @property {string} mimetype      Detected MIME type.
 * @property {string} fieldname     Form field the file came from.
 * @property {number} size          File size in bytes.
 */

/**
 * @typedef {Object} UploadContext
 * @property {string} folder            Logical folder / category (e.g. "avatars", "reports").
 * @property {import("express").Request} [req]  The current request (used by the
 *                                              Local provider to build an absolute URL).
 */

/**
 * @typedef {Object} UploadResult
 * @property {string} url        Public URL of the stored image. THIS is what gets
 *                               persisted in the database (unchanged contract).
 * @property {string} provider   Provider key that handled the upload.
 * @property {string} [publicId] Provider-specific identifier used for deletion.
 * @property {string} [filename] Stored filename (when applicable).
 */

class BaseImageProvider {
  /**
   * @param {string} key   Unique provider key (e.g. "local", "imageshack").
   * @param {string} label Human-readable label shown in the Admin Panel.
   */
  constructor(key, label) {
    this.key = key;
    this.label = label;
  }

  /**
   * Whether this provider has everything it needs to operate (credentials,
   * endpoints, etc.). Providers that need no configuration return true.
   * @returns {boolean}
   */
  isConfigured() {
    return true;
  }

  /**
   * Shared, provider-agnostic file validation. Concrete providers may call this
   * from their own `upload()` before doing any network / disk work.
   * @param {UploadedFile} file
   */
  validateFile(file) {
    if (!file || !file.buffer) {
      throw new ApiError(400, "No image file was provided for upload.");
    }
    if (!Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
      throw new ApiError(400, "The uploaded image is empty or unreadable.");
    }
  }

  /**
   * Persist a single file and return its public URL.
   * @abstract
   * @param {UploadedFile} _file
   * @param {UploadContext} _context
   * @returns {Promise<UploadResult>}
   */
  // eslint-disable-next-line no-unused-vars
  async upload(_file, _context) {
    throw new ApiError(
      500,
      `Provider "${this.key}" does not implement upload().`
    );
  }

  /**
   * Remove a previously uploaded image. Deletion is best-effort by design: a
   * failure to delete a remote/local asset must never break the primary
   * request flow, so callers typically ignore rejections. Implementations
   * should still throw on hard errors so callers can log them.
   * @abstract
   * @param {string} _ref  The stored URL or publicId to delete.
   * @returns {Promise<{ deleted: boolean }>}
   */
  // eslint-disable-next-line no-unused-vars
  async delete(_ref) {
    throw new ApiError(
      500,
      `Provider "${this.key}" does not implement delete().`
    );
  }
}

module.exports = BaseImageProvider;
