import { Suspense } from "react";
import { Header } from "@/components/Header";
import { ScrollHero } from "@/components/ScrollHero";
import { HomeSectionSkeleton } from "@/components/ui/Skeleton";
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

/** Each data-backed section loads on its own, so a slow API never holds up the rest of the page. */
async function MarketSection() {
  const products = await getFeaturedProducts();
  // A section hides itself when its list is empty, rather than showing a broken grid.
  return products.length > 0 ? <MarketHighlight products={products} /> : null;
}

async function ProjectsSection() {
  const projects = await getFeaturedProjects();
  return projects.length > 0 ? <FeaturedProjects projects={projects} /> : null;
}

export default function Home() {
  return (
    <>
      <Header />
      <main id="top">
        <ScrollHero />
        <TrustStrip />
        <Suspense fallback={<HomeSectionSkeleton kind="product" label="Loading materials" />}>
          <MarketSection />
        </Suspense>
        <ServicesGrid />
        <Suspense fallback={<HomeSectionSkeleton kind="project" label="Loading projects" />}>
          <ProjectsSection />
        </Suspense>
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
