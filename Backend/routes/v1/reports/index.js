const express = require('express');
const router = express.Router();
const reportController = require('../../../controllers/reportController');
const reportValidator = require('../../../validators/reportValidator');
const authenticate = require('../../../middlewares/authenticate');
const authorizeRole = require('../../../middlewares/authorizeRole');
const { uploadReportFiles } = require('../../../middlewares/uploadMiddleware');

// All report routes require authentication
router.use(authenticate);

// List / Search
router.get('/', reportController.getReports);

// Create
// FIX: Admin uses lenient validator (no evidence required);
//      regular users use strict validator (evidence required)
router.post(
  '/',
  uploadReportFiles,
  (req, res, next) => {
    const validators =
      req.user && req.user.role === 'admin'
        ? reportValidator.adminCreateReportValidator
        : reportValidator.createReportValidator;
    let idx = 0;
    const runNext = (err) => {
      if (err) return next(err);
      if (idx >= validators.length) return next();
      const fn = validators[idx++];
      if (typeof fn === 'function') fn(req, res, runNext);
      else runNext();
    };
    runNext();
  },
  reportController.createReport
);

// Detail
router.get('/:id', reportController.getReportById);

// Update report content (owner only)
router.put(
  '/:id',
  uploadReportFiles,
  reportValidator.updateReportValidator,
  reportController.updateReport
);

// Update Status - Admin only
router.patch(
  '/:id/status',
  authorizeRole('admin'),
  reportValidator.updateReportStatusValidator,
  reportController.updateReportStatus
);

// User: resubmit an On Hold report back to Reported
router.post('/:id/resubmit', reportController.resubmitReport);

// User: cancel a report (reason mandatory)
router.post('/:id/cancel', reportValidator.cancelReportValidator, reportController.cancelReport);

// Add Remark
router.post('/:id/remarks', reportController.addReportRemark);

// Admin specific
router.patch(
  '/:id/visibility',
  authorizeRole('admin'),
  reportValidator.updateReportVisibilityValidator,
  reportController.updateReportVisibility
);

module.exports = router;
