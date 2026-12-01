import { CHAPTERS } from "@/lib/chapters";
import { scrollToTarget } from "@/lib/scroll";

export function ProgressRail({ active }: { active: number }) {
  return (
    <nav aria-label="Tour chapters" data-shown={active >= 0}
      className="invisible absolute top-1/2 right-1 -translate-y-1/2 opacity-0 transition-[opacity,visibility] duration-300 data-[shown=true]:visible data-[shown=true]:opacity-100 md:right-4 [@media(max-height:560px)]:hidden">
      <ol>
        {CHAPTERS.map((chapter, i) => (
          <li key={chapter.id} className="flex justify-end">
            <button type="button" onClick={() => scrollToTarget(chapter.id, chapter)} aria-current={i === active ? "step" : undefined}
              className="group flex h-11 min-w-11 items-center justify-end gap-3 pr-3">
              <span className="sr-only text-sm whitespace-nowrap [text-shadow:0_1px_8px_rgb(0_0_0/0.9)] group-hover:md:not-sr-only group-focus-visible:md:not-sr-only group-aria-[current=step]:md:not-sr-only">
                {chapter.label}
              </span>
              <span aria-hidden="true" className="h-6 w-2 shrink-0 scale-y-[0.34] rounded-full bg-cream/50 shadow transition-[scale,background-color] group-aria-[current=step]:scale-y-100 group-aria-[current=step]:bg-amber" />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
