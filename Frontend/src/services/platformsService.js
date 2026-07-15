import apiClient from './apiClient';

const platformsService = {
  getAll: () => apiClient.get('/platforms'),
  create: (data) => apiClient.post('/platforms', data),
  update: (id, data) => apiClient.put(`/platforms/${id}`, data),
  delete: (id) => apiClient.delete(`/platforms/${id}`),
  toggleStatus: (id) => apiClient.patch(`/platforms/${id}/toggle-status`),
  // Fields
  getFields: (platformId) => apiClient.get(`/platforms/${platformId}/fields`),
  createField: (platformId, data) => apiClient.post(`/platforms/${platformId}/fields`, data),
  updateField: (fieldId, data) => apiClient.put(`/platforms/fields/${fieldId}`, data),
  deleteField: (fieldId) => apiClient.delete(`/platforms/fields/${fieldId}`),
  toggleFieldStatus: (fieldId) => apiClient.patch(`/platforms/fields/${fieldId}/toggle-status`),
};

export default platformsService;
