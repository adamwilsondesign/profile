/**
 * Shared inline-video controller (MASTER-SPEC §11, D-016).
 * - Plays when the observed element is at least `playRatio` visible; pauses when fully offscreen
 *   (optionally resetting to 0, like Apple's `pause-on-exit` / `reset-on-exit`).
 * - A manual pause always wins over visibility-triggered playback until the visitor presses play again.
 * - Reduced motion: never autoplays; the toggle still lets the visitor start playback.
 * - Drives the toggle's progress ring from the real media timeline.
 * - Failed media: keeps the poster, hides the toggle, marks the host `data-media-failed`.
 */
export type Source = { query: string; src: string; poster?: string };

export interface InlineVideoOptions {
  video: HTMLVideoElement;
  toggle?: HTMLButtonElement | null;
  observe?: Element;
  sources?: Source[];          // first matching media query wins
  playRatio?: number;          // 0..1 of `observe` visible before autoplay
  rootMargin?: string;         // e.g. '0px 0px -100px 0px' = start once 100 px are in view
  resetOnExit?: boolean;
  label?: string;              // accessible name stem
  onState?: (s: 'playing' | 'paused' | 'ended') => void;
}

import { isSuspended, onSuspendChange } from './page-suspend';
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ICON = `<svg viewBox="0 0 38 38" aria-hidden="true"><circle class="ring-track" cx="19" cy="19" r="17.5" fill="none" stroke-width="2"/>
<circle class="ring-progress" cx="19" cy="19" r="17.5" fill="none" stroke-width="2" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90 19 19)"/>
<g class="glyph-pause" fill="currentColor"><rect x="13.5" y="12.5" width="4" height="13" rx="1.2"/><rect x="20.5" y="12.5" width="4" height="13" rx="1.2"/></g>
<path class="glyph-play" fill="currentColor" d="M15.5 12.2v13.6c0 .8.9 1.3 1.6.9l11-6.8c.6-.4.6-1.3 0-1.7l-11-6.8c-.7-.4-1.6.1-1.6.8z"/></svg>`;

export function createInlineVideo(o: InlineVideoOptions) {
  const { video, toggle } = o;
  const host = o.observe ?? video;
  const ratio = o.playRatio ?? 0.3;
  let manualPaused = false, visible = false, failed = false, raf = 0, currentSrc = '';
  const ring = toggle?.querySelector<SVGCircleElement>('.ring-progress');

  video.muted = true; video.playsInline = true; video.setAttribute('muted', ''); video.setAttribute('playsinline', '');

  const setState = (s: 'playing' | 'paused' | 'ended') => {
    if (toggle) {
      toggle.dataset.state = s;
      const stem = o.label ?? 'video';
      toggle.setAttribute('aria-label', s === 'playing' ? `Pause ${stem}` : s === 'ended' ? `Replay ${stem}` : `Play ${stem}`);
    }
    o.onState?.(s);
  };
  const paint = () => { if (ring && video.duration) ring.style.strokeDashoffset = String(100 - (video.currentTime / video.duration) * 100); };
  const loop = () => { paint(); raf = video.paused ? 0 : requestAnimationFrame(loop); };

  const tryPlay = () => {
    if (failed) return;
    const p = video.play(); if (p) p.catch(() => setState('paused'));
  };
  const evaluate = () => {
    if (failed) return;
    if (isSuspended()) return;
    if (visible && !manualPaused && !reduceMotion()) { if (video.paused) tryPlay(); }
    else if (!visible && !video.paused) video.pause();
  };
  // Overlay suspension: pause only what is playing, and on resume restart only what this suspension paused
  // (a play-once video that has ended stays on its end frame).
  let pausedBySuspend = false;
  onSuspendChange(s => {
    if (s) { if (!video.paused) { pausedBySuspend = true; video.pause(); } }
    else if (pausedBySuspend) { pausedBySuspend = false; evaluate(); }
  });

  const pickSource = () => {
    if (!o.sources) return;
    const s = o.sources.find(x => matchMedia(x.query).matches) ?? o.sources[o.sources.length - 1];
    if (s.src === currentSrc) return;
    currentSrc = s.src; failed = false; delete (host as HTMLElement).dataset.mediaFailed; if (toggle) toggle.hidden = false;
    if (s.poster) video.poster = s.poster;
    video.src = s.src; video.load(); evaluate();
  };
  o.sources?.forEach(s => matchMedia(s.query).addEventListener('change', pickSource));
  pickSource();

  video.addEventListener('play', () => { setState('playing'); if (!raf) raf = requestAnimationFrame(loop); });
  video.addEventListener('pause', () => { if (!video.ended) setState('paused'); paint(); });
  video.addEventListener('ended', () => { setState('ended'); paint(); });
  video.addEventListener('seeked', paint);
  video.addEventListener('error', () => { failed = true; (host as HTMLElement).dataset.mediaFailed = 'true'; if (toggle) toggle.hidden = true; });

  toggle?.addEventListener('click', () => {
    if (!video.paused && !video.ended) { manualPaused = true; video.pause(); }
    else { manualPaused = false; if (video.ended) video.currentTime = 0; tryPlay(); }
  });

  const io = new IntersectionObserver(([e]) => {
    const wasVisible = visible;
    if (e.isIntersecting && (e.intersectionRatio >= ratio || e.intersectionRect.height >= innerHeight * ratio)) visible = true;
    else if (!e.isIntersecting) {
      visible = false;
      if (wasVisible && o.resetOnExit) { video.pause(); video.currentTime = 0; paint(); }
    }
    evaluate();
  }, { threshold: [0, ratio / 2, ratio, Math.min(1, ratio + .2), 1], rootMargin: o.rootMargin });
  io.observe(host);
  setState('paused');

  return {
    get manualPaused() { return manualPaused; },
    pause(manual = false) { if (manual) manualPaused = true; video.pause(); },
    play() { manualPaused = false; tryPlay(); },
    destroy() { io.disconnect(); cancelAnimationFrame(raf); },
  };
}
