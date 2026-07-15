const Role = require('../models/Role');
const ApiError = require('../utils/ApiError');
const escapeRegex = require('../utils/escapeRegex');

const getAllRoles = async (status) => {
  const query = {};
  if (status && status !== 'all') query.status = status;
  return await Role.find(query).sort({ displayOrder: 1, createdAt: -1 });
};

const createRole = async (data) => {
  const safeName = escapeRegex(data.name.trim());
  const exists = await Role.findOne({ name: new RegExp(`^${safeName}$`, 'i') });
  if (exists) throw new ApiError(400, 'A role with this name already exists.');
  return await Role.create(data);
};

const updateRole = async (id, data) => {
  if (data.name) {
    const safeName = escapeRegex(data.name.trim());
    const exists = await Role.findOne({
      name: new RegExp(`^${safeName}$`, 'i'),
      _id: { $ne: id }
    });
    if (exists) throw new ApiError(400, 'A role with this name already exists.');
  }
  const updated = await Role.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Role not found.');
  return updated;
};

const deleteRole = async (id) => {
  const IncidentType = require('../models/IncidentType');
  const Report = require('../models/Report');

  // Guard against orphaning historical reports: block deletion if any
  // report references this role directly (scammerRole) or references one
  // of the incident types that would be cascade-deleted with it.
  const roleInUse = await Report.exists({ scammerRole: id });
  if (roleInUse) {
    throw new ApiError(
      409,
      'This role is used by existing reports and cannot be deleted. Deactivate it instead.'
    );
  }

  const incidentTypeIds = await IncidentType.find({ roleId: id }).distinct('_id');
  if (incidentTypeIds.length) {
    const incidentTypeInUse = await Report.exists({ incidentType: { $in: incidentTypeIds } });
    if (incidentTypeInUse) {
      throw new ApiError(
        409,
        'This role has scam categories used by existing reports and cannot be deleted. Deactivate it instead.'
      );
    }
  }

  // Cascade delete all scam categories that belong to this role
  await IncidentType.deleteMany({ roleId: id });
  const deleted = await Role.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Role not found.');
  return deleted;
};

const toggleStatus = async (id) => {
  const role = await Role.findById(id);
  if (!role) throw new ApiError(404, 'Role not found.');
  role.status = role.status === 'active' ? 'inactive' : 'active';
  await role.save();
  return role;
};

module.exports = { getAllRoles, createRole, updateRole, deleteRole, toggleStatus };
