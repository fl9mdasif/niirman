"use client";

import { useState } from "react";
import Image from "next/image";
import type { Image as ImageType } from "@niirman/shared";

/** A large photo with a thumbnail strip underneath, for a product or project's own page. */
export function Gallery({ images }: { images: ImageType[] }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];
  if (!current) return null;

  return (
    <div>
      <div className="relative aspect-4/3 overflow-hidden rounded-3xl bg-shade">
        <Image
          src={current.src}
          alt={current.alt}
          fill
          unoptimized={current.src.endsWith(".svg")}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <li key={image.src + index} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-current={index === active}
                aria-label={`Photo ${index + 1} of ${images.length}`}
                className={`relative block size-16 overflow-hidden rounded-xl border transition-colors ${
                  index === active ? "border-amber" : "border-cream/20 hover:border-cream/40"
                }`}
              >
                <Image src={image.src} alt="" fill unoptimized={image.src.endsWith(".svg")} className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
