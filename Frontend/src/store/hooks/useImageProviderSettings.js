import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import {
  fetchImageProvider,
  updateImageProvider,
} from '@/store/slices/settingsSlice';

// Small hook mirroring useSupportSettings: lazily fetches the image provider
// settings and exposes an update helper that returns a promise.
export function useImageProviderSettings() {
  const dispatch = useDispatch();
  const imageProvider = useSelector((state) => state.settings.imageProvider);
  const status = useSelector((state) => state.settings.imageProviderStatus);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchImageProvider());
    }
  }, [status, dispatch]);

  const handleUpdate = (activeProvider) =>
    dispatch(updateImageProvider(activeProvider)).unwrap();

  return {
    activeProvider: imageProvider?.activeProvider || null,
    providers: imageProvider?.providers || [],
    updateProvider: handleUpdate,
    isLoaded: status !== 'loading' && status !== 'idle',
  };
}
