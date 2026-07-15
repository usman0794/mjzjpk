const SupportSettings = require("../models/SupportSettings");
const SupportMessage = require("../models/SupportMessage");
const ApiError = require("../utils/ApiError");

const getSettings = async () => {
  let settings = await SupportSettings.findOne({ singletonKey: "support_settings" });
  if (!settings) {
    // Return safe default if not configured yet
    settings = await SupportSettings.create({
      companyName: "MjzjPk",
      supportEmail: "support@example.com",
      phoneNumbers: "+18001234567",
      supportDescription: "Welcome to the Official Support Center. Our dedicated support team is available around the clock to assist you with your inquiries, reports, and platform issues. Please do not hesitate to reach out to us through our official channels. Your security and peace of mind are our top priorities."
    });
  }
  return settings;
};

const SEND_MESSAGE_ALLOWED_FIELDS = ["fullName", "email", "phone", "subject", "message"];
const UPDATE_SETTINGS_ALLOWED_FIELDS = [
  "companyName", "supportEmail", "phoneNumbers", "whatsappNumber", "businessHours", "supportDescription"
];

const updateSettings = async (data) => {
  const safeData = {};
  UPDATE_SETTINGS_ALLOWED_FIELDS.forEach((field) => {
    if (data[field] !== undefined) safeData[field] = data[field];
  });

  let settings = await SupportSettings.findOne({ singletonKey: "support_settings" });
  if (!settings) {
    settings = await SupportSettings.create(safeData);
  } else {
    Object.assign(settings, safeData);
    await settings.save();
  }
  return settings;
};

const getMessages = async (query = {}, pagination = { page: 1, limit: 10 }) => {
  const { page, limit } = pagination;
  const skip = (page - 1) * limit;

  const messages = await SupportMessage.find(query)
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await SupportMessage.countDocuments(query);
  return { messages, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const sendMessage = async (data) => {
  const safeData = {};
  SEND_MESSAGE_ALLOWED_FIELDS.forEach((field) => {
    if (data[field] !== undefined) safeData[field] = data[field];
  });
  return await SupportMessage.create(safeData);
};

const markMessageAsRead = async (id) => {
  const message = await SupportMessage.findById(id);
  if (!message) throw new ApiError(404, "Message not found");
  
  message.status = "read";
  await message.save();
  return message;
};

const deleteMessage = async (id) => {
  const message = await SupportMessage.findByIdAndDelete(id);
  if (!message) throw new ApiError(404, "Message not found");
  return message;
};

module.exports = {
  getSettings,
  updateSettings,
  getMessages,
  sendMessage,
  markMessageAsRead,
  deleteMessage
};
