const Platform = require("../models/Platform");
const PlatformField = require("../models/PlatformField");
const ApiError = require("../utils/ApiError");
const escapeRegex = require("../utils/escapeRegex");

// Sensible default fields seeded for a platform so it is immediately usable in
// the report form. Keyed by lower-cased platform name; unknown platforms fall
// back to a small generic set. Admins can freely edit / add / remove these
// afterwards from the "Manage Fields" screen.
const DEFAULT_PLATFORM_FIELDS = {
  whatsapp: [
    { label: "WhatsApp Number", fieldKey: "whatsappNumber", type: "phone", required: true, placeholder: "e.g., 3001234567" },
    { label: "Profile Link", fieldKey: "profileLink", type: "url", required: false, placeholder: "https://wa.me/..." },
  ],
  facebook: [
    { label: "Facebook Username", fieldKey: "facebookUsername", type: "text", required: true, placeholder: "e.g., john.doe" },
    { label: "Profile Link", fieldKey: "profileLink", type: "url", required: true, placeholder: "https://facebook.com/..." },
    { label: "Page URL", fieldKey: "pageUrl", type: "url", required: false, placeholder: "https://facebook.com/page" },
  ],
  instagram: [
    { label: "Instagram Username", fieldKey: "instagramUsername", type: "text", required: true, placeholder: "e.g., @username" },
    { label: "Profile Link", fieldKey: "profileLink", type: "url", required: false, placeholder: "https://instagram.com/..." },
  ],
  twitter: [
    { label: "Twitter Username", fieldKey: "twitterUsername", type: "text", required: true, placeholder: "e.g., @username" },
    { label: "Profile Link", fieldKey: "profileLink", type: "url", required: false, placeholder: "https://twitter.com/..." },
  ],
  telegram: [
    { label: "Telegram Username", fieldKey: "telegramUsername", type: "text", required: true, placeholder: "e.g., @username" },
    { label: "Phone Number", fieldKey: "phoneNumber", type: "phone", required: false, placeholder: "Optional phone number" },
  ],
};

const GENERIC_DEFAULT_FIELDS = [
  { label: "Username / Account ID", fieldKey: "accountId", type: "text", required: true, placeholder: "Enter username or account ID" },
  { label: "Profile / Account Link", fieldKey: "profileLink", type: "url", required: false, placeholder: "https://..." },
];

const getDefaultFieldsForPlatform = (name = "") => {
  const key = String(name).toLowerCase().trim();
  if (DEFAULT_PLATFORM_FIELDS[key]) return DEFAULT_PLATFORM_FIELDS[key];
  if (key.includes("website") || key.includes("other")) {
    return [
      { label: "Website / Profile URL", fieldKey: "websiteUrl", type: "url", required: true, placeholder: "https://example.com" },
    ];
  }
  return GENERIC_DEFAULT_FIELDS;
};

const seedDefaultFieldsForPlatform = async (platform) => {
  const defs = getDefaultFieldsForPlatform(platform.name);
  if (!defs.length) return;
  await PlatformField.insertMany(
    defs.map((f, i) => ({ ...f, platformId: platform._id, displayOrder: i + 1 }))
  );
};

const getAllPlatforms = async (status) => {
  const query = {};
  if (status && status !== "all") {
    query.status = status;
  }
  const platforms = await Platform.find(query)
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();

  // Embed each platform's fields so the public report form (and admin
  // management screens) receive them in a single request.
  const platformIds = platforms.map((p) => p._id);
  const allFields = await PlatformField.find({ platformId: { $in: platformIds } })
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();

  const fieldsByPlatform = {};
  for (const field of allFields) {
    const key = String(field.platformId);
    if (!fieldsByPlatform[key]) fieldsByPlatform[key] = [];
    fieldsByPlatform[key].push(field);
  }

  return platforms.map((p) => ({
    ...p,
    fields: fieldsByPlatform[String(p._id)] || [],
  }));
};

const createPlatform = async (data) => {
  // Case-insensitive check
  const safeName = escapeRegex(data.name.trim());
  const exists = await Platform.findOne({ name: { $regex: new RegExp(`^${safeName}$`, "i") } });
  if (exists) {
    throw new ApiError(400, "Platform with this name already exists");
  }
  const platform = await Platform.create(data);
  // Seed sensible default fields so the new platform is immediately usable in
  // the report form without the admin adding every field manually.
  await seedDefaultFieldsForPlatform(platform);
  return platform;
};

const updatePlatform = async (id, data) => {
  if (data.name) {
    const safeName = escapeRegex(data.name.trim());
    const exists = await Platform.findOne({ name: { $regex: new RegExp(`^${safeName}$`, "i") }, _id: { $ne: id } });
    if (exists) {
      throw new ApiError(400, "Platform with this name already exists");
    }
  }
  const updated = await Platform.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!updated) {
    throw new ApiError(404, "Platform not found");
  }
  return updated;
};

const deletePlatform = async (id) => {
  // Guard against orphaning historical reports: if any report still
  // references this platform, deleting it would leave those reports with a
  // dangling reference that silently populates as null forever.
  const Report = require("../models/Report");
  const inUse = await Report.exists({ platform: id });
  if (inUse) {
    throw new ApiError(
      409,
      "This platform is used by existing reports and cannot be deleted. Deactivate it instead."
    );
  }

  const deleted = await Platform.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, "Platform not found");
  }
  // also delete associated fields
  await PlatformField.deleteMany({ platformId: id });
  return deleted;
};

const toggleStatus = async (id) => {
  const platform = await Platform.findById(id);
  if (!platform) {
    throw new ApiError(404, "Platform not found");
  }
  platform.status = platform.status === "active" ? "inactive" : "active";
  await platform.save();
  return platform;
};

// --- Platform Fields ---

const getPlatformFields = async (platformId) => {
  return await PlatformField.find({ platformId }).sort({ displayOrder: 1, createdAt: 1 });
};

const createPlatformField = async (platformId, data) => {
  const platform = await Platform.findById(platformId);
  if (!platform) throw new ApiError(404, "Platform not found");

  const exists = await PlatformField.findOne({ platformId, fieldKey: data.fieldKey });
  if (exists) {
    throw new ApiError(400, "Field key must be unique for this platform");
  }
  // Auto-assign a display order when none is provided so new fields append to
  // the end instead of clustering at 0.
  if (!data.displayOrder) {
    const count = await PlatformField.countDocuments({ platformId });
    data = { ...data, displayOrder: count + 1 };
  }
  return await PlatformField.create({ ...data, platformId });
};

const updatePlatformField = async (fieldId, data) => {
  if (data.fieldKey) {
    const field = await PlatformField.findById(fieldId);
    if (!field) throw new ApiError(404, "Platform field not found");
    const exists = await PlatformField.findOne({ platformId: field.platformId, fieldKey: data.fieldKey, _id: { $ne: fieldId } });
    if (exists) {
      throw new ApiError(400, "Field key must be unique for this platform");
    }
  }
  const updated = await PlatformField.findByIdAndUpdate(fieldId, data, { new: true, runValidators: true });
  if (!updated) {
    throw new ApiError(404, "Platform field not found");
  }
  return updated;
};

const deletePlatformField = async (fieldId) => {
  const deleted = await PlatformField.findByIdAndDelete(fieldId);
  if (!deleted) throw new ApiError(404, "Platform field not found");
  return deleted;
};

const toggleFieldStatus = async (fieldId) => {
  const field = await PlatformField.findById(fieldId);
  if (!field) throw new ApiError(404, "Platform field not found");
  field.status = field.status === "active" ? "inactive" : "active";
  await field.save();
  return field;
};

module.exports = {
  getAllPlatforms,
  getDefaultFieldsForPlatform,
  seedDefaultFieldsForPlatform,
  createPlatform,
  updatePlatform,
  deletePlatform,
  toggleStatus,
  getPlatformFields,
  createPlatformField,
  updatePlatformField,
  deletePlatformField,
  toggleFieldStatus,
};
