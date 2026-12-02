import type { ReactNode } from "react";

/** Title, one-line description and an optional action area, shared by every admin page. */
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl text-cream">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-cream/65">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </header>
  );
}
