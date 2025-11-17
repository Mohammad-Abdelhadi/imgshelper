import React, { useState, useEffect, useCallback } from 'react';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warn' | 'info';
}

type ToastEmitter = (toast: Omit<Toast, 'id'>) => void;

let toastEmitter: ToastEmitter | null = null;

const toast = {
  success: (message: string) => toastEmitter?.({ message, type: 'success' }),
  error: (message: string) => toastEmitter?.({ message, type: 'error' }),
  warn: (message: string) => toastEmitter?.({ message, type: 'warn' }),
  info: (message: string) => toastEmitter?.({ message, type: 'info' }),
};

const ToastMessage: React.FC<{ toast: Toast; onDismiss: (id: number) => void }> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const baseClasses = 'flex items-center w-full max-w-xs p-4 my-2 text-white rounded-lg shadow-lg transition-all transform';
  const typeClasses = {
    success: 'bg-gradient-to-r from-emerald-500 to-emerald-600',
    error: 'bg-gradient-to-r from-red-500 to-red-600',
    warn: 'bg-gradient-to-r from-amber-500 to-amber-600',
    info: 'bg-gradient-to-r from-indigo-600 to-indigo-700',
  };

  return (
    <div className={`${baseClasses} ${typeClasses[toast.type]}`}>
      <div className="ms-3 text-sm font-medium">{toast.message}</div>
      <button
        onClick={() => onDismiss(toast.id)}
        className="ms-auto -mx-1.5 -my-1.5 bg-white/20 text-white rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 hover:bg-white/30 inline-flex items-center justify-center h-8 w-8"
      >
        <span className="sr-only">Close</span>
        <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6" />
        </svg>
      </button>
    </div>
  );
};

const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    toastEmitter = (toast) => {
      setToasts((currentToasts) => [...currentToasts, { ...toast, id: Date.now() }]);
    };
    return () => {
      toastEmitter = null;
    };
  }, []);

  const handleDismiss = useCallback((id: number) => {
    setToasts((currentToasts) => currentToasts.filter((t) => t.id !== id));
  }, []);

  return (
    <div className="fixed top-5 right-5 z-50">
      {toasts.map((t) => (
        <ToastMessage key={t.id} toast={t} onDismiss={handleDismiss} />
      ))}
    </div>
  );
};

export { toast };
export default ToastContainer;
