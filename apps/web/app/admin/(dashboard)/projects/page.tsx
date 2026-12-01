import type { Project } from "@niirman/shared";
import { adminApi, AdminApiError } from "@/lib/admin-api";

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
      <p className="mt-1.5 text-sm text-cream/70">
        The projects shown on the homepage. Adding and editing from here is coming next — for now this lists what is
        in the database.
      </p>

      {error ? (
        <p role="alert" className="mt-6 rounded-xl border border-amber/30 bg-amber/10 p-4 text-sm text-amber">
          {error}
        </p>
      ) : projects.length === 0 ? (
        <p className="mt-10 text-center text-sm text-cream/60">No projects yet.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-cream/10">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-cream/10 text-xs text-cream/60 uppercase">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Featured</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-b border-cream/5 last:border-0 odd:bg-cream/[0.02]">
                  <td className="px-4 py-3 font-medium text-cream">{project.name.en}</td>
                  <td className="px-4 py-3 text-cream/80">{project.location.en}</td>
                  <td className="px-4 py-3 text-cream/80">{project.status}</td>
                  <td className="px-4 py-3 text-cream/80">{project.type}</td>
                  <td className="px-4 py-3 text-cream/80">{project.featured ? "Yes" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
