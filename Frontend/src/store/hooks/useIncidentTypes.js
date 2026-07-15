import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import {
  fetchIncidentTypes, addIncidentType, updateIncidentType, deleteIncidentType, updateIncidentTypeStatus,
  openAddModal, openEditModal, closeModal, requestDelete, cancelDelete
} from '@/store/slices/incidentTypesSlice';

export function useIncidentTypes() {
  const dispatch = useDispatch();
  const types = useSelector(state => state.incidentTypes.list);
  const status = useSelector(state => state.incidentTypes.status);
  const modalMode = useSelector(state => state.incidentTypes.modalMode);
  const pendingDeleteId = useSelector(state => state.incidentTypes.pendingDeleteId);

  useEffect(() => {
    if (status === 'idle') { dispatch(fetchIncidentTypes()); }
  }, [status, dispatch]);

  // Explicit refetch (used by retry buttons when the initial fetch failed).
  const refetch = () => dispatch(fetchIncidentTypes());

  const editingType = modalMode && modalMode !== 'add'
    ? types.find(t => t.id === modalMode) || null
    : null;

  return {
    types,
    status,
    isLoaded: status === 'succeeded',
    refetch,
    modalMode,
    editingType,
    pendingDeleteId,
    openAddModal: () => dispatch(openAddModal()),
    openEditModal: (id) => dispatch(openEditModal(id)),
    closeModal: () => dispatch(closeModal()),
    addType: (values) => dispatch(addIncidentType(values)).unwrap(),
    updateType: (id, values) => dispatch(updateIncidentType({ id, values })).unwrap(),
    requestDelete: (id) => dispatch(requestDelete(id)),
    cancelDelete: () => dispatch(cancelDelete()),
    confirmDelete: (id) => dispatch(deleteIncidentType(id || pendingDeleteId)).unwrap(),
    toggleStatus: (id) => dispatch(updateIncidentTypeStatus(id)),
  };
}
