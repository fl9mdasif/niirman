import { BookingCard } from "@/components/BookingCard";
import { Header } from "@/components/Header";
import { ScrollHero } from "@/components/ScrollHero";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { MarketHighlight } from "@/components/home/MarketHighlight";
import { Process } from "@/components/home/Process";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { Stats } from "@/components/home/Stats";
import { TrustStrip } from "@/components/home/TrustStrip";
import { getFeaturedProducts, getFeaturedProjects } from "@/lib/api";

export default async function Home() {
  const [products, projects] = await Promise.all([getFeaturedProducts(), getFeaturedProjects()]);

  return (
    <>
      <Header />
      <main id="top">
        <ScrollHero />
        <TrustStrip />
        {products.length > 0 && <MarketHighlight products={products} />}
        <ServicesGrid />
        {projects.length > 0 && <FeaturedProjects projects={projects} />}
        <Process />
        <Stats />

        <section id="book" className="mx-auto grid max-w-6xl scroll-mt-12 items-center gap-10 px-5 py-24 md:grid-cols-2 md:px-9">
          <div>
            <h2 className="text-4xl leading-tight font-light text-balance md:text-5xl">
              Book a <em className="font-normal text-amber">private viewing.</em>
            </h2>
            <p className="mt-4 max-w-md text-lg text-cream/80">Choose your dates and the number of guests.</p>
          </div>
          <BookingCard />
        </section>

        {/* Placeholders until real content is supplied. */}
        <div className="mx-auto grid max-w-6xl gap-10 border-t border-cream/10 px-5 py-20 md:grid-cols-2 md:px-9">
          <section id="reviews" className="scroll-mt-24">
            <h2 className="text-3xl font-light">Reviews</h2>
            <p className="mt-3 text-cream/75">Guest reviews will appear here once they are published.</p>
          </section>
          <section id="host" className="scroll-mt-24">
            <h2 className="text-3xl font-light">The Host</h2>
            <p className="mt-3 text-cream/75">Host details and contact information will appear here.</p>
          </section>
        </div>
      </main>
      <footer className="border-t border-cream/10 px-5 py-8 text-sm text-cream/60 md:px-9">Niirman</footer>
    </>
  );
}
