/**
 * Local scroll progress — a normalised p ∈ [0, 1] derived from an element's natural travel through the viewport.
 * No pinning, no added scroll distance, no second scrolling engine: it only reads layout on native scroll.
 *
 * Renderers implement `ProgressRenderer` so the visual (frame sequence today, something else later) can be replaced
 * without touching the scroll mapping or the section.
 */
export interface ProgressRenderer {
  /** The element the section places in its media frame. */
  readonly element: HTMLElement;
  /** Deterministic: the same p always produces the same visual, in either scroll direction. */
  setProgress(p: number): void;
  /** Start fetching media (called when the section comes within reach). */
  activate(): void;
  destroy(): void;
}

/** Maps the target's viewport rect to an unclamped progress value. */
export type ProgressMap = (rect: DOMRect, vh: number) => number;

/** p = 0 when the target's top reaches `startAt`·vh; p = 1 when its centre reaches `endAt`·vh. */
export const travelMap = (startAt: number, endAt: number): ProgressMap => (r, vh) => {
  const start = startAt * vh, end = endAt * vh - r.height / 2;
  return (start - r.top) / (start - end);
};

/** Scroll distance (px) that `travelMap` spans for a target of height h in a viewport of height vh. */
export const travelDistance = (startAt: number, endAt: number, h: number, vh: number) => startAt * vh - (endAt * vh - h / 2);

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/**
 * Calls `onProgress(p)` (clamped) on every animation frame in which scroll or size changed, only while the target is
 * within `reach` (IntersectionObserver rootMargin). Calls `onNear` once the first time the target comes within reach.
 */
export function bindLocalProgress(target: HTMLElement, map: ProgressMap, onProgress: (p: number) => void,
  opts: { reach?: string; onNear?: () => void } = {}) {
  let near = false, queued = 0, last = NaN;
  const read = () => {
    queued = 0;
    const p = clamp01(map(target.getBoundingClientRect(), window.innerHeight));
    if (p !== last) { last = p; onProgress(p); }
  };
  const request = () => { if (near && !queued) queued = requestAnimationFrame(read); };
  const io = new IntersectionObserver(([e]) => {
    const was = near; near = e.isIntersecting;
    if (near && !was) { opts.onNear?.(); read(); }
  }, { rootMargin: opts.reach ?? '150% 0px' });
  io.observe(target);
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  read();   // initial state (correct on load / restored scroll position)
  return () => { io.disconnect(); removeEventListener('scroll', request); removeEventListener('resize', request); cancelAnimationFrame(queued); };
}
