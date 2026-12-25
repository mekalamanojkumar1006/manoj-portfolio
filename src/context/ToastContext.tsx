import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { EASE_OUT_EXPO, EASE_IN_CUBIC } from '../utils/motion';

export type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

let nextToastId = 1;

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = nextToastId++;
    setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
  }, []);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((toast) =>
      window.setTimeout(() => dismissToast(toast.id), 3500)
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [toasts, dismissToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-20 left-1/2 -translate-x-1/2 sm:bottom-6 sm:left-6 sm:translate-x-0 z-50 flex flex-col gap-2.5 w-[calc(100%-2rem)] sm:w-auto max-w-sm pointer-events-none"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => {
            const Icon =
              toast.variant === 'success'
                ? CheckCircle2
                : toast.variant === 'error'
                ? AlertCircle
                : Info;

            const iconColor =
              toast.variant === 'success'
                ? 'text-emerald-400'
                : toast.variant === 'error'
                ? 'text-[#FF6B4A]'
                : 'text-[#FBBF24]';

            const borderColor =
              toast.variant === 'success'
                ? 'border-emerald-500/40'
                : toast.variant === 'error'
                ? 'border-[#FF6B4A]/50'
                : 'border-[#F59E0B]/40';

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.35, ease: EASE_OUT_EXPO },
                }}
                exit={{
                  opacity: 0,
                  y: 10,
                  scale: 0.96,
                  transition: { duration: 0.2, ease: EASE_IN_CUBIC },
                }}
                className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#1A1724]/95 backdrop-blur-md border ${borderColor} shadow-[0_12px_32px_rgba(0,0,0,0.5)] text-xs sm:text-sm text-[#F8FAFC]`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
                <span className="flex-1 font-medium leading-snug">{toast.message}</span>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="p-1 rounded-lg text-[#F8FAFC]/60 hover:text-[#F8FAFC] hover:bg-[#261E35] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                  aria-label="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
