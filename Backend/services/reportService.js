const Report = require("../models/Report");
const ReportActivity = require("../models/ReportActivity");
const User = require("../models/User");
const { generateReportId } = require("./reportIdGeneratorService");
const { validateDynamicFields } = require("./dynamicFieldValidationService");
const notificationService = require("./notificationService");
const ApiError = require("../utils/ApiError");
const escapeRegex = require("../utils/escapeRegex");
const imageProviderService = require("./imageProviderService");

// Best-effort cleanup of previously stored evidence images that are about to
// be replaced/removed. Never throws into the request flow -- a failed
// cleanup must not block the user's edit from succeeding.
const cleanupOldImages = async (urls = []) => {
  if (!Array.isArray(urls) || urls.length === 0) return;
  try {
    const provider = await imageProviderService.getActiveProvider();
    await Promise.all(urls.map((url) => provider.delete(url).catch(() => null)));
  } catch (err) {
    console.error("Evidence image cleanup failed", err);
  }
};

const normalizeStatus = (status) => {
  if (typeof status !== "string") return status;
  const normalized = status.trim().toLowerCase();
  const mapping = {
    reported: "reported",
    on_hold: "on_hold",
    'on hold': "on_hold",
    in_progress: "in_progress",
    'in progress': "in_progress",
    under_review: "in_progress",
    approved: "approved",
    rejected: "rejected",
    resolved: "approved",
    closed: "rejected",
    pending: "reported",
    completed: "approved",
  };
  return mapping[normalized] || normalized;
};

// See userChangeReportStatus() below for the enforced user status-change rule.

const notifyReportRecipients = async (report, actingRole, statusMessage, title) => {
  try {
    const owner = await User.findById(report.submittedBy);
    if (actingRole === "admin") {
      if (!owner) return;
      await notificationService.createNotification(
        owner._id,
        title,
        `Admin ${statusMessage}`,
        report._id,
        "status_change"
      );
      return;
    }

    const admins = await User.find({ role: "admin" }).select("_id");
    if (!admins.length) return;
    await Promise.all(admins.map((admin) => notificationService.createNotification(
      admin._id,
      title,
      `User ${statusMessage}`,
      report._id,
      "report_update"
    )));
  } catch (error) {
    console.error("Notification creation failed", error);
  }
};

// Only these client-supplied fields are ever persisted on creation. Never
// spread the raw request body into Report.create() -- that would let a
// client mass-assign server-controlled fields (submittedBy, status,
// reportId, cancelledByUser, evidenceImages, dynamicFields) by simply adding
// extra keys to the POST body, none of which express-validator strips.
const CREATE_REPORT_ALLOWED_FIELDS = [
  'reporterName', 'reporterEmail', 'reporterPhone',
  'scammerName', 'scammerPhone', 'scammerRole', 'scammerProfilePic',
  'platform', 'incidentType', 'incidentDate',
  'description', 'publicVisibility'
];

const createReport = async (userId, data, evidenceImages = []) => {
  try {
    const sanitizedDynamicFields = await validateDynamicFields(data.platform, data.dynamicFields || {});

    const reportId = await generateReportId();
    const normalizedStatus = normalizeStatus(data.status || "reported");

    const safeData = {};
    CREATE_REPORT_ALLOWED_FIELDS.forEach((field) => {
      if (data[field] !== undefined) safeData[field] = data[field];
    });

    const report = await Report.create({
      ...safeData,
      reportId,
      submittedBy: userId,
      status: normalizedStatus,
      cancelledByUser: false,
      dynamicFields: sanitizedDynamicFields,
      evidenceImages
    });

    await ReportActivity.create({
      report: report._id,
      changedBy: userId,
      oldStatus: normalizedStatus,
      newStatus: normalizedStatus,
      note: "Report submitted."
    });

    return report;
  } catch (err) {
    // The evidence images (and scammerDp, if any) were already uploaded to
    // the active provider before this function ran. If report creation
    // fails for any reason (validation, duplicate key, DB error), those
    // files would otherwise be orphaned forever. Best-effort cleanup; the
    // original error is what the caller/client sees either way.
    const filesToClean = [...evidenceImages, data.scammerProfilePic].filter(Boolean);
    await cleanupOldImages(filesToClean);
    throw err;
  }
};

const getReports = async (query = {}, pagination = { page: 1, limit: 10 }) => {
  const { page, limit } = pagination;
  const skip = (page - 1) * limit;

  const filters = {};
  if (query.status && query.status !== "all") filters.status = query.status;
  if (query.publicVisibility) filters.publicVisibility = query.publicVisibility;
  if (query.submittedBy) filters.submittedBy = query.submittedBy;
  if (query.search) {
    filters.$or = [
      { reportId: new RegExp(escapeRegex(query.search), "i") },
      { scammerName: new RegExp(escapeRegex(query.search), "i") }
    ];
  }

  const reports = await Report.find(filters)
    .populate("platform", "name icon")
    .populate("incidentType", "name")
    .populate("submittedBy", "fullName email")
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Report.countDocuments(filters);

  return { reports, total, page, limit, totalPages: Math.ceil(total / limit) };
};

// Fields safe to expose to anonymous visitors on the public search endpoint.
// Deliberately excludes reporter PII (reporterName, reporterEmail,
// reporterPhone) and does not populate submittedBy at all, so the report
// owner's account (fullName/email) is never returned to an unauthenticated
// caller. Kept as an explicit allowlist rather than reusing getReports()'s
// projection, so a future field added there does not silently leak here.
const PUBLIC_REPORT_PROJECTION =
  "reportId status publicVisibility scammerName scammerPhone scammerRole " +
  "scammerProfilePic platform incidentType incidentDate description " +
  "evidenceImages dynamicFields createdAt";

const getPublicReports = async (query = {}, pagination = { page: 1, limit: 10 }) => {
  const { page, limit } = pagination;
  const skip = (page - 1) * limit;

  // Hard-pinned regardless of caller input: public search must only ever
  // surface approved, publicly-visible reports.
  const filters = { status: "approved", publicVisibility: "public" };
  if (query.search) {
    const searchRx = new RegExp(escapeRegex(query.search), "i");
    // Scan dynamicFields (Mixed/object) values for the search term using $expr,
    // not $where. $where relies on the server-side JS engine, which many
    // hosted MongoDB setups (e.g. Atlas with server-side JS disabled) reject
    // outright -- that would make every search request that reaches this
    // branch fail with a server error. $expr + $objectToArray does the same
    // "search inside dynamicFields values" job using native aggregation
    // operators, so it works regardless of server-side JS settings.
    filters.$or = [
      { reportId:     searchRx },
      { scammerName:  searchRx },
      { scammerPhone: searchRx },
      { description:  searchRx },
      {
        $expr: {
          $anyElementTrue: {
            $map: {
              input: { $objectToArray: { $ifNull: ["$dynamicFields", {}] } },
              as: "field",
              in: {
                $regexMatch: {
                  input: { $toString: "$$field.v" },
                  regex: escapeRegex(query.search),
                  options: "i"
                }
              }
            }
          }
        }
      }
    ];
  }

  const reports = await Report.find(filters)
    .select(PUBLIC_REPORT_PROJECTION)
    .populate("platform", "name icon")
    .populate("incidentType", "name")
    .populate("scammerRole", "name")
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Report.countDocuments(filters);

  return { reports, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const getReportById = async (id, userId, role) => {
  const report = await Report.findById(id)
    .populate("platform", "name icon")
    .populate("incidentType", "name")
    .populate("scammerRole", "name")
    .populate("submittedBy", "fullName email");

  if (!report) throw new ApiError(404, "Report not found");

  if (role !== "admin") {
    if (!report.submittedBy || report.submittedBy._id.toString() !== userId.toString()) {
      throw new ApiError(403, "You are not authorized to perform this action.");
    }
  }

  const activityHistory = await ReportActivity.find({ report: id }).populate("changedBy", "fullName email").sort({ createdAt: 1 });

  return { report, activityHistory };
};

// Admin-only, unrestricted status change.
const updateReportStatus = async (id, newStatus, reason, userId, role) => {
  if (role !== "admin") {
    throw new ApiError(403, "You are not authorized to perform this action.");
  }

  const report = await Report.findById(id);
  if (!report) throw new ApiError(404, "Report not found");

  const normalizedTargetStatus = normalizeStatus(newStatus);
  const normalizedCurrentStatus = normalizeStatus(report.status);

  if (!["reported", "on_hold", "in_progress", "approved", "rejected"].includes(normalizedTargetStatus)) {
    throw new ApiError(400, "Invalid status.");
  }

  report.status = normalizedTargetStatus;
  report.cancelledByUser = false;
  if (reason !== undefined) report.reason = reason;

  await report.save();

  await ReportActivity.create({
    report: id,
    changedBy: userId,
    oldStatus: normalizedCurrentStatus,
    newStatus: normalizedTargetStatus,
    note: reason || `Status changed to ${normalizedTargetStatus}`
  });

  await notifyReportRecipients(
    report,
    "admin",
    `updated your report status to ${normalizedTargetStatus}.`,
    "Report status updated"
  );

  return report;
};

// -----------------------------------------------------------------------
// User-initiated status change -- final, strict rule (never trust the
// frontend; this is enforced here regardless of what any client sends):
//
//   A regular user may change a report's status ONLY when the report's
//   CURRENT status is "on_hold". From there, the ONLY two allowed target
//   statuses are "reported" (resubmit) or "rejected" (cancelled by user).
//   Any other current status, or any other target status (review,
//   approved, rejected-by-admin-only-semantics via any other path,
//   completed, etc.) is rejected with 403.
//
// This single function is the actual authorization boundary; the two
// thin wrappers below (resubmitReport/cancelReport) exist only to keep
// the existing dedicated API routes/frontend calls working.
// -----------------------------------------------------------------------
const USER_ALLOWED_TARGET_STATUSES = ["reported", "rejected"];

const userChangeReportStatus = async (id, targetStatus, reason, userId) => {
  const report = await Report.findById(id);
  if (!report) throw new ApiError(404, "Report not found");

  if (report.submittedBy.toString() !== userId.toString()) {
    throw new ApiError(403, "You are not authorized to perform this action.");
  }

  const currentStatus = normalizeStatus(report.status);
  const normalizedTarget = normalizeStatus(targetStatus);

  if (currentStatus !== "on_hold") {
    throw new ApiError(403, "You are not authorized to perform this action.");
  }

  if (!USER_ALLOWED_TARGET_STATUSES.includes(normalizedTarget)) {
    throw new ApiError(403, "You are not authorized to perform this action.");
  }

  if (normalizedTarget === "rejected") {
    const trimmedReason = typeof reason === "string" ? reason.trim() : "";
    if (!trimmedReason) {
      throw new ApiError(400, "A cancellation reason is required.");
    }
    report.status = "rejected";
    report.cancelledByUser = true;
    report.reason = trimmedReason;
  } else {
    report.status = "reported";
  }

  await report.save();

  await ReportActivity.create({
    report: id,
    changedBy: userId,
    oldStatus: currentStatus,
    newStatus: report.status,
    note: report.status === "rejected"
      ? report.reason
      : "Resubmitted by the report owner after being placed On Hold."
  });

  await notifyReportRecipients(
    report,
    "user",
    report.status === "rejected"
      ? "cancelled their report."
      : "resubmitted their report after it was placed On Hold.",
    report.status === "rejected" ? "Report cancelled" : "Report resubmitted"
  );

  return report;
};

// User action: On Hold -> Reported. No reason required. Notifies all admins.
const resubmitReport = (id, userId) =>
  userChangeReportStatus(id, "reported", undefined, userId);

// User action: On Hold -> Rejected (cancelled by user). Reason mandatory.
const cancelReport = (id, reason, userId) =>
  userChangeReportStatus(id, "rejected", reason, userId);

const updateReportVisibility = async (id, visibility, role) => {
  // Defence-in-depth: even though the route already gates this behind
  // authorizeRole('admin'), the function itself enforces the same contract so
  // future callers cannot accidentally bypass the route-level guard.
  if (role && role !== 'admin') {
    throw new ApiError(403, 'Only admins can change report visibility.');
  }
  const report = await Report.findById(id);
  if (!report) throw new ApiError(404, "Report not found");
  report.publicVisibility = visibility;
  await report.save();
  return report;
};

const addReportRemark = async (id, message, userId, role) => {
  const report = await Report.findById(id).populate("submittedBy", "fullName email");
  if (!report) throw new ApiError(404, "Report not found");

  // Object-level authorization: only an admin or the report owner may add a
  // remark. Prevents horizontal privilege escalation via a guessed report id.
  if (role !== "admin" && report.submittedBy._id.toString() !== userId.toString()) {
    throw new ApiError(403, "You are not authorized to perform this action.");
  }

  const trimmed = typeof message === "string" ? message.trim() : "";
  if (!trimmed) throw new ApiError(400, "Remark message is required.");
  if (trimmed.length > 1000) {
    throw new ApiError(400, "Remark message is too long (maximum 1000 characters).");
  }

  // Basic HTML sanitization to prevent XSS
  const sanitizedMessage = trimmed
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

  const User = require('../models/User'); // Import locally if needed, or assume it's available
  const user = await User.findById(userId);
  const authorName = user ? user.fullName : (role === "admin" ? "Admin" : "User");

  const newRemark = {
    message: sanitizedMessage,
    authorName,
    createdAt: new Date()
  };

  report.remarks.push(newRemark);
  await report.save();

  await notifyReportRecipients(
    report,
    role,
    role === "admin" ? "added a new remark to your report." : "added a new remark to their report.",
    "New Remark Added"
  );

  // Return the newly created remark (last one in the array)
  return report.remarks[report.remarks.length - 1];
};


const updateReport = async (id, userId, role, data, newImageUrls = []) => {
  const report = await Report.findById(id);
  if (!report) throw new ApiError(404, 'Report not found');

  try {
    // Only the original submitter or an admin may edit this report (ownership check)
    if (role !== "admin" && report.submittedBy.toString() !== userId.toString()) {
      throw new ApiError(403, 'You are not authorized to perform this action.');
    }

    // Only allow editing while still in initial submitted state or under review
    const editableStatuses = ['reported', 'on_hold', 'in_progress'];
    if (!editableStatuses.includes(report.status)) {
      throw new ApiError(400, `Report cannot be edited while in '${report.status}' status.`);
    }

    const allowedFields = [
      'reporterName', 'reporterEmail', 'reporterPhone',
      'scammerName', 'scammerPhone', 'scammerRole', 'scammerProfilePic',
      'platform', 'incidentType', 'incidentDate',
      'description', 'publicVisibility'
    ];

    allowedFields.forEach(field => {
      if (data[field] !== undefined) report[field] = data[field];
    });

    if (data.dynamicFields !== undefined) {
      const platformIdToUse = data.platform || report.platform;
      const sanitizedDynamicFields = await validateDynamicFields(platformIdToUse, data.dynamicFields || {});
      report.dynamicFields = sanitizedDynamicFields;
    }

    let oldImageUrlsToCleanup = null;
    if (newImageUrls.length > 0) {
      oldImageUrlsToCleanup = report.evidenceImages;
      report.evidenceImages = newImageUrls;
    }

    await report.save();

    // Only delete the old images now that the new ones are confirmed
    // persisted. Doing this before save() risked deleting the old files and
    // then failing to save the new ones, losing the report's evidence
    // entirely; doing it after guarantees we never lose data.
    if (oldImageUrlsToCleanup) {
      await cleanupOldImages(oldImageUrlsToCleanup);
    }

    await ReportActivity.create({
      report: id,
      changedBy: userId,
      oldStatus: report.status,
      newStatus: report.status,
      note: 'Report updated by owner.'
    });

    if (role !== "admin") {
      await notifyReportRecipients(
        report,
        role,
        'updated their report. Please review the changes.',
        'Report updated'
      );
    }

    return report;
  } catch (err) {
    // If new files were uploaded but the update failed before/while saving
    // (ownership check, status guard, dynamic-field validation, or a save
    // error), those newly uploaded files were never attached to the report
    // and would otherwise be orphaned. Best-effort cleanup only -- the old,
    // still-in-use images on `report` are never touched here.
    if (newImageUrls.length > 0) {
      await cleanupOldImages(newImageUrls);
    }
    throw err;
  }
};
module.exports = {
  createReport,
  getReports,
  getPublicReports,
  getReportById,
  updateReportStatus,
  resubmitReport,
  cancelReport,
  updateReportVisibility,
  addReportRemark,
  updateReport
};
