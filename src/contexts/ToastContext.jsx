import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import ToastViewport from '../components/common/ToastViewport';

const ToastContext = createContext(null);
let counter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (options) => {
      const id = ++counter;
      const item = typeof options === 'string' ? { title: options } : options || {};
      setToasts((current) => [...current.slice(-3), { id, variant: 'success', ...item }]);
      window.setTimeout(() => dismiss(id), item.duration ?? 4200);
      return id;
    },
    [dismiss]
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
