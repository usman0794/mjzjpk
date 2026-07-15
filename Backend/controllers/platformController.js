const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const platformService = require("../services/platformService");

const getAllPlatforms = asyncHandler(async (req, res) => {
  const platforms = await platformService.getAllPlatforms(req.query.status);
  res.status(200).json(new ApiResponse(200, platforms, "Platforms fetched successfully"));
});

const createPlatform = asyncHandler(async (req, res) => {
  const platform = await platformService.createPlatform(req.body);
  res.status(201).json(new ApiResponse(201, platform, "Platform created successfully"));
});

const updatePlatform = asyncHandler(async (req, res) => {
  const platform = await platformService.updatePlatform(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, platform, "Platform updated successfully"));
});

const deletePlatform = asyncHandler(async (req, res) => {
  await platformService.deletePlatform(req.params.id);
  res.status(200).json(new ApiResponse(200, null, "Platform deleted successfully"));
});

const toggleStatus = asyncHandler(async (req, res) => {
  const platform = await platformService.toggleStatus(req.params.id);
  res.status(200).json(new ApiResponse(200, platform, `Platform marked as ${platform.status}`));
});

// Fields
const getPlatformFields = asyncHandler(async (req, res) => {
  const fields = await platformService.getPlatformFields(req.params.platformId);
  res.status(200).json(new ApiResponse(200, fields, "Platform fields fetched successfully"));
});

const createPlatformField = asyncHandler(async (req, res) => {
  // convert comma separated options to array if passed as string (from the frontend behavior notes)
  let data = { ...req.body };
  if (data.options && typeof data.options === "string") {
    data.options = data.options.split(",").map(opt => opt.trim()).filter(Boolean);
  }
  const field = await platformService.createPlatformField(req.params.platformId, data);
  res.status(201).json(new ApiResponse(201, field, "Field created successfully"));
});

const updatePlatformField = asyncHandler(async (req, res) => {
  let data = { ...req.body };
  if (data.options && typeof data.options === "string") {
    data.options = data.options.split(",").map(opt => opt.trim()).filter(Boolean);
  }
  const field = await platformService.updatePlatformField(req.params.fieldId, data);
  res.status(200).json(new ApiResponse(200, field, "Field updated successfully"));
});

const deletePlatformField = asyncHandler(async (req, res) => {
  await platformService.deletePlatformField(req.params.fieldId);
  res.status(200).json(new ApiResponse(200, null, "Field deleted successfully"));
});

const toggleFieldStatus = asyncHandler(async (req, res) => {
  const field = await platformService.toggleFieldStatus(req.params.fieldId);
  res.status(200).json(new ApiResponse(200, field, `Field marked as ${field.status}`));
});

module.exports = {
  getAllPlatforms,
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
