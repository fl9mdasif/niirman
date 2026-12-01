import { CHAPTERS, frameSrc } from "@/lib/chapters";
import { ChapterText } from "./ChapterText";
import { HeroIntro } from "./HeroIntro";
import { HeroScene } from "./HeroScene";

/** Reduced-motion version: the same story as still images, with no pinning or scrubbing. */
export function StaticTour() {
  return (
    <div data-tour="static">
      <section className="relative h-svh min-h-[36rem] overflow-hidden">
        <HeroScene />
        <div className="absolute inset-0 bg-grade mix-blend-soft-light" />
        <div className="scrim absolute inset-0" />
        <HeroIntro />
      </section>
      {CHAPTERS.map((chapter) => (
        <section key={chapter.id} id={chapter.id} className="mx-auto max-w-6xl scroll-mt-20 px-5 py-12 md:px-9">
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized frame */}
          <img src={frameSrc("hd", chapter.still)} alt="" width={1920} height={1080} loading="lazy" className="mb-6 h-auto w-full rounded-3xl" />
          <ChapterText chapter={chapter} />
        </section>
      ))}
    </div>
  );
}
