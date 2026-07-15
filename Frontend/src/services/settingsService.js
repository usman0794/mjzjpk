import apiClient from './apiClient';

// Admin-only settings API. Currently exposes the image storage provider
// selection; grouped under a generic "settings" service so future app-level
// settings can live here too.
const settingsService = {
  getImageProvider: () => apiClient.get('/settings/image-provider'),
  updateImageProvider: (activeProvider) =>
    apiClient.put('/settings/image-provider', { activeProvider }),
};

export default settingsService;
