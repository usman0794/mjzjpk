const { body } = require('express-validator');
const validateRequest = require('../middlewares/validateRequest');

// Full validator for user-submitted reports (requires all reporter PII + evidence)
const createReportValidator = [
  body('reporterName').trim().notEmpty().withMessage('Reporter name is required.').isLength({ max: 80 }),
  body('reporterEmail').trim().notEmpty().withMessage('Reporter email is required.').isEmail().withMessage('Invalid email.'),
  body('reporterPhone').trim().notEmpty().withMessage('Reporter phone is required.').matches(/^\+[1-9]\d{6,14}$/).withMessage('Enter a valid international phone number.'),

  body('scammerName').optional({ checkFalsy: true }).trim().isLength({ max: 150 }).withMessage('Scammer name must be at most 150 characters.'),
  body('scammerPhone').optional({ checkFalsy: true }).isString(),
  body('scammerProfilePic').optional({ checkFalsy: true }).isString(),
  body('scammerRole').optional({ checkFalsy: true }).isMongoId().withMessage('Invalid role ID.'),

  body('platform').notEmpty().withMessage('Platform is required.').isMongoId().withMessage('Invalid platform ID.'),
  body('incidentType').notEmpty().withMessage('Scam category is required.').isMongoId().withMessage('Invalid scam category ID.'),
  body('incidentDate').notEmpty().withMessage('Date of scam is required.').isISO8601().withMessage('Invalid date format.'),

  body('description').trim().notEmpty().withMessage('Description is required.').isLength({ max: 1000 }),
  body('publicVisibility').optional().isIn(['hidden', 'public']),

  validateRequest,
];

// Lenient validator for admin-logged reports
// (no evidence upload, reporter details can be minimal)
const adminCreateReportValidator = [
  // Reporter name optional for admin — will default in controller/service
  body('reporterName').optional({ checkFalsy: true }).trim().isLength({ max: 80 }),
  // Email: if provided must be valid; admin may use a placeholder
  body('reporterEmail').optional({ checkFalsy: true }).trim().isEmail().withMessage('Invalid email.'),
  // Phone: if provided must be international format
  body('reporterPhone').optional({ checkFalsy: true }).matches(/^\+[1-9]\d{6,14}$/).withMessage('Enter a valid international phone number.'),

  body('scammerName').optional({ checkFalsy: true }).trim().isLength({ max: 150 }),
  body('scammerPhone').optional({ checkFalsy: true }).isString(),
  body('scammerProfilePic').optional({ checkFalsy: true }).isString(),
  body('scammerRole').optional({ checkFalsy: true }).isMongoId().withMessage('Invalid role ID.'),

  body('platform').notEmpty().withMessage('Platform is required.').isMongoId().withMessage('Invalid platform ID.'),
  body('incidentType').notEmpty().withMessage('Scam category is required.').isMongoId().withMessage('Invalid scam category ID.'),
  body('incidentDate').notEmpty().withMessage('Date of incident is required.').isISO8601().withMessage('Invalid date format.'),

  body('description').trim().notEmpty().withMessage('Description is required.').isLength({ max: 1000 }),
  body('publicVisibility').optional().isIn(['hidden', 'public']),

  validateRequest,
];

const updateReportStatusValidator = [
  body('status').notEmpty().isIn(['reported', 'on_hold', 'in_progress', 'approved', 'rejected']).withMessage('Invalid status.'),
  body('reason').optional({ checkFalsy: true }).isLength({ max: 500 }),
  validateRequest,
];

const updateReportVisibilityValidator = [
  body('publicVisibility').notEmpty().isIn(['hidden', 'public']).withMessage('Invalid visibility.'),
  validateRequest,
];

const cancelReportValidator = [
  body('reason').trim().notEmpty().withMessage('A cancellation reason is required.').isLength({ max: 500 }).withMessage('Reason must be at most 500 characters.'),
  validateRequest,
];

const updateReportValidator = [
  body('scammerName').optional({ checkFalsy: true }).trim().isLength({ max: 150 }).withMessage('Scammer name must be at most 150 characters.'),
  body('scammerPhone').optional({ checkFalsy: true }).isString(),
  body('scammerProfilePic').optional({ checkFalsy: true }).isString(),
  body('scammerRole').optional({ checkFalsy: true }).isMongoId().withMessage('Invalid role ID.'),
  body('platform').optional({ checkFalsy: true }).isMongoId().withMessage('Invalid platform ID.'),
  body('incidentType').optional({ checkFalsy: true }).isMongoId().withMessage('Invalid scam category ID.'),
  body('incidentDate').optional({ checkFalsy: true }).isISO8601().withMessage('Invalid date format.'),
  body('description').optional({ checkFalsy: true }).trim().isLength({ max: 1000 }).withMessage('Description must be at most 1000 characters.'),
  body('publicVisibility').optional().isIn(['hidden', 'public']).withMessage('Invalid visibility value.'),
  validateRequest,
];

module.exports = {
  createReportValidator,
  adminCreateReportValidator,
  updateReportStatusValidator,
  updateReportVisibilityValidator,
  updateReportValidator,
  cancelReportValidator
};
