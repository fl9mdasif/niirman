import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Project } from "@niirman/shared";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Reveal } from "./Reveal";

/**
 * Featured projects (agent.md §6.5). Three or fewer sit in a grid; more become a swipeable
 * row with scroll snapping, which needs no carousel library and keeps keyboard scrolling intact.
 */
export function FeaturedProjects({ projects }: { projects: Project[] }) {
  const t = useTranslations("Projects");
  const scrolls = projects.length > 3;

  return (
    <section id="projects" aria-labelledby="projects-title" className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-9">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="projects-title" className="font-display text-3xl text-cream sm:text-4xl md:text-[2.75rem]">
            {t("title")}
          </h2>
          <a
            href="#projects"
            className="group font-body flex min-h-11 items-center gap-2 text-sm font-medium text-amber hover:text-amber/80"
          >
            {t("viewAll")}
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </a>
        </Reveal>

        <Reveal
          mode="stagger"
          as="ul"
          className={
            scrolls
              ? "-mx-5 mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 md:-mx-9 md:px-9"
              : "mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {projects.map((project) => (
            <li key={project.id} className={scrolls ? "w-[78vw] max-w-sm shrink-0 snap-start" : ""}>
              <ProjectCard project={project} />
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
