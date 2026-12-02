"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";

type ToastKind = "success" | "error";
type Toast = { id: number; kind: ToastKind; message: string };

const DISMISS_AFTER_MS = 4500;

/** Local toast state for one client component tree. Pair with <ToastHost toasts={...} onDismiss={...} />. */
export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (kind: ToastKind, message: string) => {
      const id = nextId.current++;
      setToasts((list) => [...list, { id, kind, message }]);
      timers.current.set(id, setTimeout(() => dismiss(id), DISMISS_AFTER_MS));
    },
    [dismiss],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => clearTimeout(timer));
  }, []);

  return { toasts, notify, dismiss };
}

const styles: Record<ToastKind, { card: string; icon: string; title: string }> = {
  success: { card: "border-amber/40", icon: "text-amber", title: "Done" },
  error: { card: "border-red-500/40", icon: "text-red-400", title: "Something went wrong" },
};

/** Fixed bottom-right stack. Errors are announced assertively, successes politely. */
export function ToastHost({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2.5">
      {toasts.map((toast) => {
        const style = styles[toast.kind];
        const Icon = toast.kind === "success" ? CheckCircle2 : XCircle;
        return (
          <div
            key={toast.id}
            role={toast.kind === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border bg-ink p-4 text-cream shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6)] ${style.card}`}
          >
            <Icon aria-hidden="true" className={`mt-0.5 size-5 shrink-0 ${style.icon}`} strokeWidth={1.8} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{style.title}</p>
              <p className="mt-0.5 text-sm break-words text-cream/80">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="grid size-7 shrink-0 place-items-center rounded-lg text-cream/60 hover:bg-cream/10 hover:text-cream"
            >
              <X aria-hidden="true" className="size-4" strokeWidth={1.8} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
