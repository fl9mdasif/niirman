"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import type { Project } from "@niirman/shared";
import {
  blankProject,
  formToPayload,
  projectPayloadFromProject,
  projectToForm,
  ProjectForm,
  type ProjectFormValues,
} from "./ProjectForm";
import { ToastHost, useToast } from "../Toast";

type Mode = { kind: "create" } | { kind: "edit"; project: Project };

async function parseError(response: Response) {
  const body = await response.json().catch(() => null);
  return (body && typeof body === "object" && "error" in body && String(body.error)) || "Something went wrong";
}

export function ProjectsManager({ initialProjects }: { initialProjects: Project[] }) {
  const [projects, setProjects] = useState(initialProjects);
  const [mode, setMode] = useState<Mode | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [togglingFeatured, setTogglingFeatured] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const { toasts, notify, dismiss } = useToast();

  function openCreate() {
    setFormError(null);
    setMode({ kind: "create" });
    dialog.current?.showModal();
  }

  function openEdit(project: Project) {
    setFormError(null);
    setMode({ kind: "edit", project });
    dialog.current?.showModal();
  }

  async function handleSubmit(values: ProjectFormValues) {
    setSubmitting(true);
    setFormError(null);
    try {
      const payload = formToPayload(values);
      const editing = mode?.kind === "edit" ? mode.project : null;
      const response = await fetch(editing ? `/api/admin/projects/${editing.id}` : "/api/admin/projects", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const message = await parseError(response);
        setFormError(message);
        notify("error", `Could not save the project. ${message}`);
        return;
      }
      const saved: Project = await response.json();
      setProjects((list) => (editing ? list.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...list]));
      dialog.current?.close();
      setMode(null);
      notify("success", editing ? `"${saved.name}" was updated.` : `"${saved.name}" was added.`);
    } catch {
      setFormError("Could not reach the server");
      notify("error", "Could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(project: Project) {
    if (!confirm(`Delete "${project.name}"? This can't be undone.`)) return;
    setDeleting(project.id);
    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, { method: "DELETE" });
      if (response.ok || response.status === 404) {
        setProjects((list) => list.filter((p) => p.id !== project.id));
        notify("success", `"${project.name}" was deleted.`);
      } else {
        notify("error", `Could not delete the project. ${await parseError(response)}`);
      }
    } catch {
      notify("error", "Could not reach the server. Check your connection and try again.");
    } finally {
      setDeleting(null);
    }
  }

  async function toggleFeatured(project: Project) {
    const nextFeatured = !project.featured;
    setTogglingFeatured(project.id);
    setProjects((list) => list.map((p) => (p.id === project.id ? { ...p, featured: nextFeatured } : p)));
    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...projectPayloadFromProject(project), featured: nextFeatured }),
      });
      if (!response.ok) {
        setProjects((list) => list.map((p) => (p.id === project.id ? project : p)));
        notify("error", `Could not update featured status. ${await parseError(response)}`);
      } else {
        notify("success", nextFeatured ? `"${project.name}" is now featured.` : `"${project.name}" is no longer featured.`);
      }
    } catch {
      setProjects((list) => list.map((p) => (p.id === project.id ? project : p)));
      notify("error", "Could not reach the server. Check your connection and try again.");
    } finally {
      setTogglingFeatured(null);
    }
  }

  return (
    <div className="mt-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="flex min-h-11 items-center gap-2 rounded-full bg-amber px-5 text-sm font-semibold text-ink hover:bg-amber/90"
        >
          <Plus aria-hidden="true" className="size-4" strokeWidth={2} />
          Add project
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="mt-10 text-center text-sm text-cream/60">No projects yet. Add the first one above.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-cream/10">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-cream/10 text-xs text-cream/60 uppercase">
                <th className="px-4 py-3 font-medium">
                  <span className="sr-only">Image</span>
                </th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">
                  <span className="sr-only">Featured</span>
                </th>
                <th className="px-4 py-3 font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-b border-cream/5 last:border-0 odd:bg-cream/[0.02]">
                  <td className="px-4 py-3">
                    <Image
                      src={project.image.src}
                      alt=""
                      width={40}
                      height={40}
                      unoptimized={project.image.src.endsWith(".svg")}
                      className="size-10 rounded-lg border border-cream/15 object-cover"
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-cream">{project.name}</td>
                  <td className="px-4 py-3 text-cream/80">{project.location}</td>
                  <td className="px-4 py-3 text-cream/80">{project.status}</td>
                  <td className="px-4 py-3 text-cream/80">{project.type}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(project)}
                      disabled={togglingFeatured === project.id}
                      aria-pressed={project.featured}
                      aria-label={project.featured ? `Unfeature ${project.name}` : `Feature ${project.name}`}
                      className={`grid size-9 place-items-center rounded-lg hover:bg-amber/15 disabled:opacity-50 ${
                        project.featured ? "text-amber" : "text-cream/40 hover:text-amber"
                      }`}
                    >
                      <Star aria-hidden="true" className="size-4" strokeWidth={1.8} fill={project.featured ? "currentColor" : "none"} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(project)}
                        aria-label={`Edit ${project.name}`}
                        className="grid size-9 place-items-center rounded-lg text-cream/70 hover:bg-cream/10 hover:text-cream"
                      >
                        <Pencil aria-hidden="true" className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        disabled={deleting === project.id}
                        aria-label={`Delete ${project.name}`}
                        className="grid size-9 place-items-center rounded-lg text-cream/70 hover:bg-amber/15 hover:text-amber disabled:opacity-50"
                      >
                        <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.8} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <dialog
        ref={dialog}
        onClose={() => setMode(null)}
        aria-label={mode?.kind === "edit" ? "Edit project" : "Add project"}
        className="m-0 max-h-dvh w-full max-w-2xl bg-transparent p-0 backdrop:bg-shade/80 backdrop:backdrop-blur-sm sm:m-auto"
      >
        <div className="max-h-dvh overflow-y-auto rounded-t-3xl border border-cream/10 bg-ink p-6 text-cream sm:rounded-3xl">
          <h2 className="font-display text-xl">{mode?.kind === "edit" ? "Edit project" : "Add project"}</h2>
          {mode && (
            <div className="mt-5">
              <ProjectForm
                initial={mode.kind === "edit" ? projectToForm(mode.project) : blankProject}
                onSubmit={handleSubmit}
                onCancel={() => dialog.current?.close()}
                submitting={submitting}
                error={formError}
              />
            </div>
          )}
        </div>
      </dialog>

      <ToastHost toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
