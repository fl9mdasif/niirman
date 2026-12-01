import { HeroImage } from "./HeroImage";

/** The opening picture with the brand lockup — tagline, mark, name and subtitle — laid translucently over the view. */
export function HeroScene() {
  return (
    <div className="hero-scene absolute inset-0">
      <div data-poster className="absolute inset-0 overflow-clip">
        {/* Upright phones only: a blurred copy fills the screen behind the picture. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative copy of the hero file */}
        <img src="/hero-main-1400.webp" alt="" className="hero-wash" />
        <div className="hero-picture">
          <HeroImage />
        </div>
      </div>
      <div data-wordmark aria-hidden="true" className="hero-wordmark pointer-events-none absolute inset-x-0 text-center select-none">
        <p className="hero-wordmark-tag text-cream/70">
          <span aria-hidden="true" />
          Architecture &middot; Construction
          <span aria-hidden="true" />
        </p>
        <p className="hero-wordmark-name leading-none font-extralight tracking-tight text-cream/75">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="hero-wordmark-icon text-amber" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5.5 9.5V20h13V9.5" />
            <path d="M9.5 20v-6h5v6" />
          </svg>
          Niirman
        </p>
        <p className="hero-wordmark-sub text-cream/70">Design | Build | Materials</p>
      </div>
    </div>
  );
}
