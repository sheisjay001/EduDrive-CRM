"use client";

import React from "react";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, XCircle, AlertTriangle, Info, X, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastItem {
  id: string;
  severity: "success" | "error" | "warning" | "info";
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number;
}

let toastStateListeners: Array<(toasts: ToastItem[]) => void> = [];
let currentToasts: ToastItem[] = [];

function notifyListeners() {
  toastStateListeners.forEach((listener) => listener([...currentToasts]));
}

function pushToast(toast: Omit<ToastItem, "id"> & { id?: string }) {
  const id = toast.id ?? Math.random().toString(36).slice(2, 10);
  const newToast: ToastItem = { ...toast, id } as ToastItem;
  currentToasts = [...currentToasts, newToast];
  notifyListeners();

  const duration = toast.duration ?? 5000;
  if (duration > 0) {
    setTimeout(() => {
      dismissToast(id);
    }, duration);
  }
  return id;
}

function dismissToast(id: string) {
  currentToasts = currentToasts.filter((t) => t.id !== id);
  notifyListeners();
}

export const toast = {
  push: pushToast,
  dismiss: dismissToast,
};

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>(currentToasts);

  useEffect(() => {
    const listener = (t: ToastItem[]) => setToasts(t);
    toastStateListeners.push(listener);
    return () => {
      toastStateListeners = toastStateListeners.filter((l) => l !== listener);
    };
  }, []);

  const dismiss = useCallback((id: string) => dismissToast(id), []);

  return { toasts, push: pushToast, dismiss };
}

const severityConfig = {
  success: {
    icon: CheckCircle2,
    iconClass: "text-emerald-400",
    borderClass: "border-emerald-500/30",
    bgClass: "bg-emerald-500/10",
  },
  error: {
    icon: XCircle,
    iconClass: "text-rose-400",
    borderClass: "border-rose-500/30",
    bgClass: "bg-rose-500/10",
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "text-amber-400",
    borderClass: "border-amber-500/30",
    bgClass: "bg-amber-500/10",
  },
  info: {
    icon: Info,
    iconClass: "text-sky-400",
    borderClass: "border-sky-500/30",
    bgClass: "bg-sky-500/10",
  },
};

export function ToastViewport() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-3 px-4 sm:inset-x-auto sm:right-4 sm:left-auto sm:items-end">
      {toasts.map((t) => {
        const cfg = severityConfig[t.severity];
        const Icon = cfg.icon;
        return (
          <div
            key={t.id}
            role="status"
            className={cn(
              "w-full sm:max-w-md rounded-2xl border backdrop-blur-xl shadow-[0_24px_80px_rgba(5,8,18,0.5)] animate-in slide-in-from-top-2 fade-in duration-200",
              cfg.borderClass,
              cfg.bgClass,
            )}
          >
            <div className="p-4">
              <div className="flex items-start gap-3">
                <Icon className={cn("h-5 w-5 shrink-0 mt-0.5", cfg.iconClass)} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white">{t.title}</p>
                  {t.description && (
                    <p className="mt-1 text-sm text-[#c3d0e3] break-words">{t.description}</p>
                  )}
                  {t.action && (
                    <button
                      onClick={() => {
                        t.action?.onClick();
                      }}
                      className="mt-2 text-xs font-medium text-[#d9a441] hover:underline"
                    >
                      {t.action.label}
                    </button>
                  )}
                </div>
                <button
                  onClick={() => dismiss(t.id)}
                  className="shrink-0 rounded-lg p-1.5 text-[#8ea4c8] hover:bg-white/10 hover:text-white transition-colors"
                  aria-label="Dismiss notification"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CopyableText({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
      <div className="flex-1 min-w-0">
        {label && <p className="text-[10px] uppercase tracking-wider text-[#8ea4c8]">{label}</p>}
        <p className="text-sm font-mono text-white truncate">{text}</p>
      </div>
      <button
        onClick={handleCopy}
        className={cn(
          "shrink-0 rounded-lg p-2 transition-colors",
          copied ? "bg-emerald-500/20 text-emerald-400" : "text-[#8ea4c8] hover:bg-white/10 hover:text-white",
        )}
        aria-label={copied ? "Copied" : "Copy to clipboard"}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}

const ToastContext = React.createContext<null>(null);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  return <ToastContext.Provider value={null}>{children}</ToastContext.Provider>;
}
