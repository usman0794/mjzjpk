import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { fetchNotifications, deleteNotification, markNotificationAsRead } from '@/store/slices/notificationsSlice';

export function useNotifications() {
  const dispatch = useDispatch();
  const notifications = useSelector(state => state.notifications.list);
  const status = useSelector(state => state.notifications.status);

  useEffect(() => {
    if (status === 'idle' || status === 'failed') {
      dispatch(fetchNotifications());
    }
  }, [dispatch]); // eslint-disable-line react-hooks/exhaustive-deps

  const removeNotification = (id) => dispatch(deleteNotification(id));
  const markAsRead = (id) => dispatch(markNotificationAsRead(id));

  return {
    notifications,
    status,
    isLoaded: status === 'succeeded',
    deleteNotification: removeNotification,
    markAsRead
  };
}
