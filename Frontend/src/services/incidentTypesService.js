
import apiClient from './apiClient';

const incidentTypesService = {
  getAll:      ()          => apiClient.get('/incident-types'),
  getByRole:   (roleId)    => apiClient.get(`/incident-types/by-role/${roleId}`),
  create:      (data)      => apiClient.post('/incident-types', data),
  update:      (id, data)  => apiClient.put(`/incident-types/${id}`, data),
  delete:      (id)        => apiClient.delete(`/incident-types/${id}`),
  toggleStatus:(id)        => apiClient.patch(`/incident-types/${id}/toggle-status`),
};

export default incidentTypesService;
