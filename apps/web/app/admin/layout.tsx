import type { Metadata } from "next";

// Never indexed. The <html>/<body> shell comes from the shared root layout (app/layout.tsx).

// The whole admin area is request-specific (auth cookie, live database reads) and must
// never be prerendered as a static shell.
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Niirman Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh">{children}</div>;
}
