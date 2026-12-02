import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Playfair_Display } from "next/font/google";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

/** Section headings. */
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const title = "Niirman | Design, construction and building materials";
const description =
  "Architectural and structural design, construction supervision, interiors and a building materials market in Chuadanga.";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Niirman",
    locale: "en_US",
    title,
    description,
    images: [{ url: "/hero-main-1400.webp", width: 1400, height: 781, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/hero-main-1400.webp"] },
};

export const viewport: Viewport = { themeColor: "#0f1c1f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hanken.variable} ${playfair.variable} antialiased`}>
      <body>
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
