'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import ToastContainer from '@/components/ToastContainer';

const ToastContext = createContext(null);

const DEFAULT_DURATION = 4200;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, closing: true } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 280);
  }, []);

  const addToast = useCallback(
    ({ message, title = '', type = 'info', duration = DEFAULT_DURATION, link = null }) => {
      if (!message) return null;
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      setToasts((prev) => [{ id, message, title, type, duration, link, closing: false }, ...prev].slice(0, 5));

      if (duration > 0) {
        const timer = setTimeout(() => {
          removeToast(id);
        }, duration);
        timersRef.current.set(id, timer);
      }
      return id;
    },
    [removeToast]
  );

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timer) => clearTimeout(timer));
      map.clear();
    };
  }, []);

  const api = useMemo(
    () => ({
      showToast: addToast,
      dismiss: removeToast,
      success: (message, opts = {}) => addToast({ ...opts, message, type: 'success' }),
      error: (message, opts = {}) => addToast({ ...opts, message, type: 'error', duration: opts.duration || 5200 }),
      info: (message, opts = {}) => addToast({ ...opts, message, type: 'info' }),
      warning: (message, opts = {}) => addToast({ ...opts, message, type: 'warning', duration: opts.duration || 4800 }),
    }),
    [addToast, removeToast]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // Graceful no-op fallback if used outside provider
    return {
      showToast: () => null,
      dismiss: () => {},
      success: () => null,
      error: () => null,
      info: () => null,
      warning: () => null,
    };
  }
  return ctx;
}
