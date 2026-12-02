import type { Metadata } from "next";
import { CalculatorPage } from "./CalculatorPage";

export const metadata: Metadata = {
  title: "Construction Cost Calculator Bangladesh | Niirman",
  description: "Estimate house construction costs in Bangladesh with land measurement, floor area, material quantities, labour and a downloadable budget report.",
  alternates: { canonical: "/construction-cost-calculator", languages: { en: "/construction-cost-calculator", bn: "/bn/construction-cost-calculator", "x-default": "/construction-cost-calculator" } },
  openGraph: { title: "Construction Cost Calculator Bangladesh | Niirman", description: "A free, transparent preliminary construction budget calculator for Bangladesh.", url: "/construction-cost-calculator", images: ["/hero-main-1400.webp"] },
  twitter: { card: "summary_large_image", title: "Construction Cost Calculator Bangladesh | Niirman", description: "A free preliminary construction budget calculator for Bangladesh.", images: ["/hero-main-1400.webp"] },
};

export default function Page() { return <CalculatorPage locale="en" />; }
