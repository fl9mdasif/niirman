import { CHAPTERS } from "@/lib/chapters";
import { ChapterText } from "./ChapterText";

export function ChapterOverlay({ active }: { active: number }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {CHAPTERS.map((chapter, i) => (
        <section key={chapter.id} data-active={i === active}
          className="invisible absolute bottom-0 left-0 max-w-xl translate-y-6 px-5 pb-20 opacity-0 transition-[opacity,translate,visibility] duration-500 ease-out data-[active=true]:visible data-[active=true]:translate-y-0 data-[active=true]:opacity-100 md:px-9 lg:pb-10">
          <ChapterText chapter={chapter} />
        </section>
      ))}
    </div>
  );
}
