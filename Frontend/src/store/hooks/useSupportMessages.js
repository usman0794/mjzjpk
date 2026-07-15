import { useSelector, useDispatch } from 'react-redux';
import { submitMessage, markMessageAsRead, deleteMessage, fetchMessages } from '@/store/slices/supportSlice';
import { useEffect } from 'react';

export function useSupportMessages() {
  const dispatch = useDispatch();
  const messages = useSelector(state => state.support.messages);
  const status = useSelector(state => state.support.messagesStatus);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchMessages());
    }
  }, [status, dispatch]);

  const handleAdd = (msg) => dispatch(submitMessage(msg));
  const handleMark = (id) => dispatch(markMessageAsRead(id));
  const handleDelete = (id) => dispatch(deleteMessage(id));

  return { 
    messages, 
    addMessage: handleAdd, 
    markAsRead: handleMark, 
    deleteMessage: handleDelete, 
    isLoaded: status !== 'loading' 
  };
}
