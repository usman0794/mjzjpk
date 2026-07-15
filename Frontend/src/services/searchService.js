import apiClient from './apiClient';

const searchService = {
  searchPublic: (params) => apiClient.get('/public/search', { params }),
};

export default searchService;
