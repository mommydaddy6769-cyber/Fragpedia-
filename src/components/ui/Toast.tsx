import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from "lucide-react";
import { useReducedMotion } from "@hooks/useReducedMotion";

interface Toast {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  message?: string;
  duration?: number | undefined;
}

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const colors = {
  success: "border-teal-300 bg-teal-50 text-teal-800",
  error: "border-red-300 bg-red-50 text-red-800",
  warning: "border-gold-300 bg-gold-50 text-gold-800",
  info: "border-blue-300 bg-blue-50 text-blue-800",
};

function ToastItem({ toast, onRemove, reducedMotion }: { toast: Toast; onRemove: (id: string) => void; reducedMotion: boolean }) {
  const Icon = icons[toast.type];
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const duration = toast.duration ?? 5000;
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onRemove(toast.id), reducedMotion ? 0 : 200);
    }, duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onRemove, reducedMotion]);

  if (!visible) return null;

  return (
    <div
      className={`
        flex items-start gap-3 p-4 rounded-xl border shadow-lg
        animate-atelier-reveal ${reducedMotion ? "animate-none" : ""}
        ${colors[toast.type]}
      `}
      role="alert"
      aria-live="polite"
    >
      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="font-sans font-medium">{toast.title}</p>
        {toast.message && <p className="text-sm mt-1 opacity-90">{toast.message}</p>}
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        className="p-1 opacity-50 hover:opacity-100 transition-opacity rounded-md focus-luxury"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  const reducedMotion = useReducedMotion();

  if (toasts.length === 0) return null;

  return createPortal(
    <div className="fixed bottom-6 right-6 z-toast flex flex-col gap-3 w-[320px] max-w-[90vw] pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} reducedMotion={reducedMotion} />
      ))}
    </div>,
    document.body
  );
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (toast: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    return id;
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const success = (title: string, message?: string, duration?: number) =>
    addToast({ type: "success", title, message: message ?? "", duration });
  const error = (title: string, message?: string, duration?: number) =>
    addToast({ type: "error", title, message: message ?? "", duration });
  const warning = (title: string, message?: string, duration?: number) =>
    addToast({ type: "warning", title, message: message ?? "", duration });
  const info = (title: string, message?: string, duration?: number) =>
    addToast({ type: "info", title, message: message ?? "", duration });

  return { toasts, addToast, removeToast, success, error, warning, info };
}
