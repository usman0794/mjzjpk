import { useState, useCallback } from 'react';
import React from 'react';

/**
 * Simple in-component toast notification hook.
 * Returns showSuccess, showError, showInfo and a Toast element to render.
 */
const useToast = () => {
  const [toast, setToast] = useState(null);

  const show = useCallback((message, type = 'success', duration = 4000) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), duration);
  }, []);

  const showSuccess = useCallback((message) => show(message, 'success'), [show]);
  const showError   = useCallback((message) => show(message, 'danger'),  [show]);
  const showInfo    = useCallback((message) => show(message, 'info'),    [show]);

  const toastWrapStyle = {
    position: 'fixed',
    top: '1rem',
    right: '1rem',
    zIndex: 9999,
    minWidth: 280
  };
  const iconStyle = { fontSize: '1.1rem' };

  const Toast = toast ? (
    <div
      className={`alert alert-${toast.type} d-flex align-items-center shadow`}
      role="alert"
      style={toastWrapStyle}
    >
      <i className="material-icons mr-2" style={iconStyle}>
        {toast.type === 'success' ? 'check_circle' : toast.type === 'danger' ? 'error' : 'info'}
      </i>
      {toast.message}
    </div>
  ) : null;

  return { toast, showSuccess, showError, showInfo, Toast };
};

export { useToast };
export default useToast;
