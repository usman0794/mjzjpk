import { useSelector, useDispatch } from 'react-redux';
import { fetchUsers, addUser, updateUser, updateUserRole, updateUserStatus, deleteUser } from '@/store/slices/usersSlice';
import { useEffect } from 'react';

export function useAdminUsers() {
  const dispatch = useDispatch();
  const users = useSelector(state => state.users.list);
  const status = useSelector(state => state.users.status);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchUsers());
    }
  }, [status, dispatch]);

  return {
    users,
    getUserById: (id) => {
      const rawUser = users.find(u => u._id === id || u.id === id);
      if (!rawUser) return null;
      return {
        ...rawUser,
        id: rawUser._id || rawUser.id,
        name: rawUser.fullName || rawUser.name || "Unknown User",
        joinDate: rawUser.createdAt ? new Date(rawUser.createdAt).toLocaleDateString() : "N/A",
        status: String(rawUser.status).toLowerCase() === "active" ? "Active" : "Blocked",
        role: rawUser.role === "admin" ? "Admin" : "User",
      };
    },
    addUser: (userData) => dispatch(addUser(userData)),
    updateRole: (id, newRole) => dispatch(updateUserRole({ id, newRole })),
    updateUser: (id, data) => dispatch(updateUser({ id, updates: data })).unwrap(),
    toggleBlockUser: (id) => dispatch(updateUserStatus(id)),
    deleteUser: (id) => dispatch(deleteUser(id)),
    isLoaded: status === 'succeeded'
  };
}
