"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Calculator, ClipboardList, Inbox, LayoutDashboard, LineChart, LogOut, Megaphone, Package } from "lucide-react";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/leads", label: "Leads", icon: Inbox },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/sales", label: "Sales", icon: LineChart },
  { href: "/admin/calculator", label: "Cost Calculator", icon: Calculator },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/projects", label: "Projects", icon: Megaphone },
];

export function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <nav className="flex shrink-0 flex-col border-cream/10 bg-shade lg:w-60 lg:border-r">
      <div className="flex items-center justify-between border-b border-cream/10 px-5 py-4 lg:block lg:border-b-0">
        <p className="font-display text-lg text-cream">Niirman</p>
        <p className="hidden text-xs text-cream/50 lg:mt-0.5 lg:block">Admin dashboard</p>
      </div>

      <ul className="flex flex-1 gap-1 overflow-x-auto px-3 py-3 lg:flex-col lg:overflow-visible">
        {links.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2.5 rounded-xl px-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  active ? "bg-amber/15 text-amber" : "text-cream/75 hover:bg-cream/5 hover:text-cream"
                }`}
              >
                <Icon aria-hidden="true" className="size-4.5 shrink-0" strokeWidth={1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-cream/10 px-5 py-4">
        <p className="truncate text-xs text-cream/50">{email}</p>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="mt-2 flex min-h-11 items-center gap-2 text-sm font-medium text-cream/75 hover:text-cream disabled:opacity-60"
        >
          <LogOut aria-hidden="true" className="size-4" strokeWidth={1.8} />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </nav>
  );
}
