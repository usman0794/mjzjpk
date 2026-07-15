const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const dashboardService = require("../services/dashboardService");

const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getDashboardStats(req.user._id, req.user.role);
  res.status(200).json(new ApiResponse(200, stats, "Dashboard stats fetched"));
});

module.exports = {
  getDashboardStats
};
