import Link from "next/link";
import { Hind_Siliguri } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/home/Footer";
import { calculatorCopy } from "@/lib/calculator-copy";
import { siteUrl } from "@/lib/site";
import { CalculatorClient } from "./CalculatorClient";
import "./calculator-print.css";

const hind = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-calculator-bn" });

export function CalculatorPage({ locale }: { locale: "en" | "bn" }) {
  const t = calculatorCopy[locale];
  const route = locale === "bn" ? "/bn/construction-cost-calculator" : "/construction-cost-calculator";
  const structuredData = {
    "@context": "https://schema.org", "@graph": [
      { "@type": "WebPage", name: t.title, description: t.subtitle, inLanguage: locale, url: new URL(route, siteUrl).toString() },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: locale === "bn" ? "হোম" : "Home", item: siteUrl.toString() },
        { "@type": "ListItem", position: 2, name: t.nav, item: new URL(route, siteUrl).toString() },
      ] },
    ],
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    <Header />
    <main lang={locale} className={locale === "bn" ? hind.variable : undefined}>
      <div className="mx-auto max-w-7xl px-5 pt-28 pb-9 md:px-9">
        <nav aria-label={locale === "bn" ? "বর্তমান অবস্থান" : "Breadcrumb"} className="flex items-center gap-2 text-sm text-cream/60"><Link href="/">{locale === "bn" ? "হোম" : "Home"}</Link><span aria-hidden="true">/</span><span className="text-cream/85">{t.nav}</span></nav>
        <div aria-hidden="true" className="mt-6 h-0.5 w-12 bg-amber" />
        <h1 className="font-display mt-4 max-w-4xl text-4xl leading-tight text-cream sm:text-5xl">{t.title}</h1>
        <p className="font-body mt-4 max-w-2xl text-lg text-cream/75">{t.subtitle}</p>
      </div>
      <CalculatorClient locale={locale} />
      <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-16 md:grid-cols-3 md:px-9">{t.guides.map(([title, body]) => <article key={title} className="rounded-2xl border border-cream/10 bg-glass p-5"><h2 className="font-display text-xl text-cream">{title}</h2><p className="mt-3 text-sm leading-relaxed text-cream/70">{body}</p></article>)}</section>
      <section className="mx-auto max-w-5xl px-5 pb-20 md:px-9">
        <h2 className="font-display text-3xl text-cream">{t.faqTitle}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">{t.faqs.map(([question, answer]) => <article key={question} className="rounded-2xl border border-cream/10 bg-glass p-5"><h3 className="font-semibold text-cream">{question}</h3><p className="mt-2 text-sm leading-relaxed text-cream/70">{answer}</p></article>)}</div>
      </section>
    </main>
    <Footer />
  </>;
}
