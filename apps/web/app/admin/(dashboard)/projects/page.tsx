import type { Project } from "@niirman/shared";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { ProjectsManager } from "./ProjectsManager";

// Always fetches fresh from apps/api (cache: "no-store") — not meant to be instant-navigable.
export const instant = false;

export default async function AdminProjectsPage() {
  let projects: Project[] = [];
  let error: string | null = null;
  try {
    projects = await adminApi<Project[]>("/admin/projects");
  } catch (e) {
    error = e instanceof AdminApiError ? e.message : "Could not load projects";
  }

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl text-cream">Projects</h1>
      <p className="mt-1.5 text-sm text-cream/70">The projects shown on the homepage.</p>
      {error ? (
        <p role="alert" className="mt-6 rounded-xl border border-amber/30 bg-amber/10 p-4 text-sm text-amber">
          {error}
        </p>
      ) : (
        <ProjectsManager initialProjects={projects} />
      )}
    </div>
  );
}
