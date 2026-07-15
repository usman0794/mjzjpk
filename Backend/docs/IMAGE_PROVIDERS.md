# Image Provider Architecture (Local Storage + ImageShack)

This document describes the provider-based image storage system, how to operate
it, and exactly where to plug in real ImageShack credentials/endpoints later.

## Overview

All uploaded images (profile avatars and report evidence) now flow through a
**pluggable provider layer**. The rest of the app is unchanged: controllers
still persist a single URL string to MongoDB and return the same response
shapes. Only *where* the bytes are stored is now configurable.

```
request ──▶ multer (memoryStorage, buffers file)
        ──▶ processImageUploads middleware
                 └─ reads ACTIVE provider (Admin setting)
                 └─ provider.upload(file) ──▶ returns public URL
                 └─ sets file.url
        ──▶ controller persists file.url  (unchanged DB contract)
```

### Key components

| Concern | File |
| --- | --- |
| Provider interface (contract) | `services/imageProviders/BaseImageProvider.js` |
| Local disk provider | `services/imageProviders/LocalStorageProvider.js` |
| ImageShack provider | `services/imageProviders/ImageShackProvider.js` |
| Registry + selection logic | `services/imageProviders/index.js` |
| Active-provider setting (singleton model) | `models/ImageProviderSettings.js` |
| Settings service (read/update/resolve) | `services/imageProviderService.js` |
| Upload routing middleware | `middlewares/processImageUploads.js` |
| Admin API controller | `controllers/settingsController.js` |
| Admin API routes (admin-only) | `routes/v1/settings/index.js` |

## Switching providers (Admin Panel)

- **Frontend:** Admin ▸ Settings ▸ **Image Provider** (`/admin/settings/image-provider`).
- **API:**
  - `GET  /api/v1/settings/image-provider` → `{ activeProvider, providers: [{ key, label, configured }] }`
  - `PUT  /api/v1/settings/image-provider` body `{ "activeProvider": "local" | "imageshack" }`
- Only one provider is active at a time. The selected provider controls all new uploads immediately.

## Default provider

The default active provider is **ImageShack** (per spec), controlled by
`IMAGE_PROVIDER_DEFAULT` (defaults to `imageshack`) and the persisted singleton
setting. Because no ImageShack credentials ship with the project, ImageShack
reports itself as *not configured* and any upload returns a clear `503` telling
the operator to add credentials or switch to Local Storage. **This is
intentional** — no silent fallback, matching the "write as if credentials
existed" requirement.

> To run entirely on local storage until you obtain a key, open the Admin
> Image Provider page and select **Local Storage**.

## Adding a new provider later (extensibility)

1. Create `services/imageProviders/MyProvider.js` extending `BaseImageProvider`
   and implement `upload()` / `delete()` (and `isConfigured()` if it needs config).
2. Register it in `services/imageProviders/index.js` (`PROVIDERS` + `PROVIDER_KEYS`).
3. That's it — the model enum, Admin dropdown, and upload routing pick it up
   automatically. No controller/route changes needed.

---

## ImageShack API research

The official ImageShack API is **not published as an open, versioned reference**.
Programmatic access requires requesting a key through the official form:

- API key request (official): <https://imageshack.com/contact/api>

The historical documentation published by ImageShack lives on the Google Code
archive of their own project and is the basis for the values used in code:

- <https://code.google.com/archive/p/imageshackapi/wikis/ImageshackAPI.wiki>

### Documented behaviour (to confirm against a live key)

| Item | Value (documented) |
| --- | --- |
| **Authentication** | API key (`key` / `api_key`). Account-scoped actions (delete) also use an `auth_token`. |
| **Upload endpoint** | `POST https://api.imageshack.com/v2/images` (v2) or legacy `POST https://post.imageshack.us/upload_api.php` |
| **Delete endpoint** | `DELETE https://api.imageshack.com/v2/images` with `ids` |
| **Upload body** | `multipart/form-data`: `fileupload` (bytes), `key`/`api_key`, `format=json`, optional `public` (`yes`/`no`), `tags`, `album` |
| **Required headers** | multipart boundary (auto). Some plans may require `Authorization: Bearer <auth_token>` instead of a body field. |
| **Response format** | JSON. Direct link returned in the payload (exact field path must be confirmed with a real key). |
| **URL returned** | Direct image link (mapped in `extractUrlFromResponse`). |
| **Delete body** | `api_key`, `auth_token`, `ids`. |
| **Error responses** | JSON with an `error`/`message` field; mapped to `ApiError`. `429` treated as rate-limit. |
| **Rate limits** | Not publicly documented; depend on the plan attached to the issued key. |

### Where to add the real values later

Every assumption that depends on live API access is marked in
`ImageShackProvider.js` with:

```
>>> IMAGESHACK API INTEGRATION POINT
```

Those locations cover: credentials, request body/field names, required headers,
the upload/delete request shape, the success URL field path, the id field path,
and the error-response shape. Once you have a key, set the environment variables
below and adjust those clearly-marked spots only if ImageShack's live payload
differs from the documented shape. **No other application code needs to change.**

### Environment variables (see `.env.example`)

| Variable | Purpose | Default |
| --- | --- | --- |
| `IMAGE_PROVIDER_DEFAULT` | Default provider when no setting saved | `imageshack` |
| `IMAGESHACK_API_KEY` | ImageShack API key (**required to go live**) | *(empty)* |
| `IMAGESHACK_AUTH_TOKEN` | Account token for delete | *(empty)* |
| `IMAGESHACK_UPLOAD_ENDPOINT` | Upload URL | `https://api.imageshack.com/v2/images` |
| `IMAGESHACK_DELETE_ENDPOINT` | Delete URL | `https://api.imageshack.com/v2/images` |
| `IMAGESHACK_ALBUM` | Optional target album | *(empty)* |
| `IMAGESHACK_PUBLIC` | Default visibility (`yes`/`no`) | `yes` |
