import { Suspense } from "react";
import type { Metadata } from "next";
import { CardGridSkeleton, FilterRowSkeleton } from "@/components/ui/Skeleton";
import { ConsultationCard } from "@/components/ConsultationCard";
import { Header } from "@/components/Header";
import { PageHeader } from "@/components/PageHeader";
import { Footer } from "@/components/home/Footer";
import { FilterableProjectGrid } from "@/components/projects/FilterableProjectGrid";
import { getProjects } from "@/lib/api";

export const metadata: Metadata = {
  title: "Our Projects | Niirman",
  description: "Completed, ongoing and upcoming projects by Niirman in Chuadanga.",
  alternates: { canonical: "/projects" },
};

async function ProjectsList() {
  const projects = await getProjects();
  return projects.length === 0 ? (
    <p className="font-body text-center text-cream/70">Projects will appear here once the portfolio is ready.</p>
  ) : (
    <FilterableProjectGrid projects={projects} />
  );
}

export default function ProjectsPage() {
  return (
    <>
      <Header />
      <main>
        <PageHeader crumb="Projects" title="Our Projects" subtitle="Completed, ongoing and upcoming work." />

        <div className="mx-auto max-w-7xl px-5 pb-16 md:px-9 md:pb-24">
          <Suspense
            fallback={
              <div className="space-y-8">
                <FilterRowSkeleton />
                <CardGridSkeleton kind="project" count={6} label="Loading projects" columns={3} />
              </div>
            }
          >
            <ProjectsList />
          </Suspense>
        </div>

        <section className="border-t border-cream/10 py-16 md:py-20">
          <div className="mx-auto max-w-2xl px-5 md:px-9">
            <h2 className="font-display text-center text-2xl text-cream sm:text-3xl">Have a similar project in mind?</h2>
            <div className="mt-8">
              <ConsultationCard />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
