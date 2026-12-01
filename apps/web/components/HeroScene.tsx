import { HeroImage } from "./HeroImage";

/** The opening picture with the large name laid translucently over the view. */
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
      <p data-wordmark aria-hidden="true"
        className="hero-wordmark pointer-events-none absolute inset-x-0 text-center leading-none font-extralight tracking-tight text-cream/75 select-none">
        Niirman
      </p>
    </div>
  );
}
