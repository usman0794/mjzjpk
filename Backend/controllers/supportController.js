const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const supportService = require("../services/supportService");

const getSettings = asyncHandler(async (req, res) => {
  const settings = await supportService.getSettings();
  res.status(200).json(new ApiResponse(200, settings, "Support settings fetched successfully"));
});

const updateSettings = asyncHandler(async (req, res) => {
  const settings = await supportService.updateSettings(req.body);
  res.status(200).json(new ApiResponse(200, settings, "Support settings updated successfully"));
});

const getMessages = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  
  const query = {};
  if (req.query.status) query.status = req.query.status;
  
  const data = await supportService.getMessages(query, { page, limit });
  res.status(200).json(new ApiResponse(200, data, "Messages fetched successfully"));
});

const sendMessage = asyncHandler(async (req, res) => {
  const message = await supportService.sendMessage(req.body);
  res.status(201).json(new ApiResponse(201, message, "Message sent successfully"));
});

const markMessageAsRead = asyncHandler(async (req, res) => {
  const message = await supportService.markMessageAsRead(req.params.id);
  res.status(200).json(new ApiResponse(200, message, "Message marked as read"));
});

const deleteMessage = asyncHandler(async (req, res) => {
  await supportService.deleteMessage(req.params.id);
  res.status(200).json(new ApiResponse(200, null, "Message deleted successfully"));
});

module.exports = {
  getSettings,
  updateSettings,
  getMessages,
  sendMessage,
  markMessageAsRead,
  deleteMessage
};
