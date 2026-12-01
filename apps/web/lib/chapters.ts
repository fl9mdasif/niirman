import timeline from "./timeline.json";

/** Timeline of the hero tour: which scroll position shows which frame, and what text goes with it. */

// Frame range, cuts and crop focus live in timeline.json, shared with scripts/optimize-frames.mjs.
export const FIRST_FRAME = timeline.first;
export const LAST_FRAME = timeline.last;

/** First frame of each new shot in the source footage. These are cross-faded so they never jump. */
export const CUTS = timeline.cuts;
export const CUT_FADE = 8;
/** The opening shot is only a few frames long, so its dissolve has to be shorter. */
export const FIRST_CUT_FADE = 5;

/** Scroll progress (0..1) where the still hero image starts and finishes handing over to the frames. */
export const FADE_START = 0.04;
export const INTRO_END = 0.08;
/** After this point the last frame holds and the booking card returns. */
export const HOLD_START = 0.94;

export type Chapter = {
  id: string;
  label: string;
  from: number;
  /** Frame used for navigation jumps and for the reduced-motion version. */
  still: number;
  title: string;
  accent: string;
  body: string;
};

export const CHAPTERS: Chapter[] = [
  { id: "arrival", label: "Site", from: 105, still: 145, title: "It starts", accent: "with the site.", body: "Levels, light and the approach are settled before a line is drawn." },
  { id: "entrance", label: "Structure", from: 172, still: 195, title: "Held up by", accent: "the structure.", body: "Spans, columns and loads calculated for the openings you want." },
  { id: "spaces", label: "Light", from: 222, still: 255, title: "Planned around", accent: "the light.", body: "Openings placed to keep rooms bright without letting the heat in." },
  { id: "dining", label: "Layout", from: 272, still: 330, title: "Rooms that", accent: "work together.", body: "Kitchen, table and terrace arranged for the way a family moves." },
  { id: "amenities", label: "Services", from: 394, still: 475, title: "The work you", accent: "never see.", body: "Plumbing and wiring routed with the drawings, not cut in afterwards." },
  { id: "bedroom", label: "Finish", from: 516, still: 575, title: "Down to", accent: "the finish.", body: "Surfaces, fittings and joinery agreed with you before anything is ordered." },
  { id: "gallery", label: "Handover", from: 594, still: 710, title: "Handed over,", accent: "complete.", body: "Every cement and roof casting supervised, right through to the keys." },
];

/**
 * Lays the opening exterior shot (frames before the first cut) exactly over hero-main,
 * so the hand-over has no double image. A frame point is `scale * heroPoint + (x, y)`,
 * all in units of image width. Measured by image registration against frame 105.
 */
export const HERO_ALIGN = { scale: 0.94, x: 0.01, y: 0, heroRatio: 1536 / 2752 };

/** Width of a portrait (9:16) frame as a fraction of the full 16:9 frame. */
export const MOBILE_CROP_WIDTH = timeline.mobileCropWidth;

/** Horizontal focus (0..1) per frame. Portrait screens pan along it as the viewer scrolls. */
const FOCUS = timeline.focus;

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export function focusAt(frame: number): number {
  const half = MOBILE_CROP_WIDTH / 2;
  return clamp(rawFocusAt(frame), half, 1 - half);
}

function rawFocusAt(frame: number): number {
  const next = FOCUS.findIndex(([f]) => f >= frame);
  if (next === -1) return FOCUS[FOCUS.length - 1][1];
  if (next === 0) return FOCUS[0][1];
  const [f0, x0] = FOCUS[next - 1];
  const [f1, x1] = FOCUS[next];
  return x0 + (x1 - x0) * ((frame - f0) / (f1 - f0));
}

/** Fractional frame position for a scroll progress. */
export function frameAt(progress: number): number {
  const t = clamp((progress - INTRO_END) / (HOLD_START - INTRO_END));
  return FIRST_FRAME + t * (LAST_FRAME - FIRST_FRAME);
}

export function progressForFrame(frame: number): number {
  return INTRO_END + ((frame - FIRST_FRAME) / (LAST_FRAME - FIRST_FRAME)) * (HOLD_START - INTRO_END);
}

/** Index of the chapter on screen, or -1 while the hero intro is showing. */
export function chapterAt(progress: number): number {
  if (progress < INTRO_END * 0.8) return -1;
  const frame = Math.round(frameAt(progress));
  return CHAPTERS.findLastIndex((c) => frame >= c.from);
}

/** First and last frame of the shot containing `frame`. */
export function shotBounds(frame: number): [number, number] {
  const next = CUTS.find((c) => c > frame);
  const start = CUTS.findLast((c) => c <= frame);
  return [start ?? FIRST_FRAME, next ? next - 1 : LAST_FRAME];
}

/** Compressed from the source renders: `hd` for wide screens, `mobile` is a 9:16 crop for portrait phones. */
export const FRAME_SIZE = { hd: [1920, 1080], mobile: [900, 1600] } as const;
export type Variant = keyof typeof FRAME_SIZE;

export const frameSrc = (variant: Variant, frame: number) =>
  `/frames/${variant}/${String(frame).padStart(4, "0")}.webp`;
