import type { ReactNode } from "react";

const labelClass = "pointer-events-none absolute top-2 left-3.5 text-xs tracking-wider text-cream/70 uppercase";

/** Shared input/textarea classes for a FormField's child control. */
export const formFieldInput =
  "min-h-14 w-full rounded-xl border border-cream/20 bg-cream/5 px-3.5 pt-6 pb-1.5 text-base text-cream [color-scheme:dark] focus:border-amber";

/** Floating-label field wrapper shared by every form on the site (BuyNowModal, ContactForm). */
export function FormField({
  id,
  label,
  help,
  error,
  children,
}: {
  id: string;
  label: string;
  help?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="relative">
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        {children}
      </div>
      {help && !error && <p className="font-body mt-1 px-1 text-xs text-cream/60">{help}</p>}
      {error && (
        <p className="font-body mt-1 px-1 text-xs text-amber" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
