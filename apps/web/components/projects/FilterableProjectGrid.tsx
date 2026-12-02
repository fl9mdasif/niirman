"use client";

import { useState } from "react";
import { projectStatuses, type Project, type ProjectStatus } from "@niirman/shared";
import { ProjectGrid } from "@/components/home/ProjectGrid";

type Filter = ProjectStatus | "all";

const statusLabels: Record<ProjectStatus, string> = {
  completed: "Completed",
  ongoing: "Ongoing",
  upcoming: "Upcoming",
};

/** The /projects page's status filter + grid. The homepage's featured section has no filter. */
export function FilterableProjectGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = filter === "all" ? projects : projects.filter((p) => p.status === filter);
  const chips: Filter[] = ["all", ...projectStatuses];

  return (
    <>
      <ul className="flex flex-wrap justify-center gap-2.5" aria-label="Filter by status">
        {chips.map((chip) => {
          const active = chip === filter;
          return (
            <li key={chip}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(chip)}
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
        <ProjectGrid projects={shown} />
      )}
    </>
  );
}
