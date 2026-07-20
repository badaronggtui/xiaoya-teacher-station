'use client';

import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext(null);

/** 全局 Toast 钩子；即使未在 Provider 内也返回安全空实现，避免崩溃。 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    const noop = () => {};
    return { toast: noop, success: noop, error: noop, info: noop, dismiss: noop };
  }
  return ctx;
}

let idSeq = 0;

const VARIANTS = {
  success: { icon: '✓', iconBg: 'bg-story/30 text-ink', ring: 'border-story/60' },
  error: { icon: '!', iconBg: 'bg-coral/30 text-coral', ring: 'border-coral/60' },
  info: { icon: 'i', iconBg: 'bg-sky/30 text-sky', ring: 'border-sky/60' },
};

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const toast = useCallback(
    (opts) => {
      const id = ++idSeq;
      const item = {
        id,
        type: opts.type || 'info',
        title: opts.title,
        message: opts.message,
        duration: opts.duration ?? 4500,
      };
      setToasts((list) => [...list, item]);
      if (item.duration > 0) {
        timers.current[id] = setTimeout(() => dismiss(id), item.duration);
      }
      return id;
    },
    [dismiss]
  );

  const api = {
    toast,
    dismiss,
    success: (message, opts = {}) => toast({ ...opts, type: 'success', message }),
    error: (message, opts = {}) => toast({ ...opts, type: 'error', message }),
    info: (message, opts = {}) => toast({ ...opts, type: 'info', message }),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

function ToastViewport({ toasts, onDismiss }) {
  return (
    <div
      className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-[min(92vw,22rem)] pointer-events-none"
      role="region"
      aria-label="通知"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const v = VARIANTS[t.type] || VARIANTS.info;
        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl bg-white border ${v.ring} shadow-soft px-4 py-3 animate-toast-in motion-reduce:animate-none`}
          >
            <span
              className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${v.iconBg}`}
              aria-hidden="true"
            >
              {v.icon}
            </span>
            <div className="min-w-0 flex-1">
              {t.title && <div className="font-semibold text-ink text-sm">{t.title}</div>}
              {t.message && (
                <div className="text-subink text-xs mt-0.5 break-words">{t.message}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="关闭通知"
              className="shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-mutink hover:bg-cream text-base leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-story"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
