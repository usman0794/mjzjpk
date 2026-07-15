const mongoose = require('mongoose');
const Report = require('../models/Report');
const User = require('../models/User');

const getAdminDashboardStats = async () => {
  const totalUsers = await User.countDocuments();
  const totalReports = await Report.countDocuments();

  const statusCounts = await Report.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  const platformCounts = await Report.aggregate([
    { $group: { _id: '$platform', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 8 },
    { $lookup: { from: 'platforms', localField: '_id', foreignField: '_id', as: 'platformInfo' } },
    { $unwind: '$platformInfo' },
    { $project: { title: '$platformInfo.name', value: '$count' } }
  ]);

  const recentReports = await Report.find()
    .sort({ updatedAt: -1 })
    .limit(5)
    .populate('submittedBy', 'fullName')
    .populate('platform', 'name');

  const discussions = recentReports.map(r => ({
    id: r._id,
    date: r.createdAt.toISOString(),
    author: { name: r.submittedBy?.fullName || 'Unknown', image: '', url: '#' },
    post: { title: `Report on ${r.platform?.name || 'Platform'}`, url: `/admin/reports/${r._id}` },
    body: r.description.substring(0, 50) + '...'
  }));

  return {
    overview: { totalUsers, totalReports, statusBreakdown: statusCounts },
    topReferrals: platformCounts,
    discussions
  };
};

const getUserDashboardStats = async (userId) => {
  // Cast userId string from JWT to ObjectId for MongoDB aggregation
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const totalReports = await Report.countDocuments({ submittedBy: userObjectId });

  const statusCounts = await Report.aggregate([
    { $match: { submittedBy: userObjectId } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  const recentReports = await Report.find({ submittedBy: userObjectId })
    .sort({ updatedAt: -1 })
    .limit(5)
    .populate('platform', 'name');

  const discussions = recentReports.map(r => ({
    id: r._id,
    date: r.createdAt.toISOString(),
    author: { name: 'You', image: '', url: '#' },
    post: { title: `Report on ${r.platform?.name || 'Platform'}`, url: `/reports/${r._id}` },
    body: r.description.substring(0, 50) + '...'
  }));

  return {
    overview: { totalReports, statusBreakdown: statusCounts },
    topReferrals: [],
    discussions
  };
};

const getDashboardStats = async (userId, role) => {
  if (role === 'admin') return await getAdminDashboardStats();
  return await getUserDashboardStats(userId);
};

module.exports = { getDashboardStats };
