
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const incidentTypeService = require('../services/incidentTypeService');

const getAllIncidentTypes = asyncHandler(async (req, res) => {
  const { status, roleId } = req.query;
  const types = await incidentTypeService.getAllIncidentTypes(status, roleId);
  res.status(200).json(new ApiResponse(200, types, 'Scam categories fetched successfully.'));
});

const getByRole = asyncHandler(async (req, res) => {
  const types = await incidentTypeService.getByRole(req.params.roleId);
  res.status(200).json(new ApiResponse(200, types, 'Scam categories for role fetched successfully.'));
});

const createIncidentType = asyncHandler(async (req, res) => {
  const type = await incidentTypeService.createIncidentType(req.body);
  res.status(201).json(new ApiResponse(201, type, 'Scam category created successfully.'));
});

const updateIncidentType = asyncHandler(async (req, res) => {
  const type = await incidentTypeService.updateIncidentType(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, type, 'Scam category updated successfully.'));
});

const deleteIncidentType = asyncHandler(async (req, res) => {
  await incidentTypeService.deleteIncidentType(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Scam category deleted successfully.'));
});

const toggleStatus = asyncHandler(async (req, res) => {
  const type = await incidentTypeService.toggleStatus(req.params.id);
  res.status(200).json(new ApiResponse(200, type, `Scam category marked as ${type.status}.`));
});

module.exports = { getAllIncidentTypes, getByRole, createIncidentType, updateIncidentType, deleteIncidentType, toggleStatus };
