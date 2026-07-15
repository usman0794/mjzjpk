const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const imageProviderService = require("../services/imageProviderService");

// GET /api/v1/settings/image-provider
// Returns the active provider + the list of available providers for the
// Admin Panel dropdown. Read access is admin-gated at the route level.
const getImageProvider = asyncHandler(async (req, res) => {
  const data = await imageProviderService.getSettingsView();
  res
    .status(200)
    .json(new ApiResponse(200, data, "Image provider settings fetched successfully"));
});

// PUT /api/v1/settings/image-provider
// Body: { activeProvider: "local" | "imageshack" }
const updateImageProvider = asyncHandler(async (req, res) => {
  const data = await imageProviderService.updateSettings(req.body);
  res
    .status(200)
    .json(new ApiResponse(200, data, "Image provider updated successfully"));
});

module.exports = {
  getImageProvider,
  updateImageProvider,
};
