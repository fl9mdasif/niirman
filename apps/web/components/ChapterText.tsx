import type { Chapter } from "@/lib/chapters";

export function ChapterText({ chapter }: { chapter: Chapter }) {
  return (
    <>
      <h2 className="text-[clamp(2rem,4.2vw,3.75rem)] leading-[1.08] font-light tracking-tight text-balance">
        {chapter.title} <em className="font-normal text-amber">{chapter.accent}</em>
      </h2>
      <p className="mt-3 max-w-md text-base text-cream/85 md:text-lg">{chapter.body}</p>
    </>
  );
}
