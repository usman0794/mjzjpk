import apiClient from './apiClient';

const supportService = {
  getSettings: () => apiClient.get('/support/settings'),
  updateSettings: (data) => apiClient.put('/support/settings', data),
  getMessages: () => apiClient.get('/support/messages'),
  sendMessage: (data) => apiClient.post('/support/messages', data),
  markMessageAsRead: (id) => apiClient.patch(`/support/messages/${id}/read`),
  deleteMessage: (id) => apiClient.delete(`/support/messages/${id}`),
};

export default supportService;
