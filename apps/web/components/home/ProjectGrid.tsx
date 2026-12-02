"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Project } from "@niirman/shared";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Reveal } from "./Reveal";

const arrow =
  "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-cream/20 bg-ink/85 text-cream/80 backdrop-blur-sm transition-colors duration-200 hover:border-amber/50 hover:text-amber disabled:cursor-not-allowed disabled:opacity-40";

/**
 * The project grid: a plain responsive grid, or — with `carousel` — a scroll-snap row with
 * prev/next arrows instead of a visible scrollbar. The homepage's featured section uses the
 * carousel; the paginated /projects portfolio page always uses the grid.
 */
export function ProjectGrid({
  projects,
  columns = 3,
  carousel = false,
}: {
  projects: Project[];
  columns?: 3 | 4;
  carousel?: boolean;
}) {
  const scrolls = carousel && projects.length > 3;
  const gridCols = columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3";
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    if (!scrolls) return;
    const el = track.current;
    if (!el) return;
    const update = () => {
      setAtStart(el.scrollLeft <= 1);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [scrolls, projects.length]);

  function scrollByCard(direction: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const amount = (card?.getBoundingClientRect().width ?? el.clientWidth) + 24;
    el.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  const list = (
    <Reveal
      mode="stagger"
      as="ul"
      className={scrolls ? "flex snap-x snap-mandatory gap-6 pb-1" : `mt-10 grid gap-6 ${gridCols}`}
    >
      {projects.map((project) => (
        <li key={project.id} className={scrolls ? "w-[78vw] max-w-sm shrink-0 snap-start" : ""}>
          <ProjectCard project={project} />
        </li>
      ))}
    </Reveal>
  );

  if (!scrolls) return list;

  return (
    <div className="relative mt-10">
      <button
        type="button"
        onClick={() => scrollByCard(-1)}
        disabled={atStart}
        aria-label="Previous project"
        className={`${arrow} left-0 -translate-x-1/3 sm:translate-x-0`}
      >
        <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2} />
      </button>
      {/* overflow-hidden here clips the native scrollbar track, which the inner element's
          negative margin pushes just past this wrapper's bottom edge — works even where
          `scrollbar-width`/`::-webkit-scrollbar` (see .no-scrollbar) aren't honoured. */}
      <div className="overflow-hidden">
        <div ref={track} className="no-scrollbar -mx-5 -mb-5 overflow-x-auto px-5 pb-5 md:-mx-9 md:px-9">
          {list}
        </div>
      </div>
      <button
        type="button"
        onClick={() => scrollByCard(1)}
        disabled={atEnd}
        aria-label="Next project"
        className={`${arrow} right-0 translate-x-1/3 sm:translate-x-0`}
      >
        <ChevronRight aria-hidden="true" className="size-4" strokeWidth={2} />
      </button>
    </div>
  );
}
