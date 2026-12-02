"use client";

import { useId, useState, type FormEvent } from "react";
import { productBadges, productCategories, type Product } from "@niirman/shared";
import { ImageUpload } from "../ImageUpload";
import { RichTextEditor } from "../RichTextEditor";

export type ProductFormValues = {
  slug: string;
  category: string;
  name: string;
  brand: string;
  description: string;
  price: string; // empty string = "price on request"
  unit: string;
  minOrder: string;
  deliveryArea: string;
  badge: string; // "" = none
  imageSrc: string;
  imageAlt: string;
  featured: boolean;
};

export const blankProduct: ProductFormValues = {
  slug: "",
  category: productCategories[0],
  name: "",
  brand: "",
  description: "",
  price: "",
  unit: "",
  minOrder: "1",
  deliveryArea: "",
  badge: "",
  imageSrc: "/placeholder.svg",
  imageAlt: "",
  featured: false,
};

export function productToForm(product: Product): ProductFormValues {
  return {
    slug: product.slug,
    category: product.category,
    name: product.name,
    brand: product.brand,
    description: product.description,
    price: product.price === null ? "" : String(product.price),
    unit: product.unit,
    minOrder: String(product.minOrder),
    deliveryArea: product.deliveryArea,
    badge: product.badge ?? "",
    imageSrc: product.image.src,
    imageAlt: product.image.alt,
    featured: product.featured,
  };
}

/** Turns the form's flat values into the JSON body apps/api expects. */
export function formToPayload(values: ProductFormValues) {
  return {
    slug: values.slug.trim(),
    category: values.category,
    name: values.name.trim(),
    brand: values.brand.trim(),
    description: values.description.trim(),
    price: values.price.trim() === "" ? null : Number(values.price),
    unit: values.unit.trim(),
    minOrder: Number(values.minOrder),
    deliveryArea: values.deliveryArea.trim(),
    badge: values.badge === "" ? null : values.badge,
    imageSrc: values.imageSrc.trim(),
    imageAlt: values.imageAlt.trim(),
    featured: values.featured,
  };
}

/** Same payload shape as formToPayload, built from a saved Product row — used by the table's inline star toggle. */
export function productPayloadFromProduct(product: Product) {
  return formToPayload(productToForm(product));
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
  const [imageUploading, setImageUploading] = useState(false);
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

        <Field htmlFor={`${id}-name`} label="Name">
          <input id={`${id}-name`} required value={values.name} onChange={(e) => set("name", e.target.value)} className={field} />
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
        <Field htmlFor={`${id}-unit`} label="Unit">
          <input id={`${id}-unit`} required value={values.unit} onChange={(e) => set("unit", e.target.value)} className={field} />
        </Field>

        <Field htmlFor={`${id}-deliveryArea`} label="Delivery area">
          <input
            id={`${id}-deliveryArea`}
            required
            value={values.deliveryArea}
            onChange={(e) => set("deliveryArea", e.target.value)}
            className={field}
          />
        </Field>
        <Field htmlFor={`${id}-imageAlt`} label="Image description">
          <input
            id={`${id}-imageAlt`}
            required
            value={values.imageAlt}
            onChange={(e) => set("imageAlt", e.target.value)}
            className={field}
          />
        </Field>

        <ImageUpload
          value={values.imageSrc}
          onChange={(url) => set("imageSrc", url)}
          onUploadingChange={setImageUploading}
          folder="niirman/products"
          label="Image"
        />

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
