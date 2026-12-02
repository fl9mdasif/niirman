import { Header } from "@/components/Header";
import { ScrollHero } from "@/components/ScrollHero";
import { ConsultationBand } from "@/components/home/ConsultationBand";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { FinalCta } from "@/components/home/FinalCta";
import { Footer } from "@/components/home/Footer";
import { MarketHighlight } from "@/components/home/MarketHighlight";
import { Process } from "@/components/home/Process";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { Stats } from "@/components/home/Stats";
import { TrustStrip } from "@/components/home/TrustStrip";
import { Testimonials } from "@/components/home/Testimonials";
import { getFeaturedProducts, getFeaturedProjects } from "@/lib/api";

export default async function Home() {
  const [products, projects] = await Promise.all([getFeaturedProducts(), getFeaturedProjects()]);

  return (
    <>
      <Header />
      <main id="top">
        <ScrollHero />
        <TrustStrip />
        {/* Sections hide themselves when their list is empty, rather than showing a broken grid. */}
        {products.length > 0 && <MarketHighlight products={products} />}
        <ServicesGrid />
        {projects.length > 0 && <FeaturedProjects projects={projects} />}
        <Process />
        <Stats />
        <ConsultationBand />
        <Testimonials />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
