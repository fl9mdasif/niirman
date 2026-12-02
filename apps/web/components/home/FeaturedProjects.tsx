import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@niirman/shared";
import { ProjectGrid } from "./ProjectGrid";
import { Reveal } from "./Reveal";

/**
 * Featured projects (agent.md §6.5): the homepage's subset, with a "View all" link to the
 * full /projects portfolio page.
 */
export function FeaturedProjects({ projects }: { projects: Project[] }) {
  return (
    <section id="projects" aria-labelledby="projects-title" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="projects-title" className="font-display text-3xl text-cream sm:text-4xl md:text-[2.75rem]">
            Featured Projects
          </h2>
          <Link
            href="/projects"
            className="group font-body flex min-h-11 items-center gap-2 text-sm font-medium text-amber hover:text-amber/80"
          >
            View all projects
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <ProjectGrid projects={projects} />
      </div>
    </section>
  );
}
