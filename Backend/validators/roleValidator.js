
const { body } = require('express-validator');
const validateRequest = require('../middlewares/validateRequest');

const createRoleValidator = [
  body('name').trim().notEmpty().withMessage('Role name is required.').isLength({ min: 2, max: 60 }),
  body('description').optional({ checkFalsy: true }).isLength({ max: 240 }),
  body('status').optional().isIn(['active', 'inactive']),
  validateRequest,
];

const updateRoleValidator = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty.').isLength({ min: 2, max: 60 }),
  body('description').optional({ checkFalsy: true }).isLength({ max: 240 }),
  body('status').optional().isIn(['active', 'inactive']),
  validateRequest,
];

module.exports = { createRoleValidator, updateRoleValidator };
