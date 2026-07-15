
const express = require('express');
const router = express.Router();
const roleController = require('../../../controllers/roleController');
const { createRoleValidator, updateRoleValidator } = require('../../../validators/roleValidator');
const authenticate = require('../../../middlewares/authenticate');
const authorizeRole = require('../../../middlewares/authorizeRole');

// Public: fetch active roles for the report form
router.get('/', roleController.getAllRoles);

// Admin-only mutations
router.use(authenticate, authorizeRole('admin'));
router.post('/', createRoleValidator, roleController.createRole);
router.put('/:id', updateRoleValidator, roleController.updateRole);
router.patch('/:id/toggle-status', roleController.toggleStatus);
router.delete('/:id', roleController.deleteRole);

module.exports = router;
