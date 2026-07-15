
const { body } = require('express-validator');
const validateRequest = require('../middlewares/validateRequest');

const createIncidentTypeValidator = [
  body('name').trim().notEmpty().withMessage('Name is required.').isLength({ min: 3, max: 60 }),
  body('description').optional({ checkFalsy: true }).isLength({ max: 240 }),
  body('roleId').notEmpty().withMessage('Role is required.').isMongoId().withMessage('Invalid role ID.'),
  body('status').optional().isIn(['active', 'inactive']),
  validateRequest,
];

const updateIncidentTypeValidator = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty.').isLength({ min: 3, max: 60 }),
  body('description').optional({ checkFalsy: true }).isLength({ max: 240 }),
  body('roleId').optional().isMongoId().withMessage('Invalid role ID.'),
  body('status').optional().isIn(['active', 'inactive']),
  validateRequest,
];

module.exports = { createIncidentTypeValidator, updateIncidentTypeValidator };
