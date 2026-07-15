import apiClient from './apiClient';

const reportsService = {
  getAll: (params) => apiClient.get('/reports', { params }),
  getById: (id) => apiClient.get(`/reports/${id}`),
  create: (formData) => apiClient.post('/reports', formData),
  update: (id, formData) => apiClient.put(`/reports/${id}`, formData),
  updateStatus: (id, status, reason) => apiClient.patch(`/reports/${id}/status`, { status, reason }),
  resubmit: (id) => apiClient.post(`/reports/${id}/resubmit`),
  cancel: (id, reason) => apiClient.post(`/reports/${id}/cancel`, { reason }),
  updateVisibility: (id, publicVisibility) => apiClient.patch(`/reports/${id}/visibility`, { publicVisibility }),
  addRemark: (id, message) => apiClient.post(`/reports/${id}/remarks`, { message }),
};

export default reportsService;
