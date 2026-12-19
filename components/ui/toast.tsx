"use client";

import { X } from "lucide-react";
import { useToast, type ToastItem } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { type FC } from "react";

const severityStyles: Record<NonNullable<ToastItem["severity"]>, string> = {
  success: "bg-emerald-600 text-white",
  error: "bg-rose-600 text-white",
  warning: "bg-amber-500 text-white",
  info: "bg-sky-600 text-white",
};

interface ToastCardProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

const ToastCard: FC<ToastCardProps> = ({ toast, onDismiss }) => {
  const severity = toast.severity ?? "info";

  return (
    <div
      role="status"
      className={cn(
        "rounded-lg p-3 shadow-lg ring-1 ring-black/5 flex items-start gap-3 justify-between",
        "animate-in slide-in-from-right fade-in duration-200",
        severityStyles[severity],
      )}
    >
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm leading-snug">{toast.title}</p>
        {toast.description && (
          <p className="text-xs opacity-90 mt-0.5 leading-snug">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
        className="shrink-0 rounded-md p-0.5 hover:opacity-80 transition-opacity"
      >
        <X className="h-4 w-4" strokeWidth={2.25} />
      </button>
    </div>
  );
};

export const ToastList: FC = () => {
  const { toasts, dismiss } = useToast();

  return (
    <>
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={dismiss} />
      ))}
    </>
  );
};

export const ToastViewport: FC = () => {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
    >
      <div className="flex flex-col gap-2 pointer-events-auto">
        <ToastList />
      </div>
    </div>
  );
};
