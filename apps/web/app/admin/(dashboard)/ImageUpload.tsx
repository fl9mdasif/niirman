"use client";

import { useId, useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

type SignResponse = { cloudName: string; apiKey: string; folder: string; timestamp: number; signature: string };

const PLACEHOLDER = "/placeholder.svg";

/**
 * Picks a file, uploads it straight to Cloudinary (signed by our own server, which never sends
 * CLOUDINARY_API_SECRET to the browser — see app/api/admin/cloudinary-sign), and fills `value`
 * with the returned URL. Only a preview + upload/remove controls are shown — no raw URL text.
 */
export function ImageUpload({
  value,
  onChange,
  folder,
  label,
  onUploadingChange,
}: {
  value: string;
  onChange: (url: string) => void;
  folder: "niirman/products" | "niirman/projects";
  label: string;
  /** Lets the parent form block Save until the upload has actually finished. */
  onUploadingChange?: (uploading: boolean) => void;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setUploading(true);
    onUploadingChange?.(true);
    setError(null);
    try {
      const signResponse = await fetch(`/api/admin/cloudinary-sign?folder=${encodeURIComponent(folder)}`);
      if (!signResponse.ok) {
        const body = await signResponse.json().catch(() => null);
        throw new Error(body?.error ?? "Could not prepare the upload");
      }
      const sign: SignResponse = await signResponse.json();

      const body = new FormData();
      body.set("file", file);
      body.set("api_key", sign.apiKey);
      body.set("timestamp", String(sign.timestamp));
      body.set("folder", sign.folder);
      body.set("signature", sign.signature);

      const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`, {
        method: "POST",
        body,
      });
      const uploaded = await uploadResponse.json().catch(() => null);
      if (!uploadResponse.ok || !uploaded?.secure_url) {
        throw new Error(uploaded?.error?.message ?? "Upload failed");
      }
      onChange(uploaded.secure_url as string);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  return (
    <div className="sm:col-span-2">
      <span id={id} className="mb-1 block text-xs font-medium tracking-wide text-cream/70 uppercase">
        {label}
      </span>
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- admin-only preview, any external URL */}
        <img
          src={value || PLACEHOLDER}
          alt=""
          className="size-16 shrink-0 rounded-lg border border-cream/15 object-cover"
          onError={(e) => (e.currentTarget.style.visibility = "hidden")}
        />
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              aria-labelledby={id}
              className="flex min-h-11 items-center gap-1.5 rounded-lg border border-cream/25 px-3 text-sm text-cream hover:border-amber/50 disabled:opacity-60"
            >
              <ImagePlus aria-hidden="true" className="size-4" strokeWidth={1.8} />
              {uploading ? "Uploading…" : "Upload"}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void handleFile(file);
              }}
            />
            {value && value !== PLACEHOLDER && (
              <button
                type="button"
                onClick={() => onChange(PLACEHOLDER)}
                aria-label="Remove image"
                className="flex min-h-11 items-center gap-1.5 rounded-lg border border-red-500/30 px-3 text-sm text-red-400 hover:bg-red-500/15 hover:text-red-300"
              >
                <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.8} />
                Remove
              </button>
            )}
          </div>
          {error && (
            <p role="alert" className="text-xs text-amber">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
