import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@niirman/shared";
import { ProjectGrid } from "./ProjectGrid";
import { Reveal } from "./Reveal";

const viewAllLink = "group font-body flex min-h-11 items-center gap-2 text-sm font-medium text-amber hover:text-amber/80";

/**
 * Featured projects (agent.md §6.5): the homepage's subset, with a "View all" link to the
 * full /projects portfolio page. On small screens that link moves below the carousel instead
 * of crowding the heading row.
 */
export function FeaturedProjects({ projects }: { projects: Project[] }) {
  return (
    <section id="projects" aria-labelledby="projects-title" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="projects-title" className="font-display text-3xl text-cream sm:text-4xl md:text-[2.75rem]">
            Featured Projects
          </h2>
          <Link href="/projects" className={`hidden sm:flex ${viewAllLink}`}>
            View all projects
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <Reveal as="p" className="font-body mt-3 max-w-2xl text-base text-pretty text-cream/75 sm:text-lg">
          A look at the villas, residences and commercial builds we&apos;ve designed and delivered across Khulna —
          each one planned for durability, natural light and everyday living.
        </Reveal>

        <ProjectGrid projects={projects} carousel />

        <div className="mt-6 flex justify-center sm:hidden">
          <Link href="/projects" className={viewAllLink}>
            View all projects
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
