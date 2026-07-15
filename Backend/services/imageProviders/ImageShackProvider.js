// ---------------------------------------------------------------------------
// ImageShackProvider
// ---------------------------------------------------------------------------
// This integration was rewritten to reuse a PROVEN, WORKING implementation
// found in an older Laravel/PHP project of this same product
// (App\Services\Helpers\ImageShackHelper.php), instead of relying on the
// official v2 API spec document, which turned out to not match ImageShack's
// actual live behaviour closely enough to work in practice.
//
// ---------------------------------------------------------------------------
// WHAT WAS WRONG BEFORE (root cause of the "Missing capcha response" error)
// ---------------------------------------------------------------------------
//   The previous version of this file called the LOGIN endpoint at the wrong
//   host/path, with the wrong body encoding and field names:
//     WRONG (previous): POST https://api.imageshack.com/v2/user/login
//                        multipart/form-data body: api_key, user, password
//     RIGHT (proven)  : POST https://imageshack.com/rest_api/v2/user/login
//                        application/x-www-form-urlencoded body:
//                          username, password, api_key, set_cookies, remember_me
//   Hitting the wrong login surface with the wrong body shape is what caused
//   ImageShack's server to respond with error_code 2 / "Missing capcha
//   response" -- that response was a symptom of malformed requests to the
//   wrong endpoint, not a real CAPTCHA requirement on the account.
//
//   The previous version also required a successful login (auth_token)
//   before every UPLOAD, and sent upload requests with field names (`file`,
//   `api_key`, `auth_token`) that don't match what the real, working upload
//   flow uses at all.
//
// ---------------------------------------------------------------------------
// THE PROVEN PATTERN NOW REUSED HERE (verified from the working Laravel code)
// ---------------------------------------------------------------------------
//   * Upload (no login/auth_token needed at all):
//       POST https://api.imageshack.com/v2/images
//       multipart/form-data fields: `key` (the api key), `format=json`,
//       `fileupload` (binary), `public` ("yes"/"no"), `tags`.
//       Response: { result: { images: [ { direct_link, server, id,
//                  filesize, ... } ] } } -- `direct_link` is the field
//                  actually used for the stored public URL.
//   * Login (only needed for delete):
//       POST https://imageshack.com/rest_api/v2/user/login
//       application/x-www-form-urlencoded fields: username, password,
//       api_key, set_cookies=true, remember_me=true.
//       Response: { result: { auth_token, ... } }
//   * Delete (bulk, requires login first):
//       DELETE https://api.imageshack.com/v2/images
//       application/json body: { auth_token, api_key, ids: [...] }
//       Response: { success: true } on success.
//
// Every place this pattern is applied is marked:
//     >>> IMAGESHACK API INTEGRATION POINT (CORRECTED)
// ---------------------------------------------------------------------------

const BaseImageProvider = require("./BaseImageProvider");
const ApiError = require("../../utils/ApiError");
const env = require("../../config/env");

// Accepted image types / size cap kept consistent with config/media-storage.js
// so validation behaves identically no matter which provider is active.
const ALLOWED_MIME = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/webp",
  "application/octet-stream",
];
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

class ImageShackProvider extends BaseImageProvider {
  constructor() {
    super("imageshack", "ImageShack");

    // ---- Configuration structure (all sourced from environment variables) ----
    // The API key alone is sufficient to upload (confirmed by the proven
    // Laravel implementation). Login/auth_token is only needed for delete,
    // obtained via POST /rest_api/v2/user/login (username + password), or
    // supplied directly if the operator already has a long-lived token.
    this.apiKey = env.IMAGESHACK_API_KEY;
    this.authToken = env.IMAGESHACK_AUTH_TOKEN || null; // pre-obtained token, if any
    this.username = env.IMAGESHACK_USERNAME || null; // used to obtain auth_token via login
    this.password = env.IMAGESHACK_PASSWORD || null;
    this.uploadEndpoint = env.IMAGESHACK_UPLOAD_ENDPOINT;
    this.deleteEndpoint = env.IMAGESHACK_DELETE_ENDPOINT;
    // >>> IMAGESHACK API INTEGRATION POINT (CORRECTED):
    // Verified against a known-working Laravel/PHP implementation of this
    // same integration (ImageShackHelper::login()). The login endpoint is
    // NOT on the api.imageshack.com host used by upload/delete -- it is on
    // the plain imageshack.com host, at /rest_api/v2/user/login. Using the
    // wrong host/path (as this file previously did, deriving it from the
    // upload endpoint's api.imageshack.com host) is what caused ImageShack's
    // server to respond with "Missing capcha response" (error_code 2): that
    // response comes from hitting the wrong login surface, not from a real
    // CAPTCHA requirement on account login.
    this.loginEndpoint =
      env.IMAGESHACK_LOGIN_ENDPOINT || "https://imageshack.com/rest_api/v2/user/login";
    this.defaultPublic = env.IMAGESHACK_PUBLIC; // "yes" | "no"
    this.album = env.IMAGESHACK_ALBUM; // optional target album
    this.timeoutMs = 30000;

    // In-memory cache for a token obtained via login, so we don't log in on
    // every single upload. Cleared and retried once on an auth-failure error.
    this._sessionAuthToken = null;
  }

  /**
   * >>> IMAGESHACK API INTEGRATION POINT (CORRECTED):
   * The proven Laravel implementation's upload() only requires the api_key --
   * it never logs in or sends an auth_token for uploads. login()/auth_token
   * is only used there for delete(). Requiring username/password up front
   * (as this file previously did) blocked uploads that the real API accepts
   * with just an api_key, and was itself part of why the integration never
   * got a real upload to succeed. Delete still needs credentials to log in,
   * and that requirement is checked separately inside delete()/resolveAuthToken().
   */
  isConfigured() {
    return Boolean(this.apiKey);
  }

  /**
   * Resolve a usable auth_token: prefer an explicitly configured long-lived
   * token, otherwise log in with username/password and cache the result for
   * the lifetime of this process (or until a request reports it invalid).
   * @returns {Promise<string>}
   */
  async resolveAuthToken({ forceRelogin = false } = {}) {
    if (this.authToken) return this.authToken;
    if (!forceRelogin && this._sessionAuthToken) return this._sessionAuthToken;

    if (!this.username || !this.password) {
      throw new ApiError(
        503,
        "ImageShack authentication is not configured: no auth token and no username/password to log in with."
      );
    }

    // >>> IMAGESHACK API INTEGRATION POINT (CORRECTED):
    // Verified against the known-working Laravel implementation
    // (ImageShackHelper::login()), which builds this exact payload with
    // http_build_query() and sends it as a URL-encoded form body (NOT
    // multipart/form-data), with field name `username` (not `user`), plus
    // `set_cookies` and `remember_me`. The previous version of this file
    // sent a multipart FormData body with a `user` field to the wrong host
    // (see loginEndpoint above) -- that mismatch is what triggered
    // ImageShack's "Missing capcha response" error, not a genuine CAPTCHA
    // requirement on the account.
    const body = new URLSearchParams({
      username: this.username,
      password: this.password,
      api_key: this.apiKey,
      set_cookies: "true",
      remember_me: "true",
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    let response;
    try {
      response = await fetch(this.loginEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
        signal: controller.signal,
      });
    } catch (err) {
      throw new ApiError(502, "Could not reach ImageShack to authenticate (login request failed).");
    } finally {
      clearTimeout(timer);
    }

    const payload = await this.parseResponse(response);
    // >>> IMAGESHACK API INTEGRATION POINT: Login Model field path, per spec:
    // { success, result: { auth_token, user_id, email, username, ... } }
    const token = payload?.result?.auth_token;
    if (!token) {
      throw new ApiError(502, "ImageShack login did not return an auth_token.");
    }
    this._sessionAuthToken = token;
    return token;
  }

  /**
   * Provider-specific validation (type + size), layered on top of the shared
   * `validateFile()` from the base class.
   */
  validate(file) {
    this.validateFile(file);

    const mimetype = (file.mimetype || "").toLowerCase();
    if (mimetype && !ALLOWED_MIME.includes(mimetype)) {
      throw new ApiError(
        400,
        "The uploaded file format is not supported. Please upload an image (PNG, JPG, GIF, or WEBP)."
      );
    }
    if (file.size && file.size > MAX_BYTES) {
      throw new ApiError(400, "The uploaded file is too large. Maximum size is 5MB.");
    }
  }

  /**
   * Upload a single image to ImageShack and return its public URL.
   *
   * @param {import("./BaseImageProvider").UploadedFile} file
   * @param {import("./BaseImageProvider").UploadContext} context
   * @returns {Promise<import("./BaseImageProvider").UploadResult>}
   */
  async upload(file, context = {}) {
    this.validate(file);

    if (!this.isConfigured()) {
      // Clear, safe, operator-facing message. Do not leak internals.
      throw new ApiError(
        503,
        "ImageShack is selected as the active image provider but is not configured yet. " +
          "Add the ImageShack API key (IMAGESHACK_API_KEY), or switch the active provider " +
          "to Local Storage in the Admin Panel."
      );
    }

    // >>> IMAGESHACK API INTEGRATION POINT (CORRECTED):
    // The known-working Laravel implementation (ImageShackHelper::upload())
    // uploads WITHOUT an auth_token at all -- only the api_key (sent as
    // `key`, not `api_key`), `format=json`, `fileupload` (not `file`) for the
    // binary, `public`, and `tags`. Login/auth_token is only used there for
    // the DELETE flow, never for upload. The previous version of this file
    // required a login before every upload and sent the wrong field names --
    // reusing the proven pattern here instead of the unverified v2-spec
    // reading that broke the integration.
    const doUpload = async () => {
      const tags = `${context.folder || "general"}-` +
        new Date().toLocaleString("en-US", { year: "numeric", month: "long" }).replace(" ", "-") +
        "-day" + new Date().getDate();

      const form = new FormData();
      form.append("key", this.apiKey);
      form.append("format", "json");
      // BUG FIX: this previously inverted the setting (sent "no" when
      // IMAGESHACK_PUBLIC="yes"), which uploads every image as PRIVATE on
      // ImageShack. A private image's direct_link is not reliably viewable
      // via a plain <img src>, which is the exact "upload succeeds but the
      // picture never displays" symptom. Pass the configured value through
      // unmodified.
      form.append("public", this.defaultPublic === "no" ? "no" : "yes");
      form.append("tags", tags);
      if (this.album) form.append("album", this.album);
      form.append(
        "fileupload",
        new Blob([file.buffer], { type: file.mimetype || "application/octet-stream" }),
        file.originalname || "upload"
      );

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        return await fetch(this.uploadEndpoint, {
          method: "POST",
          body: form,
          signal: controller.signal,
        });
      } catch (err) {
        throw new ApiError(
          502,
          "Could not reach ImageShack to upload the image. Please try again shortly."
        );
      } finally {
        clearTimeout(timer);
      }
    };

    const response = await doUpload();

    // ---- Parse + validate the response ----------------------------------
    // Response shape confirmed from the working Laravel client:
    //   { result: { images: [ { direct_link, server, id, filesize, ... } ] } }
    const payload = await this.parseResponse(response);
    const url = this.extractUrlFromResponse(payload);
    if (!url) {
      throw new ApiError(
        502,
        "ImageShack did not return a usable image URL for the upload."
      );
    }

    return {
      url,
      provider: this.key,
      publicId: this.extractIdFromResponse(payload),
      filename: file.originalname,
    };
  }

  /**
   * Delete a previously uploaded image from ImageShack (best-effort).
   * @param {string} ref  The stored URL or the provider image id.
   */
  async delete(ref) {
    if (!ref) return { deleted: false };
    if (!this.isConfigured()) {
      // Nothing we can do without credentials; surface as a soft no-op so the
      // primary request flow is never blocked by a cleanup failure.
      return { deleted: false };
    }

    const id = this.deriveIdForDeletion(ref);
    if (!id) return { deleted: false };

    let authToken;
    try {
      authToken = await this.resolveAuthToken();
    } catch (err) {
      return { deleted: false };
    }

    // >>> IMAGESHACK API INTEGRATION POINT (CORRECTED):
    // Matches the proven Laravel implementation's deleteMultiple(): a DELETE
    // request to the plain /v2/images route with a JSON body containing
    // auth_token, api_key, and an `ids` array -- not a path-form single-id
    // DELETE with query params, which is what this file previously sent.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(this.deleteEndpoint, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          auth_token: authToken,
          api_key: this.apiKey,
          ids: [id],
        }),
        signal: controller.signal,
      });
      const payload = await response.json().catch(() => null);
      const deleted = response.ok && payload?.success === true;
      return { deleted };
    } catch (err) {
      // Best-effort: report failure but do not throw into the request flow.
      return { deleted: false };
    } finally {
      clearTimeout(timer);
    }
  }

  // --------------------------------------------------------------------------
  // Response helpers -- isolate every assumption about ImageShack's payload so
  // that adapting to the live schema is a one-method change.
  // --------------------------------------------------------------------------

  async parseResponse(response) {
    let payload;
    try {
      payload = await response.json();
    } catch (err) {
      payload = null;
    }

    if (!response.ok || payload?.success === false) {
      // Confirmed error shape (official v2 spec):
      //   { "success": false, "error": { "error_code": N, "error_message": "..." } }
      const nested = payload?.error;
      const apiMessage =
        (nested && (nested.error_message || nested.error_code)) ||
        payload?.error ||
        payload?.message ||
        `ImageShack responded with status ${response.status}.`;
      // 429 => rate limited (plan-dependent, not publicly documented).
      const status = response.status === 429 ? 429 : 502;
      throw new ApiError(status, `Image upload failed: ${apiMessage}`);
    }
    if (!payload) {
      throw new ApiError(502, "ImageShack returned an unexpected (non-JSON) response.");
    }
    return payload;
  }

  /**
   * Pull the public direct-link URL out of the response payload.
   *
   * Confirmed (official v2 spec): the Upload Model response is
   *   { success, result: { passed, failed, images: [ BasicImageModel ] } }
   * and BasicImageModel does not document a direct-link field.
   *
   * >>> IMAGESHACK API INTEGRATION POINT (ASSUMPTION #1, see file header):
   * 1) First check for any URL-shaped field the live response might actually
   *    contain -- some deployments/response variants of the Image Model do
   *    include `direct_link`/`link`/`url` alongside the documented fields.
   * 2) If none present, fall back to constructing the conventional ImageShack
   *    CDN URL from the documented server/bucket/filename fields. Confirm
   *    this pattern against a real response during runtime verification and
   *    adjust here if the live CDN host/path differs.
   */
  extractUrlFromResponse(payload) {
    if (!payload || typeof payload !== "object") return null;
    const image = payload?.result?.images?.[0];
    if (!image) return null;

    const directField =
      image.direct_link || image.link || image.url || null;
    if (directField) return directField;

    if (image.server != null && image.bucket != null && image.filename) {
      // >>> IMAGESHACK API INTEGRATION POINT: CDN URL pattern (ASSUMPTION #1).
      return `https://imagizer.imageshack.com/v2/${image.server}/${image.bucket}/${image.filename}`;
    }
    return null;
  }

  /**
   * Pull the provider-side image identifier used for later deletion.
   * Confirmed field per the official Basic Image Model: `id`.
   */
  extractIdFromResponse(payload) {
    if (!payload || typeof payload !== "object") return undefined;
    return payload?.result?.images?.[0]?.id || undefined;
  }

  /**
   * Turn a stored reference (URL or id) into the id ImageShack expects for
   * deletion. If only a URL is stored, we attempt to recover the id from it.
   * >>> IMAGESHACK API INTEGRATION POINT: id-from-URL derivation.
   */
  deriveIdForDeletion(ref) {
    if (!ref) return null;
    // If it's already an id (no scheme), use as-is.
    if (!/^https?:\/\//i.test(ref)) return ref;
    // Otherwise best-effort extract a slug/id from the URL path.
    try {
      const url = new URL(ref);
      const last = url.pathname.split("/").filter(Boolean).pop() || "";
      return last.replace(/\.[a-z0-9]+$/i, "") || null;
    } catch (err) {
      return null;
    }
  }
}

module.exports = ImageShackProvider;
