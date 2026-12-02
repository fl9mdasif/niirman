import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { adminCard } from "./ui";

/** One "recent activity" box on the Overview: a title, a link to the full list, and up to five rows. */
export function ActivityCard({ title, icon: Icon, href, empty, notice, className = "", children }: {
  title: string;
  icon: LucideIcon;
  href: string;
  /** Shown when there are no rows. */
  empty: string;
  /** A problem loading this box (for example Cal.com is unreachable); the rest of the page still works. */
  notice?: string | null;
  className?: string;
  children: ReactNode[];
}) {
  return (
    <section className={`${adminCard} flex flex-col p-5 ${className}`} aria-label={title}>
      <header className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-medium text-cream">
          <Icon aria-hidden="true" className="size-4 text-amber" strokeWidth={1.8} />
          {title}
        </h2>
        <Link href={href} className="inline-flex min-h-11 items-center gap-1 text-xs font-medium text-amber hover:text-amber/80">
          View all <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      </header>
      {notice ? (
        <p role="alert" className="py-6 text-sm text-amber">{notice}</p>
      ) : children.length === 0 ? (
        <p className="py-6 text-sm text-cream/55">{empty}</p>
      ) : (
        <ul className="mt-1 divide-y divide-cream/10">{children}</ul>
      )}
    </section>
  );
}

/** Shared look for a clickable row inside an ActivityCard. */
export const activityRow =
  "-mx-2 flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-cream/5";
