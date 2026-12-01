import type { Chapter } from "@/lib/chapters";
import { TextRail } from "./TextRail";

/** Matches the headline block on the first screen (see HeroIntro). */
export function ChapterText({ chapter }: { chapter: Chapter }) {
  return (
    <div className="relative max-w-xl pl-5 md:pl-6">
      <TextRail />
      <h2 className="text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.05] font-light tracking-tight text-balance">
        {chapter.title} <em className="font-normal text-amber">{chapter.accent}</em>
      </h2>
      <p className="mt-3 text-base text-cream/85 lg:max-w-md">{chapter.body}</p>
    </div>
  );
}
