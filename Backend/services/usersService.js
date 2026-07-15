const User = require("../models/User");
const ApiError = require("../utils/ApiError");

const getAllUsers = async (filters = {}) => {
  const query = {};
  if (filters.status && filters.status !== "all") {
    query.status = filters.status;
  }
  return await User.find(query).select("-password").sort({ updatedAt: -1 });
};

const getUserById = async (userId) => {
  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user;
};

const toggleBlockStatus = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  if (user.role === "admin") {
    throw new ApiError(400, "Cannot block an admin user");
  }

  user.status = user.status === "active" ? "blocked" : "active";
  await user.save();
  return user;
};

const deleteUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  if (user.role === "admin") {
    throw new ApiError(400, "Cannot delete an admin user");
  }

  // Guard against orphaning report data: Report.submittedBy is a required
  // reference, and report detail/ownership checks assume it always resolves
  // to a real user. Deleting a user with existing reports would leave those
  // reports with a dangling reference (populate() returns null), which
  // crashes the ownership check in reportService.getReportById. Block
  // instead of hard-deleting.
  const ReportModel = require("../models/Report");
  const hasReports = await ReportModel.exists({ submittedBy: userId });
  if (hasReports) {
    throw new ApiError(
      409,
      "This user has submitted reports and cannot be deleted. Block the account instead."
    );
  }

  await User.deleteOne({ _id: userId });
};

const normalizeRole = (role) => {
  if (!role) return undefined;
  return String(role).toLowerCase() === "admin" ? "admin" : "user";
};

const normalizeStatus = (status) => {
  if (!status) return undefined;
  return String(status).toLowerCase() === "blocked" ? "blocked" : "active";
};

const createUser = async (data) => {
  const email = String(data.email || "").toLowerCase().trim();
  if (!email) throw new ApiError(400, "Email is required");
  if (!(data.fullName || data.name)) throw new ApiError(400, "Full name is required");
  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(400, "A user with this email already exists");
  const user = await User.create({
    fullName: data.fullName || data.name,
    email,
    password: data.password || (Math.random().toString(36).slice(2) + "Aa1!"),
    role: normalizeRole(data.role) || "user",
    status: normalizeStatus(data.status) || "active",
    authProvider: "local",
  });
  const created = user.toObject();
  delete created.password;
  return created;
};

const updateUser = async (userId, data) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  if (data.fullName || data.name) user.fullName = data.fullName || data.name;
  if (data.email) user.email = String(data.email).toLowerCase().trim();
  if (data.role) user.role = normalizeRole(data.role);
  if (data.status) user.status = normalizeStatus(data.status);
  if (data.phoneNumber !== undefined) user.phoneNumber = data.phoneNumber;
  else if (data.phone !== undefined) user.phoneNumber = data.phone;
  if (data.gender !== undefined) user.gender = data.gender;
  if (data.description !== undefined) user.description = data.description;
  await user.save();
  const updated = user.toObject();
  delete updated.password;
  return updated;
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  toggleBlockStatus,
  deleteUser,
};
