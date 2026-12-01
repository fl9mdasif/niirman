"use client";

import { useId, useState, type FormEvent } from "react";
import { productBadges, productCategories, type Product } from "@niirman/shared";

export type ProductFormValues = {
  slug: string;
  category: string;
  nameEn: string;
  nameBn: string;
  brand: string;
  specEn: string;
  specBn: string;
  price: string; // empty string = "price on request"
  unitEn: string;
  unitBn: string;
  minOrder: string;
  deliveryAreaEn: string;
  deliveryAreaBn: string;
  badge: string; // "" = none
  imageSrc: string;
  imageAltEn: string;
  imageAltBn: string;
  featured: boolean;
};

export const blankProduct: ProductFormValues = {
  slug: "",
  category: productCategories[0],
  nameEn: "",
  nameBn: "",
  brand: "",
  specEn: "",
  specBn: "",
  price: "",
  unitEn: "",
  unitBn: "",
  minOrder: "1",
  deliveryAreaEn: "",
  deliveryAreaBn: "",
  badge: "",
  imageSrc: "/placeholder.svg",
  imageAltEn: "",
  imageAltBn: "",
  featured: false,
};

/** Flattens the nested {en, bn} shape the website uses into the form's flat field names. */
export function productToForm(product: Product): ProductFormValues {
  return {
    slug: product.slug,
    category: product.category,
    nameEn: product.name.en,
    nameBn: product.name.bn,
    brand: product.brand,
    specEn: product.spec.en,
    specBn: product.spec.bn,
    price: product.price === null ? "" : String(product.price),
    unitEn: product.unit.en,
    unitBn: product.unit.bn,
    minOrder: String(product.minOrder),
    deliveryAreaEn: product.deliveryArea.en,
    deliveryAreaBn: product.deliveryArea.bn,
    badge: product.badge ?? "",
    imageSrc: product.image.src,
    imageAltEn: product.image.alt.en,
    imageAltBn: product.image.alt.bn,
    featured: product.featured,
  };
}

/** Turns the form's flat values into the JSON body apps/api expects. */
export function formToPayload(values: ProductFormValues) {
  return {
    slug: values.slug.trim(),
    category: values.category,
    nameEn: values.nameEn.trim(),
    nameBn: values.nameBn.trim(),
    brand: values.brand.trim(),
    specEn: values.specEn.trim(),
    specBn: values.specBn.trim(),
    price: values.price.trim() === "" ? null : Number(values.price),
    unitEn: values.unitEn.trim(),
    unitBn: values.unitBn.trim(),
    minOrder: Number(values.minOrder),
    deliveryAreaEn: values.deliveryAreaEn.trim(),
    deliveryAreaBn: values.deliveryAreaBn.trim(),
    badge: values.badge === "" ? null : values.badge,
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

export function ProductForm({
  initial,
  onSubmit,
  onCancel,
  submitting,
  error,
}: {
  initial: ProductFormValues;
  onSubmit: (values: ProductFormValues) => void;
  onCancel: () => void;
  submitting: boolean;
  error: string | null;
}) {
  const id = useId();
  const [values, setValues] = useState(initial);
  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) =>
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
        <Field htmlFor={`${id}-category`} label="Category">
          <select
            id={`${id}-category`}
            value={values.category}
            onChange={(e) => set("category", e.target.value)}
            className={field}
          >
            {productCategories.map((c) => (
              <option key={c} value={c} className="bg-ink">
                {c}
              </option>
            ))}
          </select>
        </Field>

        <Field htmlFor={`${id}-nameEn`} label="Name (English)">
          <input id={`${id}-nameEn`} required value={values.nameEn} onChange={(e) => set("nameEn", e.target.value)} className={field} />
        </Field>
        <Field htmlFor={`${id}-nameBn`} label="Name (Bangla)">
          <input id={`${id}-nameBn`} required value={values.nameBn} onChange={(e) => set("nameBn", e.target.value)} className={field} />
        </Field>

        <Field htmlFor={`${id}-brand`} label="Brand">
          <input id={`${id}-brand`} required value={values.brand} onChange={(e) => set("brand", e.target.value)} className={field} />
        </Field>
        <Field htmlFor={`${id}-badge`} label="Badge">
          <select id={`${id}-badge`} value={values.badge} onChange={(e) => set("badge", e.target.value)} className={field}>
            <option value="" className="bg-ink">
              None
            </option>
            {productBadges.map((b) => (
              <option key={b} value={b} className="bg-ink">
                {b}
              </option>
            ))}
          </select>
        </Field>

        <Field htmlFor={`${id}-specEn`} label="Spec (English)">
          <input id={`${id}-specEn`} required value={values.specEn} onChange={(e) => set("specEn", e.target.value)} className={field} />
        </Field>
        <Field htmlFor={`${id}-specBn`} label="Spec (Bangla)">
          <input id={`${id}-specBn`} required value={values.specBn} onChange={(e) => set("specBn", e.target.value)} className={field} />
        </Field>

        <Field htmlFor={`${id}-price`} label="Price (৳, blank = on request)">
          <input
            id={`${id}-price`}
            type="number"
            min={0}
            step="any"
            value={values.price}
            onChange={(e) => set("price", e.target.value)}
            className={field}
          />
        </Field>
        <Field htmlFor={`${id}-minOrder`} label="Minimum order">
          <input
            id={`${id}-minOrder`}
            type="number"
            min={0}
            step="any"
            required
            value={values.minOrder}
            onChange={(e) => set("minOrder", e.target.value)}
            className={field}
          />
        </Field>

        <Field htmlFor={`${id}-unitEn`} label="Unit (English)">
          <input id={`${id}-unitEn`} required value={values.unitEn} onChange={(e) => set("unitEn", e.target.value)} className={field} />
        </Field>
        <Field htmlFor={`${id}-unitBn`} label="Unit (Bangla)">
          <input id={`${id}-unitBn`} required value={values.unitBn} onChange={(e) => set("unitBn", e.target.value)} className={field} />
        </Field>

        <Field htmlFor={`${id}-deliveryAreaEn`} label="Delivery area (English)">
          <input
            id={`${id}-deliveryAreaEn`}
            required
            value={values.deliveryAreaEn}
            onChange={(e) => set("deliveryAreaEn", e.target.value)}
            className={field}
          />
        </Field>
        <Field htmlFor={`${id}-deliveryAreaBn`} label="Delivery area (Bangla)">
          <input
            id={`${id}-deliveryAreaBn`}
            required
            value={values.deliveryAreaBn}
            onChange={(e) => set("deliveryAreaBn", e.target.value)}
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
