const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const { generateToken } = require("./tokenService");
const imageProviderService = require("./imageProviderService");

const registerUser = async (userData) => {
  const { fullName, email, password, gender, phoneNumber } = userData;

  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new ApiError(400, "User already exists");
  }

  const baseUsername = fullName.toLowerCase().replace(/[^a-z0-9]/g, '');
  const username = baseUsername + Math.floor(1000 + Math.random() * 9000);

  const user = await User.create({
    fullName,
    email,
    password,
    gender,
    phoneNumber,
    username
  });

  const token = generateToken(user._id, user.role);

  return {
    user: {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
      username: user.username,
      phoneNumber: user.phoneNumber,
      gender: user.gender,
      description: user.description,
      avatar: user.avatar,
    },
    token,
  };
};

const loginUser = async (email, password) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (user.status === "blocked") {
    throw new ApiError(403, "Your account has been blocked");
  }

  if (user.authProvider === "google") {
    throw new ApiError(401, "Please login with Google");
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = generateToken(user._id, user.role);

  return {
    user: {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
      username: user.username,
      phoneNumber: user.phoneNumber,
      gender: user.gender,
      description: user.description,
      avatar: user.avatar,
    },
    token,
  };
};

const getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user;
};

const updateUserProfile = async (userId, updateData) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (updateData.fullName !== undefined) user.fullName = updateData.fullName;
  if (updateData.username !== undefined) {
    const nextUsername = String(updateData.username).trim();
    if (nextUsername && nextUsername !== user.username) {
      const exists = await User.findOne({ username: nextUsername, _id: { $ne: userId } });
      if (exists) {
        throw new ApiError(400, "This username is already taken.");
      }
      user.username = nextUsername;
    }
  }
  if (updateData.phoneNumber !== undefined) user.phoneNumber = updateData.phoneNumber;
  if (updateData.description !== undefined) user.description = updateData.description;
  // avatar must only be set with a URL already produced by the active image
  // provider (see authController.uploadAvatar) -- callers must never forward
  // raw client-supplied body data here. authController.updateProfile strips
  // `avatar` from arbitrary profile edits for this reason.
  let oldAvatarToCleanup = null;
  if (updateData.avatar !== undefined && updateData.avatar !== user.avatar) {
    oldAvatarToCleanup = user.avatar || null;
    user.avatar = updateData.avatar;
  }

  await user.save();

  // Best-effort: remove the previous avatar file now that the new one is
  // saved, so replacing an avatar doesn't leave the old file orphaned on
  // disk/provider forever. Never blocks or fails the request.
  if (oldAvatarToCleanup) {
    imageProviderService
      .getActiveProvider()
      .then((provider) => provider.delete(oldAvatarToCleanup))
      .catch((err) => console.error("Avatar cleanup failed", err));
  }

  return user;
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select("+password");
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.authProvider === "google") {
    throw new ApiError(400, "Cannot change password for Google authenticated accounts");
  }

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, "Incorrect current password");
  }

  user.password = newPassword;
  await user.save();
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  changePassword,
};
