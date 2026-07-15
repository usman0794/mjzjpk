// ---------------------------------------------------------------------------
// LocalStorageProvider
// ---------------------------------------------------------------------------
// Wraps the ORIGINAL local-disk upload behaviour inside the new provider
// interface. It intentionally reproduces the exact same on-disk layout, the
// exact same generated filename scheme, and the exact same public URL format
// that the app used before this feature existed:
//
//     <protocol>://<host>/public/uploads/<folder>/<fieldname>-<ts>-<rand><ext>
//
// so that existing data, routes (`app.use("/public", express.static(...))`)
// and the frontend continue to work with zero changes.
// ---------------------------------------------------------------------------

const fs = require("fs");
const path = require("path");
const BaseImageProvider = require("./BaseImageProvider");
const ApiError = require("../../utils/ApiError");

// Resolve to Backend/public/uploads regardless of where this file lives.
const UPLOADS_ROOT = path.join(__dirname, "../../public/uploads");

class LocalStorageProvider extends BaseImageProvider {
  constructor() {
    super("local", "Local Storage");
  }

  /**
   * Local storage needs no external credentials, so it is always ready.
   */
  isConfigured() {
    return true;
  }

  /**
   * Build the same unique, path-traversal-safe filename multer produced before.
   * The stored name is always generated server-side (never taken from the
   * user-supplied path).
   */
  buildFilename(file) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname || "").toLowerCase();
    return `${file.fieldname}-${uniqueSuffix}${ext}`;
  }

  /** @inheritdoc */
  async upload(file, context = {}) {
    this.validateFile(file);

    const folder = context.folder || "reports";
    const req = context.req;
    const filename = this.buildFilename(file);

    const destDir = path.join(UPLOADS_ROOT, folder);
    const destPath = path.join(destDir, filename);

    try {
      // Ensure the target directory exists (the original diskStorage relied on
      // it existing; creating it here makes local uploads robust on a fresh
      // checkout without changing any behaviour).
      await fs.promises.mkdir(destDir, { recursive: true });
      await fs.promises.writeFile(destPath, file.buffer);
    } catch (err) {
      throw new ApiError(
        500,
        "Failed to save the uploaded image to local storage."
      );
    }

    // Build the identical absolute URL the controllers used to build inline.
    const base = req
      ? `${req.protocol}://${req.get("host")}`
      : "";
    const url = `${base}/public/uploads/${folder}/${filename}`;

    return {
      url,
      provider: this.key,
      publicId: `${folder}/${filename}`,
      filename,
    };
  }

  /**
   * Delete a locally stored file. Accepts either a full public URL or a
   * "<folder>/<filename>" publicId. Best-effort: silently ignores files that
   * are already gone.
   * @param {string} ref
   */
  async delete(ref) {
    if (!ref || typeof ref !== "string") return { deleted: false };

    // Extract the portion after "/public/uploads/" if a full URL was passed.
    let relative = ref;
    const marker = "/public/uploads/";
    const idx = ref.indexOf(marker);
    if (idx !== -1) {
      relative = ref.slice(idx + marker.length);
    }

    // Normalize and guard against path traversal escaping the uploads root.
    const target = path.normalize(path.join(UPLOADS_ROOT, relative));
    if (!target.startsWith(path.normalize(UPLOADS_ROOT))) {
      return { deleted: false };
    }

    try {
      await fs.promises.unlink(target);
      return { deleted: true };
    } catch (err) {
      if (err && err.code === "ENOENT") return { deleted: false };
      throw new ApiError(500, "Failed to delete the local image.");
    }
  }
}

module.exports = LocalStorageProvider;
