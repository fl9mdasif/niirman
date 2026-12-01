import { progressForFrame, type Chapter } from "./chapters";

/** Scrolls to a section by id. Tour chapters resolve to a position inside the pinned hero. */
export function scrollToTarget(id: string, chapter?: Chapter) {
  const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const tour = document.querySelector<HTMLElement>('[data-tour="pinned"]');
  if (chapter && tour) {
    const top = tour.getBoundingClientRect().top + window.scrollY;
    const distance = tour.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + progressForFrame(chapter.still) * distance, behavior });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior });
}
