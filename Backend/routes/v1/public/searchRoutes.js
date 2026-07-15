const express = require("express");
const router = express.Router();
const asyncHandler = require("../../../utils/asyncHandler");
const reportService = require("../../../services/reportService");
const ApiResponse = require("../../../utils/ApiResponse");

router.get("/", asyncHandler(async (req, res) => {
  // Public, unauthenticated endpoint: only ever returns approved, publicly
  // visible reports, and only the fields safe to show an anonymous visitor
  // (never reporter name/email/phone, never the submitter's account info).
  // See reportService.getPublicReports for the enforced field allowlist.
  const query = {};
  if (req.query.q) {
    query.search = req.query.q;
  }

  // Allow client to request a higher limit (e.g., to build a local search
  // index) but cap it to prevent excessive DB load.
  const limit = Math.min(parseInt(req.query.limit, 10) || 100, 5000);

  const data = await reportService.getPublicReports(query, { page: 1, limit });
  res.status(200).json(new ApiResponse(200, data, "Public search results fetched successfully"));
}));

module.exports = router;
