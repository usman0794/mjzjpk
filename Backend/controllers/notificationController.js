const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const notificationService = require("../services/notificationService");

const getAll = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;

  const data = await notificationService.getAllForUser(req.user._id, { page, limit });
  res.status(200).json(new ApiResponse(200, data, "Notifications fetched"));
});

const create = asyncHandler(async (req, res) => {
  // Can be called by admin or internally
  const notif = await notificationService.createNotification(req.body.userId, req.body.title, req.body.message);
  res.status(201).json(new ApiResponse(201, notif, "Notification created"));
});

const markAsRead = asyncHandler(async (req, res) => {
  const notif = await notificationService.markAsRead(req.params.id, req.user._id);
  res.status(200).json(new ApiResponse(200, notif, "Marked as read"));
});

const deleteNotification = asyncHandler(async (req, res) => {
  await notificationService.deleteNotification(req.params.id, req.user._id);
  res.status(200).json(new ApiResponse(200, null, "Deleted successfully"));
});

module.exports = {
  getAll,
  create,
  markAsRead,
  deleteNotification
};
