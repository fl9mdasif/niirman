"use client";

import { useState } from "react";
import type { Product } from "@niirman/shared";
import { BuyNowModal } from "@/components/ui/BuyNowModal";

/** Opens BuyNowModal from a plain page (not already inside a client component with state). */
export function BuyNowButton({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        data-cta="buy-now"
        onClick={() => setOpen(true)}
        className="flex min-h-12 w-full items-center justify-center rounded-full bg-amber px-6 font-semibold text-ink transition-colors hover:bg-amber/90 sm:w-auto"
      >
        Buy Now
      </button>
      {open && <BuyNowModal product={product} onClose={() => setOpen(false)} />}
    </>
  );
}
