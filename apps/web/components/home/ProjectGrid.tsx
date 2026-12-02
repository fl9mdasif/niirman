import type { Project } from "@niirman/shared";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Reveal } from "./Reveal";

/**
 * The project grid: a scrollable row once there are more than 3 (agent.md §6.5). Reused by
 * the homepage's featured section and the full /projects portfolio page.
 */
export function ProjectGrid({ projects }: { projects: Project[] }) {
  const scrolls = projects.length > 3;

  return (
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
  );
}
