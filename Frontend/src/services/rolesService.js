import apiClient from './apiClient';

const rolesService = {
  getAll: () => apiClient.get('/roles'),
  create: (data) => apiClient.post('/roles', data),
  update: (id, data) => apiClient.put(`/roles/${id}`, data),
  delete: (id) => apiClient.delete(`/roles/${id}`),
  toggleStatus: (id) => apiClient.patch(`/roles/${id}/toggle-status`),
};

export default rolesService;
