
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const roleService = require('../services/roleService');

exports.getAllRoles = asyncHandler(async (req, res) => {
  const roles = await roleService.getAllRoles(req.query.status);
  res.status(200).json(new ApiResponse(200, roles, 'Roles fetched successfully.'));
});

exports.createRole = asyncHandler(async (req, res) => {
  const role = await roleService.createRole(req.body);
  res.status(201).json(new ApiResponse(201, role, 'Role created successfully.'));
});

exports.updateRole = asyncHandler(async (req, res) => {
  const role = await roleService.updateRole(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, role, 'Role updated successfully.'));
});

exports.deleteRole = asyncHandler(async (req, res) => {
  await roleService.deleteRole(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Role deleted successfully.'));
});

exports.toggleStatus = asyncHandler(async (req, res) => {
  const role = await roleService.toggleStatus(req.params.id);
  res.status(200).json(new ApiResponse(200, role, `Role marked as ${role.status}.`));
});
