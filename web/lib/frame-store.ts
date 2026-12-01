import { CUTS, FIRST_FRAME, FRAME_SIZE, LAST_FRAME, frameSrc, shotBounds, type Variant } from "./chapters";

const CONCURRENT_FETCHES = 6;
/** Decoded bitmaps take several MB each, so the cache is limited by memory. */
const BUDGET_BYTES: Record<Variant, number> = { hd: 400e6, mobile: 260e6 };

/**
 * Loads the frame sequence progressively. Compressed files are all kept in memory,
 * but only a window around the current position is decoded.
 */
export class FrameStore {
  private blobs = new Map<number, Blob>();
  private bitmaps = new Map<number, ImageBitmap>();
  private decoding = new Set<number>();
  /** Sparse first pass, so any scroll position has a nearby frame early on. */
  private coarse: Set<number>;
  private rest: Set<number>;
  private readonly coarseTotal: number;
  private coarseLoaded = 0;
  private abort = new AbortController();
  private target = FIRST_FRAME;
  private direction = 1;
  private readonly capacity: number;
  private readonly decoders = Math.max(3, Math.min(6, (navigator.hardwareConcurrency || 4) - 2));

  constructor(
    private variant: Variant,
    saveData: boolean,
    private onChange: (coarseProgress: number) => void,
  ) {
    const [width, height] = FRAME_SIZE[variant];
    this.capacity = Math.floor(BUDGET_BYTES[variant] / (width * height * 4));
    const all = Array.from({ length: LAST_FRAME - FIRST_FRAME + 1 }, (_, i) => FIRST_FRAME + i);
    const keyFrames = new Set([FIRST_FRAME, LAST_FRAME, ...CUTS, ...CUTS.map((c) => c - 1)]);
    this.coarse = new Set(all.filter((n) => (n - FIRST_FRAME) % 8 === 0 || keyFrames.has(n)));
    this.coarseTotal = this.coarse.size;
    this.rest = new Set(all.filter((n) => !this.coarse.has(n) && (!saveData || n % 2 === 0)));
    for (let i = 0; i < CONCURRENT_FETCHES; i++) void this.fetchLoop();
  }

  /** Coarse frames go first; within a pass, whatever is closest to the viewer. */
  private nextToFetch(): { frame: number; coarse: boolean } | undefined {
    const coarse = this.coarse.size > 0;
    const pool = coarse ? this.coarse : this.rest;
    let best: number | undefined;
    for (const n of pool) {
      if (best === undefined || Math.abs(n - this.target) < Math.abs(best - this.target)) best = n;
    }
    if (best === undefined) return undefined;
    pool.delete(best);
    return { frame: best, coarse };
  }

  private async fetchLoop() {
    const { signal } = this.abort;
    for (let job = this.nextToFetch(); job && !signal.aborted; job = this.nextToFetch()) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await fetch(frameSrc(this.variant, job.frame), { signal });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          this.blobs.set(job.frame, await response.blob());
          break;
        } catch (error) {
          if (signal.aborted) return;
          if (attempt === 1) console.warn(`Frame ${job.frame} could not be loaded`, error);
        }
      }
      if (job.coarse) this.coarseLoaded++;
      this.decodeAround();
      this.notify();
    }
  }

  private notify() {
    this.onChange(this.coarseLoaded / this.coarseTotal);
  }

  setTarget(frame: number) {
    if (frame === this.target) return;
    this.direction = frame > this.target ? 1 : -1;
    this.target = frame;
    this.decodeAround();
  }

  private decodeAround() {
    const ahead = Math.floor(this.capacity * 0.6);
    const behind = Math.floor(this.capacity * 0.25);
    for (let step = 0; step <= ahead && this.decoding.size < this.decoders; step++) {
      this.decode(this.target + step * this.direction);
      if (step <= behind) this.decode(this.target - step * this.direction);
    }
  }

  private decode(n: number) {
    const blob = this.blobs.get(n);
    if (!blob || this.bitmaps.has(n) || this.decoding.has(n) || this.decoding.size >= this.decoders) return;
    this.decoding.add(n);
    createImageBitmap(blob)
      .then((bitmap) => {
        if (this.abort.signal.aborted) return bitmap.close();
        this.bitmaps.set(n, bitmap);
        this.evict();
        this.notify();
      })
      .catch((error) => {
        this.blobs.delete(n);
        console.warn(`Frame ${n} could not be decoded`, error);
      })
      .finally(() => {
        if (this.abort.signal.aborted) return;
        this.decoding.delete(n);
        this.decodeAround();
      });
  }

  private evict() {
    while (this.bitmaps.size > this.capacity) {
      let farthest = this.target;
      for (const n of this.bitmaps.keys()) {
        if (Math.abs(n - this.target) >= Math.abs(farthest - this.target)) farthest = n;
      }
      this.bitmaps.get(farthest)?.close();
      this.bitmaps.delete(farthest);
    }
  }

  /** Exactly this frame, only if it is already decoded. */
  exact(frame: number): ImageBitmap | undefined {
    return this.bitmaps.get(frame);
  }

  /** The decoded frame closest to `frame` within the same shot, if any. */
  get(frame: number): ImageBitmap | undefined {
    const exact = this.bitmaps.get(frame);
    if (exact) return exact;
    this.decode(frame);
    const [start, end] = shotBounds(frame);
    for (let d = 1; d <= end - start; d++) {
      const hit =
        (frame - d >= start ? this.bitmaps.get(frame - d) : undefined) ??
        (frame + d <= end ? this.bitmaps.get(frame + d) : undefined);
      if (hit) return hit;
    }
    // Nothing decoded in this shot yet: decode the closest file we do have.
    let nearest: number | undefined;
    for (const n of this.blobs.keys()) {
      if (n < start || n > end) continue;
      if (nearest === undefined || Math.abs(n - frame) < Math.abs(nearest - frame)) nearest = n;
    }
    if (nearest !== undefined) this.decode(nearest);
    return undefined;
  }

  destroy() {
    this.abort.abort();
    for (const bitmap of this.bitmaps.values()) bitmap.close();
    this.bitmaps.clear();
    this.blobs.clear();
  }
}
