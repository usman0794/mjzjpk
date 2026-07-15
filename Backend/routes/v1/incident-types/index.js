
const express = require('express');
const router = express.Router();
const ctrl = require('../../../controllers/incidentTypeController');
const { createIncidentTypeValidator, updateIncidentTypeValidator } = require('../../../validators/incidentTypeValidator');
const authenticate = require('../../../middlewares/authenticate');
const authorizeRole = require('../../../middlewares/authorizeRole');

// Public — used by report form
router.get('/', ctrl.getAllIncidentTypes);
router.get('/by-role/:roleId', ctrl.getByRole);

// Admin-only
router.use(authenticate, authorizeRole('admin'));
router.post('/', createIncidentTypeValidator, ctrl.createIncidentType);
router.put('/:id', updateIncidentTypeValidator, ctrl.updateIncidentType);
router.patch('/:id/toggle-status', ctrl.toggleStatus);
router.delete('/:id', ctrl.deleteIncidentType);

module.exports = router;
