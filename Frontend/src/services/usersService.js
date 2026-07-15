import apiClient from './apiClient';

const usersService = {
  getAll: () => apiClient.get('/users'),
  getById: (id) => apiClient.get(`/users/${id}`),
  create: (data) => apiClient.post('/users', data),
  update: (id, data) => apiClient.put(`/users/${id}`, data),
  toggleBlock: (id) => apiClient.patch(`/users/${id}/toggle-block`),
  delete: (id) => apiClient.delete(`/users/${id}`),
};

export default usersService;
