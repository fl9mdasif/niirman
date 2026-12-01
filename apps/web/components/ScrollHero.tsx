"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CHAPTERS, CUTS, CUT_FADE, FADE_START, FIRST_CUT_FADE, FRAME_SIZE, LAST_FRAME, HERO_ALIGN, HOLD_START, INTRO_END,
  chapterAt, focusAt, frameAt, shotBounds,
} from "@/lib/chapters";
import { FrameStore } from "@/lib/frame-store";
import { createOpeningPainter } from "@/lib/portrait-hero";
import { scrollToTarget } from "@/lib/scroll";
import { createSpring } from "@/lib/smooth";
import { useMediaQuery } from "@/lib/use-media-query";
import { ChapterOverlay } from "./ChapterOverlay";
import { HeroScene } from "./HeroScene";
import { HeroIntro } from "./HeroIntro";
import { ProgressRail } from "./ProgressRail";
import { StaticTour } from "./StaticTour";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function ScrollHero() {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  return reduced ? <StaticTour /> : <PinnedTour />;
}

function PinnedTour() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(-1);
  const [loaded, setLoaded] = useState(0);
  /** Bumped when the screen flips between portrait and landscape, to reload the matching frames. */
  const [layout, setLayout] = useState(0);

  useGSAP(
    () => {
      const el = canvas.current!;
      const context = el.getContext("2d", { alpha: false })!;
      const find = gsap.utils.selector(root);
      const posters = find("[data-poster]");
      const [grade, wordmark, headline, card, hint] = ["grade", "wordmark", "headline", "card", "hint"].map(
        (name) => find(`[data-${name}]`)[0],
      );

      // Phones held upright get frames rendered at 9:16; everything else gets 16:9.
      const orientation = window.matchMedia("(max-width: 767px) and (orientation: portrait)");
      const portrait = orientation.matches;
      const relayout = () => setLayout((n) => n + 1);
      orientation.addEventListener("change", relayout);

      const small = window.matchMedia("(max-width: 767px)").matches;
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
      const saveData = !!connection && (!!connection.saveData || /(^|-)(2g|3g)$/.test(connection.effectiveType ?? ""));

      let target = 0;
      const motion = createSpring(0.32);
      let started = false;
      let dirty = true;
      let hasFrame = false;
      let chapter = -1;
      let percent = -1;

      const variant = portrait ? "mobile" : "hd";
      const store = new FrameStore(variant, saveData, (progress) => {
        dirty = true;
        const next = Math.round(progress * 100);
        if (next !== percent) setLoaded((percent = next));
      });

      const paintOpening = createOpeningPainter(el);

      /** Draws one frame like object-fit: cover, cropped around the shot's focal point. */
      const paint = (image: ImageBitmap, frame: number, alpha: number) => {
        context.globalAlpha = alpha;
        el.dataset.frame = String(frame);
        if (frame < CUTS[0] && portrait) return paintOpening(context, image, alpha);
        if (frame < CUTS[0]) {
          // Opening shot: position it relative to where the hero image sits (see HeroImage).
          const { scale, x, y, heroRatio } = HERO_ALIGN;
          const heroW = Math.max(el.width, el.height / heroRatio);
          const heroX = (el.width - heroW) * (small ? 0.28 : 0.5);
          const heroY = 0; // the hero image is anchored to the top
          const w = heroW / scale;
          context.drawImage(image, heroX - x * w, heroY - y * w, w, w * (9 / 16));
          return;
        }
        const scale = Math.max(el.width / image.width, el.height / image.height);
        const w = image.width * scale;
        const h = image.height * scale;
        // Portrait frames already follow the focus point; wide frames are cropped around it here.
        const centre = portrait ? 0.5 : focusAt(frame);
        const x = Math.min(0, Math.max(el.width - w, el.width / 2 - centre * w));
        context.drawImage(image, x, (el.height - h) / 2, w, h);
      };

      /** `speed` is in frames per second. */
      const draw = (position: number, speed: number) => {
        const frame = Math.round(position);
        store.setTarget(frame);
        // Around a cut, dissolve from the outgoing shot into the incoming one.
        const fadeOf = (c: number) => (c === CUTS[0] ? FIRST_CUT_FADE : CUT_FADE);
        const cut = CUTS.find((c) => Math.abs(position - (c - 0.5)) < fadeOf(c));
        if (cut) {
          const fade = fadeOf(cut);
          const outgoing = Math.min(frame, cut - 1);
          const incoming = Math.max(frame, cut);
          const from = store.get(outgoing);
          const to = store.get(incoming);
          if (from) paint(from, outgoing, 1);
          if (to) paint(to, incoming, from ? smooth(cut - 0.5 - fade, cut - 0.5 + fade, position) : 1);
          return !!(from || to);
        }

        // While moving, blend neighbouring frames so 30 fps footage glides. At rest, show one sharp frame.
        const low = Math.floor(position);
        const high = Math.min(low + 1, LAST_FRAME);
        const moving = smooth(0.5, 6, speed);
        const a = store.exact(low);
        const b = store.exact(high);
        if (moving > 0 && a && b && shotBounds(low)[1] >= high) {
          const fraction = position - low;
          paint(a, low, 1);
          paint(b, high, fraction * moving + Math.round(fraction) * (1 - moving));
          return true;
        }
        const image = store.get(frame);
        if (image) paint(image, frame, 1);
        return !!image;
      };

      const render = (progress: number, speed: number) => {
        if (draw(frameAt(progress), speed)) hasFrame = true;

        // The still image stays on top until a frame is ready to replace it.
        const handover = hasFrame ? smooth(FADE_START, INTRO_END, progress) : 0;
        gsap.set(posters, { autoAlpha: 1 - handover });
        // autoAlpha hides the blend layer completely once faded, so it stops costing paint time.
        gsap.set(grade, { autoAlpha: 1 - smooth(FADE_START, 0.16, progress) });

        const leaving = smooth(0.005, 0.06, progress);
        const returning = smooth(HOLD_START - 0.02, HOLD_START + 0.03, progress);
        gsap.set(wordmark, { autoAlpha: 1 - leaving, scale: 1 + 0.18 * leaving, yPercent: -18 * leaving });
        gsap.set(headline, { autoAlpha: 1 - leaving, y: -40 * leaving });
        gsap.set(card, { autoAlpha: Math.max(1 - leaving, returning), y: 32 * Math.min(leaving, 1 - returning) });
        gsap.set(hint, { autoAlpha: 1 - smooth(0, 0.02, progress) });

        const next = chapterAt(progress);
        if (next !== chapter) {
          chapter = next;
          setActive(next);
        }
      };

      // Glide toward the scroll position; redraw only when something changed.
      const framesPerProgress = frameAt(HOLD_START) - frameAt(INTRO_END);
      const tick = (_time: number, delta: number) => {
        if (!started) {
          motion.jump(target);
          started = true;
        }
        if (motion.step(target, Math.min(delta, 50) / 1000)) dirty = true;
        if (dirty) {
          dirty = false;
          const speed = (Math.abs(motion.velocity) * framesPerProgress) / (HOLD_START - INTRO_END);
          render(motion.value, speed);
        }
      };

      const resize = () => {
        // No larger than the frames themselves: extra canvas pixels would cost time and add no detail.
        const [sourceW, sourceH] = FRAME_SIZE[variant];
        const dpr = Math.min(window.devicePixelRatio || 1, 2, sourceW / el.clientWidth, sourceH / el.clientHeight);
        el.width = Math.round(el.clientWidth * dpr);
        el.height = Math.round(el.clientHeight * dpr);
        context.imageSmoothingQuality = "medium";
        dirty = true;
      };
      const observer = new ResizeObserver(resize);
      observer.observe(el);
      resize();

      const trigger = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => (target = self.progress),
        onRefresh: (self) => (target = self.progress),
      });
      target = trigger.progress;
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        observer.disconnect();
        orientation.removeEventListener("change", relayout);
        store.destroy();
      };
    },
    { scope: root, dependencies: [layout], revertOnUpdate: true },
  );

  return (
    <div ref={root} data-tour="pinned" className="relative h-[1000svh] md:h-[1200svh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-ink">
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        <HeroScene />
        <div data-grade className="pointer-events-none absolute inset-0 bg-grade mix-blend-soft-light" />
        <div className="scrim pointer-events-none absolute inset-0" />
        <ChapterOverlay active={active} />
        <HeroIntro />
        <ProgressRail active={active} />

        <button type="button" data-hint onClick={() => scrollToTarget("arrival", CHAPTERS[0])}
          className="absolute bottom-4 left-5 flex min-h-11 items-center gap-2.5 text-xs font-medium tracking-[0.2em] text-cream/85 uppercase md:left-9 lg:top-24 lg:right-9 lg:bottom-auto lg:left-auto">
          {loaded < 100 ? `Loading tour ${loaded}%` : "Scroll to explore"}
          {/* An outlined scroll-mouse: the dot drifts down inside the body, like a real scroll wheel. */}
          <svg viewBox="0 0 16 26" className="h-[1.6rem] w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <rect x="1" y="1" width="14" height="24" rx="7" />
            <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" className="motion-safe:animate-scroll-dot" />
          </svg>
        </button>
        <a href="#book" className="sr-only rounded-full bg-cream font-semibold text-ink focus:not-sr-only focus:absolute focus:top-24 focus:left-5 focus:px-5 focus:py-3">
          Skip tour
        </a>
      </div>
    </div>
  );
}
