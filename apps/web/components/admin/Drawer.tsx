"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

/**
 * A right-hand panel built on the native <dialog>: focus is trapped, Esc closes it and a click on
 * the dim backdrop closes it. The caller owns `open` and clears it in `onClose`.
 */
export function Drawer({
  open, onClose, title, subtitle, children, footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => { if (event.target === ref.current) onClose(); }}
      className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-xl bg-transparent p-0 text-cream backdrop:bg-black/60 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex h-full flex-col border-l border-cream/10 bg-shade shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-cream/10 px-6 py-5">
          <div className="min-w-0">
            <h2 className="font-display truncate text-2xl text-cream">{title}</h2>
            {subtitle && <p className="mt-1 text-xs text-cream/60">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-11 shrink-0 place-items-center rounded-full text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="border-t border-cream/10 px-6 py-4">{footer}</footer>}
      </div>
    </dialog>
  );
}
