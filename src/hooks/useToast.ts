import { useState, useCallback } from "react";

export interface Toast {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  message?: string;
  duration?: number | undefined;
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback(
    (title: string, message?: string, duration?: number) =>
      addToast({ type: "success", title, message: message ?? "", duration }),
    [addToast]
  );
  const error = useCallback(
    (title: string, message?: string, duration?: number) =>
      addToast({ type: "error", title, message: message ?? "", duration }),
    [addToast]
  );
  const warning = useCallback(
    (title: string, message?: string, duration?: number) =>
      addToast({ type: "warning", title, message: message ?? "", duration }),
    [addToast]
  );
  const info = useCallback(
    (title: string, message?: string, duration?: number) =>
      addToast({ type: "info", title, message: message ?? "", duration }),
    [addToast]
  );

  return { toasts, addToast, removeToast, success, error, warning, info };
}