
const IncidentType = require('../models/IncidentType');
const ApiError = require('../utils/ApiError');
const escapeRegex = require('../utils/escapeRegex');

const getAllIncidentTypes = async (status, roleId) => {
  const Report = require('../models/Report');
  const query = {};
  if (status && status !== 'all') query.status = status;
  if (roleId) query.roleId = roleId;
  const types = await IncidentType.find(query)
    .populate('roleId', 'name status')
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();

  if (types.length === 0) return types;

  // reportsCount is not maintained incrementally on the document (it would
  // require an extra write on every report create/delete); compute it live
  // instead so the admin "delete" confirmation always reflects real usage.
  const counts = await Report.aggregate([
    { $match: { incidentType: { $in: types.map((t) => t._id) } } },
    { $group: { _id: '$incidentType', count: { $sum: 1 } } },
  ]);
  const countsById = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

  return types.map((t) => ({ ...t, reportsCount: countsById[String(t._id)] || 0 }));
};

const getByRole = async (roleId, onlyActive = true) => {
  const query = { roleId };
  if (onlyActive) query.status = 'active';
  return await IncidentType.find(query)
    .populate('roleId', 'name status')
    .sort({ displayOrder: 1, name: 1 });
};

const createIncidentType = async (data) => {
  const Role = require('../models/Role');
  if (!data.roleId) throw new ApiError(400, 'Role is required.');
  const role = await Role.findById(data.roleId);
  if (!role) throw new ApiError(400, 'Selected role does not exist.');
  const safeName = escapeRegex(data.name.trim());
  const exists = await IncidentType.findOne({ name: { $regex: new RegExp(`^${safeName}$`, "i") }, roleId: data.roleId });
  if (exists) throw new ApiError(400, 'A scam category with this name already exists under that role.');
  const created = await IncidentType.create(data);
  return await created.populate('roleId', 'name status');
};

const updateIncidentType = async (id, data) => {
  if (data.name || data.roleId) {
    const q = { _id: { $ne: id } };
    if (data.name) {
      const safeName = escapeRegex(data.name.trim());
      q.name = { $regex: new RegExp(`^${safeName}$`, "i") };
    }
    if (data.roleId) q.roleId = data.roleId;
    if (data.name && data.roleId) {
      const exists = await IncidentType.findOne(q);
      if (exists) throw new ApiError(400, 'A scam category with this name already exists under that role.');
    }
  }
  if (data.roleId) {
    const Role = require('../models/Role');
    const role = await Role.findById(data.roleId);
    if (!role) throw new ApiError(400, 'Selected role does not exist.');
  }
  const updated = await IncidentType.findByIdAndUpdate(id, data, { new: true, runValidators: true })
    .populate('roleId', 'name status');
  if (!updated) throw new ApiError(404, 'Scam category not found.');
  return updated;
};

const deleteIncidentType = async (id) => {
  const Report = require('../models/Report');
  const inUse = await Report.exists({ incidentType: id });
  if (inUse) {
    throw new ApiError(
      409,
      'This scam category is used by existing reports and cannot be deleted. Deactivate it instead.'
    );
  }
  const deleted = await IncidentType.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Scam category not found.');
  return deleted;
};

const toggleStatus = async (id) => {
  const type = await IncidentType.findById(id);
  if (!type) throw new ApiError(404, 'Scam category not found.');
  type.status = type.status === 'active' ? 'inactive' : 'active';
  await type.save();
  return (await type.populate('roleId', 'name status'));
};

module.exports = { getAllIncidentTypes, getByRole, createIncidentType, updateIncidentType, deleteIncidentType, toggleStatus };
