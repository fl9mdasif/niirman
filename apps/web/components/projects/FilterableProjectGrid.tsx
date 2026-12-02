"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { projectStatuses, projectTypes, type Project, type ProjectStatus, type ProjectType } from "@niirman/shared";
import { ProjectGrid } from "@/components/home/ProjectGrid";
import { Pagination } from "@/components/ui/Pagination";

type StatusFilter = ProjectStatus | "all";
type TypeFilter = ProjectType | "all";

const statusLabels: Record<ProjectStatus, string> = {
  completed: "Completed",
  ongoing: "Ongoing",
  upcoming: "Upcoming",
};
const typeLabels: Record<ProjectType, string> = {
  residential: "Residential",
  commercial: "Commercial",
  religious: "Religious",
  interior: "Interior",
};

/** 3 cards a row, 3 rows a page. */
const PAGE_SIZE = 9;

function StatusDropdown({ value, onChange }: { value: StatusFilter; onChange: (value: StatusFilter) => void }) {
  return (
    <div className="relative">
      <select
        aria-label="Filter by status"
        value={value}
        onChange={(e) => onChange(e.target.value as StatusFilter)}
        className="min-h-11 appearance-none rounded-full border border-cream/20 bg-glass py-2 pr-10 pl-4 text-sm font-medium text-cream/90 transition-colors duration-200 hover:border-amber/50 focus-visible:border-amber"
      >
        <option className="bg-ink" value="all">
          All statuses
        </option>
        {projectStatuses.map((status) => (
          <option className="bg-ink" key={status} value={status}>
            {statusLabels[status]}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-cream/60"
      />
    </div>
  );
}

function TypeDropdown({ value, onChange }: { value: TypeFilter; onChange: (value: TypeFilter) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  const label = value === "all" ? "Type" : typeLabels[value];

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((o) => !o)}
        className={`flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors duration-200 ${
          value === "all"
            ? "border-cream/20 bg-glass text-cream/90 hover:border-amber/50"
            : "border-amber bg-amber text-ink"
        }`}
      >
        {value === "all" && <Plus aria-hidden="true" className="size-4" strokeWidth={2} />}
        {label}
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Filter by type"
          className="absolute top-full left-0 z-10 mt-2 w-44 overflow-hidden rounded-xl border border-cream/20 bg-ink py-1 shadow-lg"
        >
          {(["all", ...projectTypes] as TypeFilter[]).map((chip) => {
            const isActive = chip === value;
            return (
              <li key={chip}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => {
                    onChange(chip);
                    setOpen(false);
                  }}
                  className={`block w-full px-4 py-2 text-left text-sm transition-colors duration-150 ${
                    isActive ? "bg-amber/15 text-amber" : "text-cream/80 hover:bg-cream/5 hover:text-cream"
                  }`}
                >
                  {chip === "all" ? "All types" : typeLabels[chip]}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** The /projects page's status + type filters and paginated grid. The homepage's featured section has neither. */
export function FilterableProjectGrid({ projects }: { projects: Project[] }) {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [type, setType] = useState<TypeFilter>("all");
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);

  const filtered = projects
    .filter((p) => status === "all" || p.status === status)
    .filter((p) => type === "all" || p.type === type);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function changePage(next: number) {
    setPage(Math.min(pageCount, Math.max(1, next)));
    top.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  return (
    <div ref={top} className="space-y-3">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <StatusDropdown
          value={status}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />
        <TypeDropdown
          value={type}
          onChange={(next) => {
            setType(next);
            setPage(1);
          }}
        />
      </div>

      {shown.length === 0 ? (
        <p className="font-body mt-12 text-center text-cream/70">No projects match this filter yet.</p>
      ) : (
        <>
          <ProjectGrid projects={shown} columns={3} />
          <Pagination page={page} pageCount={pageCount} onChange={changePage} />
        </>
      )}
    </div>
  );
}
