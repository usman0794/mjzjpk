import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import {
  fetchRoles, addRole, updateRole, deleteRole, updateRoleStatus,
  openAddModal, openEditModal, closeModal, requestDelete, cancelDelete
} from '@/store/slices/rolesSlice';

export function useRoles() {
  const dispatch = useDispatch();
  const types = useSelector(state => state.roles.list);
  const status = useSelector(state => state.roles.status);
  const modalMode = useSelector(state => state.roles.modalMode);
  const pendingDeleteId = useSelector(state => state.roles.pendingDeleteId);

  useEffect(() => {
    if (status === 'idle') { dispatch(fetchRoles()); }
  }, [status, dispatch]);

  // Explicit refetch (used by retry buttons when the initial fetch failed).
  const refetch = () => dispatch(fetchRoles());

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
    addType: (values) => dispatch(addRole(values)).unwrap(),
    updateType: (id, values) => dispatch(updateRole({ id, values })).unwrap(),
    requestDelete: (id) => dispatch(requestDelete(id)),
    cancelDelete: () => dispatch(cancelDelete()),
    confirmDelete: (id) => dispatch(deleteRole(id || pendingDeleteId)).unwrap(),
    toggleStatus: (id) => dispatch(updateRoleStatus(id)).unwrap(),
  };
}
