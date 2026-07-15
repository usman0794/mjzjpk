import { useSelector, useDispatch } from 'react-redux';
import { updateSettings, fetchSettings } from '@/store/slices/supportSlice';
import { useEffect } from 'react';

export function useSupportSettings() {
  const dispatch = useDispatch();
  const settings = useSelector(state => state.support.settings);
  const status = useSelector(state => state.support.settingsStatus);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchSettings());
    }
  }, [status, dispatch]);

  const handleUpdate = (newSettings) => {
    return dispatch(updateSettings(newSettings)).unwrap();
  };

  return { settings, updateSettings: handleUpdate, isLoaded: status !== 'loading' };
}
