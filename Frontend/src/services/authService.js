import apiClient from './apiClient';

const authService = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  signup: (userData) => apiClient.post('/auth/signup', userData),
  loginWithGoogle: (tokenPayload) => apiClient.post('/auth/google', tokenPayload),
  logout: () => apiClient.post('/auth/logout'),
  getProfile: () => apiClient.get('/auth/profile'),
  getSession: () => apiClient.get('/auth/session'),
  updateProfile: (data) => apiClient.put('/auth/profile', data),
  changePassword: (data) => apiClient.put('/auth/change-password', data),
  uploadAvatar: (formData) => apiClient.post('/auth/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

export default authService;
