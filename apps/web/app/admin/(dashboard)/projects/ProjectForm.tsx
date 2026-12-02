"use client";

import { useId, useState, type FormEvent } from "react";
import { projectStatuses, projectTypes, type Project } from "@niirman/shared";
import { ImageUpload } from "../ImageUpload";
import { RichTextEditor } from "../RichTextEditor";

export type ProjectFormValues = {
  slug: string;
  name: string;
  location: string;
  description: string;
  status: string;
  type: string;
  landKatha: string; // empty = null
  floors: string; // empty = null
  imageSrc: string;
  imageAlt: string;
  /** How imageSrc is cropped, chosen here at upload time; picks the detail page's layout. */
  imageAspect: "16:9" | "9:16";
  featured: boolean;
};

export const blankProject: ProjectFormValues = {
  slug: "",
  name: "",
  location: "",
  description: "",
  status: projectStatuses[0],
  type: projectTypes[0],
  landKatha: "",
  floors: "",
  imageSrc: "/placeholder.svg",
  imageAlt: "",
  imageAspect: "16:9",
  featured: false,
};

export function projectToForm(project: Project): ProjectFormValues {
  return {
    slug: project.slug,
    name: project.name,
    location: project.location,
    description: project.description,
    status: project.status,
    type: project.type,
    landKatha: project.landKatha === null ? "" : String(project.landKatha),
    floors: project.floors === null ? "" : String(project.floors),
    imageSrc: project.image.src,
    imageAlt: project.image.alt,
    imageAspect: project.imageAspect,
    featured: project.featured,
  };
}

/** Turns the form's flat values into the JSON body apps/api expects. */
export function formToPayload(values: ProjectFormValues) {
  return {
    slug: values.slug.trim(),
    name: values.name.trim(),
    location: values.location.trim(),
    description: values.description.trim(),
    status: values.status,
    type: values.type,
    landKatha: values.landKatha.trim() === "" ? null : Number(values.landKatha),
    floors: values.floors.trim() === "" ? null : Number(values.floors),
    imageSrc: values.imageSrc.trim(),
    imageAlt: values.imageAlt.trim(),
    imageAspect: values.imageAspect,
    featured: values.featured,
  };
}

/** Same payload shape as formToPayload, built from a saved Project row — used by the table's inline star toggle. */
export function projectPayloadFromProject(project: Project) {
  return formToPayload(projectToForm(project));
}

const field =
  "min-h-11 w-full rounded-lg border border-cream/20 bg-cream/5 px-3 py-2 text-sm text-cream focus:border-amber";
const label = "mb-1 block text-xs font-medium tracking-wide text-cream/70 uppercase";

function Field({ htmlFor, children, label: text }: { htmlFor: string; label: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={label}>
        {text}
      </label>
      {children}
    </div>
  );
}

export function ProjectForm({
  initial,
  onSubmit,
  onCancel,
  submitting,
  error,
}: {
  initial: ProjectFormValues;
  onSubmit: (values: ProjectFormValues) => void;
  onCancel: () => void;
  submitting: boolean;
  error: string | null;
}) {
  const id = useId();
  const [values, setValues] = useState(initial);
  const [imageUploading, setImageUploading] = useState(false);
  const set = <K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit(values);
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field htmlFor={`${id}-slug`} label="Slug">
          <input
            id={`${id}-slug`}
            required
            pattern="[a-z0-9-]+"
            title="Lowercase letters, numbers and hyphens only"
            value={values.slug}
            onChange={(e) => set("slug", e.target.value)}
            className={field}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field htmlFor={`${id}-status`} label="Status">
            <select id={`${id}-status`} value={values.status} onChange={(e) => set("status", e.target.value)} className={field}>
              {projectStatuses.map((s) => (
                <option key={s} value={s} className="bg-ink">
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field htmlFor={`${id}-type`} label="Type">
            <select id={`${id}-type`} value={values.type} onChange={(e) => set("type", e.target.value)} className={field}>
              {projectTypes.map((t) => (
                <option key={t} value={t} className="bg-ink">
                  {t}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field htmlFor={`${id}-name`} label="Name">
          <input id={`${id}-name`} required value={values.name} onChange={(e) => set("name", e.target.value)} className={field} />
        </Field>
        <Field htmlFor={`${id}-location`} label="Location">
          <input
            id={`${id}-location`}
            required
            value={values.location}
            onChange={(e) => set("location", e.target.value)}
            className={field}
          />
        </Field>

        <Field htmlFor={`${id}-landKatha`} label="Land size (katha, optional)">
          <input
            id={`${id}-landKatha`}
            type="number"
            min={0}
            step="any"
            value={values.landKatha}
            onChange={(e) => set("landKatha", e.target.value)}
            className={field}
          />
        </Field>
        <Field htmlFor={`${id}-floors`} label="Floors (optional)">
          <input
            id={`${id}-floors`}
            type="number"
            min={0}
            step={1}
            value={values.floors}
            onChange={(e) => set("floors", e.target.value)}
            className={field}
          />
        </Field>

        <ImageUpload
          value={values.imageSrc}
          onChange={(url) => set("imageSrc", url)}
          onUploadingChange={setImageUploading}
          folder="niirman/projects"
          label="Image"
        />

        <Field htmlFor={`${id}-imageAlt`} label="Image description">
          <input
            id={`${id}-imageAlt`}
            required
            value={values.imageAlt}
            onChange={(e) => set("imageAlt", e.target.value)}
            className={field}
          />
        </Field>

        <Field htmlFor={`${id}-imageAspect`} label="Image shape">
          <select
            id={`${id}-imageAspect`}
            value={values.imageAspect}
            onChange={(e) => set("imageAspect", e.target.value as "16:9" | "9:16")}
            className={field}
          >
            <option value="16:9" className="bg-ink">
              Landscape (16:9) — wide banner
            </option>
            <option value="9:16" className="bg-ink">
              Portrait (9:16) — tall, two-column page
            </option>
          </select>
        </Field>

        <div className="flex items-center pb-2.5">
          <label className="flex items-center gap-2 text-sm text-cream/85">
            <input
              type="checkbox"
              checked={values.featured}
              onChange={(e) => set("featured", e.target.checked)}
              className="size-4 accent-amber"
            />
            Featured on the homepage
          </label>
        </div>

        <div className="sm:col-span-2">
          <span className={label}>Description</span>
          <RichTextEditor value={values.description} onChange={(html) => set("description", html)} />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-amber">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex min-h-11 items-center rounded-full border border-cream/25 px-5 text-sm font-medium text-cream hover:border-cream/50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting || imageUploading}
          className="flex min-h-11 items-center rounded-full bg-amber px-5 text-sm font-semibold text-ink hover:bg-amber/90 disabled:opacity-60"
        >
          {submitting ? "Saving…" : imageUploading ? "Uploading image…" : "Save"}
        </button>
      </div>
    </form>
  );
}
