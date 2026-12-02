import type { Metadata } from "next";
import { CalculatorPage } from "@/app/construction-cost-calculator/CalculatorPage";

export const metadata: Metadata = {
  title: "বাড়ি নির্মাণ খরচের হিসাব বাংলাদেশ | Niirman",
  description: "জমির মাপ, তলার আয়তন, নির্মাণসামগ্রী ও শ্রমিক খরচ দিয়ে বাংলাদেশে বাড়ি নির্মাণের আনুমানিক বাজেট হিসাব করুন।",
  alternates: { canonical: "/bn/construction-cost-calculator", languages: { en: "/construction-cost-calculator", bn: "/bn/construction-cost-calculator", "x-default": "/construction-cost-calculator" } },
  openGraph: { title: "নির্মাণ খরচের হিসাব | Niirman", description: "বাংলাদেশে নির্মাণ বাজেটের বিনামূল্যের প্রাথমিক হিসাব।", url: "/bn/construction-cost-calculator", images: ["/hero-main-1400.webp"] },
  twitter: { card: "summary_large_image", title: "নির্মাণ খরচের হিসাব | Niirman", description: "বাংলাদেশে নির্মাণ বাজেটের প্রাথমিক হিসাব।", images: ["/hero-main-1400.webp"] },
};

export default function Page() { return <CalculatorPage locale="bn" />; }
