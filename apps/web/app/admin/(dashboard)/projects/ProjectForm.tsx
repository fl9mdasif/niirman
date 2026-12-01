"use client";

import { useId, useState, type FormEvent } from "react";
import { projectStatuses, projectTypes, type Project } from "@niirman/shared";

export type ProjectFormValues = {
  slug: string;
  nameEn: string;
  nameBn: string;
  locationEn: string;
  locationBn: string;
  status: string;
  type: string;
  landKatha: string; // empty = null
  floors: string; // empty = null
  imageSrc: string;
  imageAltEn: string;
  imageAltBn: string;
  featured: boolean;
};

export const blankProject: ProjectFormValues = {
  slug: "",
  nameEn: "",
  nameBn: "",
  locationEn: "",
  locationBn: "",
  status: projectStatuses[0],
  type: projectTypes[0],
  landKatha: "",
  floors: "",
  imageSrc: "/placeholder.svg",
  imageAltEn: "",
  imageAltBn: "",
  featured: false,
};

/** Flattens the nested {en, bn} shape the website uses into the form's flat field names. */
export function projectToForm(project: Project): ProjectFormValues {
  return {
    slug: project.slug,
    nameEn: project.name.en,
    nameBn: project.name.bn,
    locationEn: project.location.en,
    locationBn: project.location.bn,
    status: project.status,
    type: project.type,
    landKatha: project.landKatha === null ? "" : String(project.landKatha),
    floors: project.floors === null ? "" : String(project.floors),
    imageSrc: project.image.src,
    imageAltEn: project.image.alt.en,
    imageAltBn: project.image.alt.bn,
    featured: project.featured,
  };
}

/** Turns the form's flat values into the JSON body apps/api expects. */
export function formToPayload(values: ProjectFormValues) {
  return {
    slug: values.slug.trim(),
    nameEn: values.nameEn.trim(),
    nameBn: values.nameBn.trim(),
    locationEn: values.locationEn.trim(),
    locationBn: values.locationBn.trim(),
    status: values.status,
    type: values.type,
    landKatha: values.landKatha.trim() === "" ? null : Number(values.landKatha),
    floors: values.floors.trim() === "" ? null : Number(values.floors),
    imageSrc: values.imageSrc.trim(),
    imageAltEn: values.imageAltEn.trim(),
    imageAltBn: values.imageAltBn.trim(),
    featured: values.featured,
  };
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

        <Field htmlFor={`${id}-nameEn`} label="Name (English)">
          <input id={`${id}-nameEn`} required value={values.nameEn} onChange={(e) => set("nameEn", e.target.value)} className={field} />
        </Field>
        <Field htmlFor={`${id}-nameBn`} label="Name (Bangla)">
          <input id={`${id}-nameBn`} required value={values.nameBn} onChange={(e) => set("nameBn", e.target.value)} className={field} />
        </Field>

        <Field htmlFor={`${id}-locationEn`} label="Location (English)">
          <input
            id={`${id}-locationEn`}
            required
            value={values.locationEn}
            onChange={(e) => set("locationEn", e.target.value)}
            className={field}
          />
        </Field>
        <Field htmlFor={`${id}-locationBn`} label="Location (Bangla)">
          <input
            id={`${id}-locationBn`}
            required
            value={values.locationBn}
            onChange={(e) => set("locationBn", e.target.value)}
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

        <Field htmlFor={`${id}-imageSrc`} label="Image URL">
          <input
            id={`${id}-imageSrc`}
            required
            value={values.imageSrc}
            onChange={(e) => set("imageSrc", e.target.value)}
            className={field}
          />
        </Field>
        <div className="flex items-end pb-2.5">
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

        <Field htmlFor={`${id}-imageAltEn`} label="Image description (English)">
          <input
            id={`${id}-imageAltEn`}
            required
            value={values.imageAltEn}
            onChange={(e) => set("imageAltEn", e.target.value)}
            className={field}
          />
        </Field>
        <Field htmlFor={`${id}-imageAltBn`} label="Image description (Bangla)">
          <input
            id={`${id}-imageAltBn`}
            required
            value={values.imageAltBn}
            onChange={(e) => set("imageAltBn", e.target.value)}
            className={field}
          />
        </Field>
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
          disabled={submitting}
          className="flex min-h-11 items-center rounded-full bg-amber px-5 text-sm font-semibold text-ink hover:bg-amber/90 disabled:opacity-60"
        >
          {submitting ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
