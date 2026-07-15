const Notification = require("../models/Notification");
const ApiError = require("../utils/ApiError");

const getAllForUser = async (userId, pagination = { page: 1, limit: 20 }) => {
  const { page, limit } = pagination;
  const skip = (page - 1) * limit;

  const notifications = await Notification.find({ user: userId })
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Notification.countDocuments({ user: userId });
  const unreadCount = await Notification.countDocuments({ user: userId, isRead: false });
  return { notifications, total, unreadCount, page, limit, totalPages: Math.ceil(total / limit) };
};

const createNotification = async (userId, title, message, reportId = null, type = "system") => {
  const existing = await Notification.findOne({
    user: userId,
    report: reportId || null,
    title,
    message,
    type,
  });

  if (existing) return existing;
  return await Notification.create({ user: userId, title, message, report: reportId, type });
};

const markAsRead = async (id, userId) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: id, user: userId },
    { isRead: true },
    { new: true }
  );
  if (!notif) throw new ApiError(404, "Notification not found");
  return notif;
};

const deleteNotification = async (id, userId) => {
  const notif = await Notification.findOneAndDelete({ _id: id, user: userId });
  if (!notif) throw new ApiError(404, "Notification not found");
  return notif;
};

module.exports = {
  getAllForUser,
  createNotification,
  markAsRead,
  deleteNotification
};
