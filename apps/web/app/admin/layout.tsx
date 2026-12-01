import type { Metadata } from "next";
import { Hanken_Grotesk, Playfair_Display } from "next/font/google";
import "../globals.css";

// The admin dashboard is its own root layout — English only, no next-intl provider, and
// never indexed. It intentionally does not touch anything under app/[locale].

const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] });

// The whole admin area is request-specific (auth cookie, live database reads) and must
// never be prerendered as a static shell.
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Niirman Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hanken.variable} ${playfair.variable} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
