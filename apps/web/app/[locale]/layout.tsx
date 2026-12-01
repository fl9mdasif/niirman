import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Hind_Siliguri, Playfair_Display } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";
import "../globals.css";

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

/** Section headings on English pages. */
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

/** All Bangla text, headings included. */
const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  const locale = await getLocale();
  const title = t("title");
  const description = t("description");

  return {
    metadataBase: siteUrl,
    title,
    description,
    // Every language shares one address, so there is a single canonical URL.
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      siteName: "Niirman",
      locale: locale === "bn" ? "bn_BD" : "en_US",
      title,
      description,
      images: [{ url: "/hero-main-1400.webp", width: 1400, height: 781, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/hero-main-1400.webp"] },
  };
}

export const viewport: Viewport = { themeColor: "#0f1c1f" };

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${hanken.variable} ${playfair.variable} ${hind.variable} antialiased`}>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
