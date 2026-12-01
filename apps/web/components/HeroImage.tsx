export function HeroImage() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized by scripts/optimize-frames.mjs
    <img
      src="/hero-main.webp"
      srcSet="/hero-main-1400.webp 1400w, /hero-main.webp 2752w"
      sizes="(max-width: 767px) and (orientation: portrait) 112vh, (max-aspect-ratio: 16/9) 180vh, 100vw"
      alt="A 3D visualization of a white two-storey house glowing at dusk beside a misty mountain lake, with two people sitting by a fire on the deck"
      fetchPriority="high"
      className="absolute inset-0 h-full w-full object-cover object-[28%_0%] md:object-[50%_0%]"
    />
  );
}
