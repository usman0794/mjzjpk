import apiClient from './apiClient';

const dashboardService = {
  getStats: () => apiClient.get('/dashboard'),
};

export default dashboardService;
