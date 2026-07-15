import { useSelector, useDispatch } from 'react-redux';
import { useEffect, useCallback } from 'react';
import {
  fetchPlatforms, fetchPlatformFields,
  addPlatform, updatePlatform, deletePlatform, updatePlatformStatus,
  addField, updateField, deleteField, updateFieldStatus,
  openAddModal, openEditModal, closeModal,
  openAddFieldModal, openEditFieldModal, closeFieldModal,
  requestDelete, cancelDelete, requestDeleteField, cancelDeleteField
} from '@/store/slices/platformsSlice';

export function usePlatforms() {
  const dispatch = useDispatch();
  const platforms = useSelector(state => state.platforms.list);
  const fields = useSelector(state => state.platforms.fields);
  const status = useSelector(state => state.platforms.status);
  const modalMode = useSelector(state => state.platforms.modalMode);
  const fieldModalMode = useSelector(state => state.platforms.fieldModalMode);
  const pendingDeleteId = useSelector(state => state.platforms.pendingDeleteId);
  const pendingDeleteFieldId = useSelector(state => state.platforms.pendingDeleteFieldId);

  useEffect(() => {
    if (status === 'idle') { dispatch(fetchPlatforms()); }
  }, [status, dispatch]);

  // Explicit refetch (used by retry buttons when the initial fetch failed).
  const refetch = () => dispatch(fetchPlatforms());

  const editingPlatform = modalMode && modalMode !== 'add'
    ? platforms.find(p => p.id === modalMode) || null
    : null;

  const getPlatformFields = useCallback((platformId) =>
    fields.filter(f => f.platformId === platformId).sort((a, b) => a.displayOrder - b.displayOrder),
    [fields]
  );

  // Stable dispatcher (memoized so it can safely be a useEffect dependency
  // without causing repeated fetches / render loops).
  const loadPlatformFields = useCallback(
    (platformId) => dispatch(fetchPlatformFields(platformId)),
    [dispatch]
  );

  return {
    platforms,
    allFields: fields,
    getPlatformFields,
    loadPlatformFields,
    status,
    isLoaded: status === 'succeeded',
    refetch,
    modalMode,
    fieldModalMode,
    editingPlatform,
    pendingDeleteId,
    pendingDeleteFieldId,
    openAddModal: () => dispatch(openAddModal()),
    openEditModal: (id) => dispatch(openEditModal(id)),
    closeModal: () => dispatch(closeModal()),
    openAddFieldModal: () => dispatch(openAddFieldModal()),
    openEditFieldModal: (id) => dispatch(openEditFieldModal(id)),
    closeFieldModal: () => dispatch(closeFieldModal()),
    addPlatform: (values) => dispatch(addPlatform(values)).unwrap(),
    updatePlatform: (id, values) => dispatch(updatePlatform({ id, values })).unwrap(),
    requestDelete: (id) => dispatch(requestDelete(id)),
    cancelDelete: () => dispatch(cancelDelete()),
    confirmDelete: (id) => dispatch(deletePlatform(id || pendingDeleteId)).unwrap(),
    toggleStatus: (id) => dispatch(updatePlatformStatus(id)),
    addField: (platformId, values) => dispatch(addField({ platformId, fieldData: values })).unwrap(),
    updateField: (id, values) => dispatch(updateField({ fieldId: id, data: values })).unwrap(),
    requestDeleteField: (id) => dispatch(requestDeleteField(id)),
    cancelDeleteField: () => dispatch(cancelDeleteField()),
    confirmDeleteField: (id) => dispatch(deleteField(id || pendingDeleteFieldId)).unwrap(),
    toggleFieldStatus: (id) => dispatch(updateFieldStatus(id)),
  };
}
