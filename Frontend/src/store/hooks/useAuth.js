import { useSelector, useDispatch } from 'react-redux';
import { login, signup, loginWithGoogle, logoutAction, updateProfileAsync, clearError } from '@/store/slices/authSlice';

export function useAuth() {
  const dispatch = useDispatch();
  const session = useSelector(state => state.auth.session);
  const status = useSelector(state => state.auth.status);
  const error = useSelector(state => state.auth.error);

  return {
    user: session?.user ?? null,
    token: session?.token ?? null,
    isAuthenticated: Boolean(session),
    status,
    isLoading: status === 'pending',
    error,
    login: (args) => dispatch(login(args)),
    signup: (args) => dispatch(signup(args)),
    loginWithGoogle: () => dispatch(loginWithGoogle()),
    logout: () => dispatch(logoutAction()),
    updateProfile: (args) => dispatch(updateProfileAsync(args)),
    clearError: () => dispatch(clearError())
  };
}
