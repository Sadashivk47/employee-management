import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextProps {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextProps | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);

    // Auto-remove after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full sm:w-auto">
        <AnimatePresence>
          {toasts.map((toast) => {
            let bgColor = 'bg-slate-900 border-slate-800 text-white';
            let icon = <Info className="h-5 w-5 text-blue-400 shrink-0" />;

            if (toast.type === 'success') {
              bgColor = 'bg-emerald-950 border-emerald-800 text-emerald-200';
              icon = <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />;
            } else if (toast.type === 'error') {
              bgColor = 'bg-rose-950 border-rose-800 text-rose-200';
              icon = <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0" />;
            }

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                id={`toast-${toast.id}`}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl ${bgColor} backdrop-blur-md`}
              >
                {icon}
                <p className="text-sm font-medium font-sans flex-1 pr-2">{toast.message}</p>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="text-white/40 hover:text-white/80 transition-colors rounded-lg p-0.5"
                  aria-label="Close notification"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
