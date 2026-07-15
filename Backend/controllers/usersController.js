const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const usersService = require("../services/usersService");

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await usersService.getAllUsers(req.query);
  res.status(200).json(new ApiResponse(200, users, "Users fetched successfully"));
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await usersService.getUserById(req.params.id);
  res.status(200).json(new ApiResponse(200, user, "User fetched successfully"));
});

const toggleBlockStatus = asyncHandler(async (req, res) => {
  const user = await usersService.toggleBlockStatus(req.params.id);
  res.status(200).json(new ApiResponse(200, user, `User ${user.status} successfully`));
});

const deleteUser = asyncHandler(async (req, res) => {
  await usersService.deleteUser(req.params.id);
  res.status(200).json(new ApiResponse(200, null, "User deleted successfully"));
});

const createUser = asyncHandler(async (req, res) => {
  const user = await usersService.createUser(req.body);
  res.status(201).json(new ApiResponse(201, user, "User created successfully"));
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await usersService.updateUser(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, user, "User updated successfully"));
});

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  toggleBlockStatus,
  deleteUser,
};
