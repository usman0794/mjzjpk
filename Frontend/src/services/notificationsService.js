import apiClient from './apiClient';

const notificationsService = {
  getAll: () => apiClient.get('/notifications'),
  create: (data) => apiClient.post('/notifications', data),
  markAsRead: (id) => apiClient.patch(`/notifications/${id}/read`),
  delete: (id) => apiClient.delete(`/notifications/${id}`),
};

export default notificationsService;
