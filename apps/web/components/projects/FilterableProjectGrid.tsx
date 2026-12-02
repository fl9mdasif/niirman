"use client";

import { useRef, useState } from "react";
import { projectStatuses, type Project, type ProjectStatus } from "@niirman/shared";
import { ProjectGrid } from "@/components/home/ProjectGrid";
import { Pagination } from "@/components/ui/Pagination";

type Filter = ProjectStatus | "all";

const statusLabels: Record<ProjectStatus, string> = {
  completed: "Completed",
  ongoing: "Ongoing",
  upcoming: "Upcoming",
};

/** Same on every screen size: 8 projects per page. */
const PAGE_SIZE = 8;

/** The /projects page's status filter + paginated grid. The homepage's featured section has neither. */
export function FilterableProjectGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);

  const filtered = filter === "all" ? projects : projects.filter((p) => p.status === filter);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const chips: Filter[] = ["all", ...projectStatuses];

  function changeFilter(next: Filter) {
    setFilter(next);
    setPage(1);
  }

  function changePage(next: number) {
    setPage(Math.min(pageCount, Math.max(1, next)));
    top.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  return (
    <div ref={top}>
      <ul className="flex flex-wrap justify-center gap-2.5" aria-label="Filter by status">
        {chips.map((chip) => {
          const active = chip === filter;
          return (
            <li key={chip}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => changeFilter(chip)}
                className={`min-h-11 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                  active
                    ? "border-amber bg-amber text-ink"
                    : "border-cream/20 text-cream/80 hover:border-amber/50 hover:text-cream"
                }`}
              >
                {chip === "all" ? "All" : statusLabels[chip]}
              </button>
            </li>
          );
        })}
      </ul>

      {shown.length === 0 ? (
        <p className="font-body mt-12 text-center text-cream/70">No projects match this filter yet.</p>
      ) : (
        <>
          <ProjectGrid projects={shown} />
          <Pagination page={page} pageCount={pageCount} onChange={changePage} />
        </>
      )}
    </div>
  );
}
