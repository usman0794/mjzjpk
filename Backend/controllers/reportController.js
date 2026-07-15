const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const reportService = require("../services/reportService");
const ApiError = require("../utils/ApiError");

const createReport = asyncHandler(async (req, res) => {
  try {
    // Parse dynamic fields if sent as string (multipart/form-data)
    if (typeof req.body.dynamicFields === "string") {
      try {
        req.body.dynamicFields = JSON.parse(req.body.dynamicFields);
      } catch {
        req.body.dynamicFields = {};
      }
    }

    const uploadedFiles = req.files || {};
    const evidenceCandidates = [];
    if (Array.isArray(uploadedFiles.evidenceImages)) {
      evidenceCandidates.push(...uploadedFiles.evidenceImages);
    } else if (uploadedFiles.evidenceImages) {
      evidenceCandidates.push(uploadedFiles.evidenceImages);
    }
    if (Array.isArray(req.files) && req.files.length) {
      evidenceCandidates.push(...req.files);
    }

    const evidenceImages = evidenceCandidates
      .filter(Boolean)
      .map(f => f.url);

    // ✅ FIX: Admins may submit reports without evidence images
    // (they are logging calls/emails/walk-ins on behalf of reporters)
    if (evidenceImages.length === 0 && req.user.role !== 'admin') {
      throw new ApiError(400, "At least one evidence image is required.");
    }

    const scammerDpCandidates = Array.isArray(uploadedFiles.scammerDp)
      ? uploadedFiles.scammerDp
      : uploadedFiles.scammerDp ? [uploadedFiles.scammerDp] : [];
    const scammerDpFile = scammerDpCandidates[0];
    if (scammerDpFile) {
      req.body.scammerProfilePic = scammerDpFile.url;
    }

    const report = await reportService.createReport(req.user._id, req.body, evidenceImages);
    res.status(201).json(new ApiResponse(201, report, "Report submitted successfully"));
  } catch (error) {
    console.error("createReport controller error", error);
    throw error;
  }
});

const getReports = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;

  const query = {};
  if (req.query.status) query.status = req.query.status;
  if (req.query.search) query.search = req.query.search;

  if (req.user.role !== "admin") {
    query.submittedBy = req.user._id;
  } else if (req.query.submittedBy) {
    query.submittedBy = req.query.submittedBy;
  }

  const data = await reportService.getReports(query, { page, limit });
  res.status(200).json(new ApiResponse(200, data, "Reports fetched successfully"));
});

const getReportById = asyncHandler(async (req, res) => {
  const data = await reportService.getReportById(req.params.id, req.user._id, req.user.role);
  res.status(200).json(new ApiResponse(200, data, "Report fetched successfully"));
});

const updateReportStatus = asyncHandler(async (req, res) => {
  const { status, reason } = req.body;
  const report = await reportService.updateReportStatus(req.params.id, status, reason, req.user._id, req.user.role);
  res.status(200).json(new ApiResponse(200, report, "Report status updated"));
});

const resubmitReport = asyncHandler(async (req, res) => {
  const report = await reportService.resubmitReport(req.params.id, req.user._id);
  res.status(200).json(new ApiResponse(200, report, "Report resubmitted"));
});

const cancelReport = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const report = await reportService.cancelReport(req.params.id, reason, req.user._id);
  res.status(200).json(new ApiResponse(200, report, "Report cancelled"));
});

const updateReportVisibility = asyncHandler(async (req, res) => {
  const report = await reportService.updateReportVisibility(req.params.id, req.body.publicVisibility, req.user.role);
  res.status(200).json(new ApiResponse(200, report, "Visibility updated"));
});

const addReportRemark = asyncHandler(async (req, res) => {
  const remark = await reportService.addReportRemark(req.params.id, req.body.message, req.user._id, req.user.role);
  res.status(201).json(new ApiResponse(201, remark, "Remark added"));
});

const updateReport = asyncHandler(async (req, res) => {
  if (typeof req.body.dynamicFields === 'string') {
    try { req.body.dynamicFields = JSON.parse(req.body.dynamicFields); }
    catch { req.body.dynamicFields = {}; }
  }

  const uploadedFiles = req.files || {};
  const evidenceCandidates = [];
  if (Array.isArray(uploadedFiles.evidenceImages)) {
    evidenceCandidates.push(...uploadedFiles.evidenceImages);
  } else if (uploadedFiles.evidenceImages) {
    evidenceCandidates.push(uploadedFiles.evidenceImages);
  }
  if (Array.isArray(req.files) && req.files.length) {
    evidenceCandidates.push(...req.files);
  }

  const newImageUrls = evidenceCandidates
    .filter(Boolean)
    .map(f => f.url);

  const scammerDpCandidates = Array.isArray(uploadedFiles.scammerDp)
    ? uploadedFiles.scammerDp
    : uploadedFiles.scammerDp ? [uploadedFiles.scammerDp] : [];
  const scammerDpFile = scammerDpCandidates[0];
  if (scammerDpFile) {
    req.body.scammerProfilePic = scammerDpFile.url;
  }

  const report = await reportService.updateReport(
    req.params.id,
    req.user._id,
    req.user.role,
    req.body,
    newImageUrls
  );
  res.status(200).json(new ApiResponse(200, report, 'Report updated successfully'));
});

module.exports = {
  createReport,
  getReports,
  getReportById,
  updateReportStatus,
  resubmitReport,
  cancelReport,
  updateReportVisibility,
  addReportRemark,
  updateReport
};
