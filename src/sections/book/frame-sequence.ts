import type { ProgressRenderer } from '../../lib/local-progress';

/**
 * Pre-rendered frame sequence on a <canvas>: frame = round(p · (N − 1)).
 * - An inline blurred placeholder (frame 0, ~1 KB data URI) is the frame's background and a poster <img> (frame 0)
 *   sits behind the canvas, so nothing is ever blank, even before the first network response.
 * - Frames load progressively, coarse to fine (ends first, then every 16th, 8th … 1st), so a usable approximation
 *   exists early; until the exact frame has decoded, the nearest decoded frame is drawn.
 * - Draws only when the drawn frame changes (or after a resize / a better frame arrives).
 */
export type FrameSet = { query: string; base: string; w: number; h: number; lqip?: string };
export type SequenceSpec = { frames: number; ext: string; sets: FrameSet[] };

const pad = (n: number) => String(n).padStart(3, '0');

export function createFrameSequence(spec: SequenceSpec, alt: string): ProgressRenderer & { readonly frame: number; readonly loaded: number } {
  const N = spec.frames;
  const el = document.createElement('div'); el.className = 'seq';
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', alt);
  const poster = document.createElement('img'); poster.className = 'seq__poster'; poster.alt = ''; poster.decoding = 'async'; poster.loading = 'lazy';
  const canvas = document.createElement('canvas'); canvas.className = 'seq__canvas'; canvas.setAttribute('aria-hidden', 'true');
  el.append(poster, canvas);
  const ctx = canvas.getContext('2d')!;

  let set = pick(), frames: (HTMLImageElement | null)[] = [], loaded = 0, active = false, p = 0, drawnFrom = -1, dirty = true, gen = 0;
  function pick() { return spec.sets.find(s => matchMedia(s.query).matches) ?? spec.sets[spec.sets.length - 1]; }
  const url = (i: number) => `${set.base}${pad(i)}.${spec.ext}`;
  const showPoster = () => { poster.src = url(0); el.style.backgroundImage = set.lqip ? `url("${set.lqip}")` : ''; };
  showPoster();

  const order = () => {
    const seen = new Set<number>(), out: number[] = [];
    const add = (i: number) => { if (!seen.has(i)) { seen.add(i); out.push(i); } };
    add(0); add(N - 1);
    for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) add(i);
    return out;
  };
  function load() {
    const g = ++gen; frames = new Array(N).fill(null); loaded = 0; dirty = true;
    const queue = order(); let inflight = 0;
    const next = () => {
      while (inflight < 6 && queue.length) {
        const i = queue.shift()!; inflight++;
        const im = new Image(); im.decoding = 'async'; im.src = url(i);
        im.decode().then(() => { if (g !== gen) return; frames[i] = im; loaded++; draw(); })
          .catch(() => {}).finally(() => { inflight--; if (g === gen) next(); });
      }
    };
    next();
  }
  const nearest = (i: number) => {
    if (frames[i]) return i;
    for (let d = 1; d < N; d++) { if (frames[i - d]) return i - d; if (frames[i + d]) return i + d; }
    return -1;
  };
  function size() {
    const r = el.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; dirty = true; }
  }
  function draw() {
    const i = nearest(Math.round(p * (N - 1)));   // exact frame, else the nearest decoded one
    if (i < 0 || (i === drawnFrom && !dirty)) return;
    const im = frames[i]!; const cw = canvas.width, ch = canvas.height; if (!cw || !ch) return;
    // cover-fit: the rendered master is wider than the medium/small frames; crop the sides symmetrically
    const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(im, (cw - dw) / 2 - 2, (ch - dh) / 2 - 2, dw + 4, dh + 4);   // 2 px bleed: no resampling seam at the edges
    drawnFrom = i; dirty = false; el.dataset.frame = String(i);
    canvas.classList.add('is-ready');
  }
  const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(el);
  const onMq = () => { const s = pick(); if (s !== set) { set = s; showPoster(); if (active) load(); } };
  const mqs = spec.sets.map(s => matchMedia(s.query)); mqs.forEach(m => m.addEventListener('change', onMq));

  return {
    element: el,
    get frame() { return drawnFrom; },
    get loaded() { return loaded; },
    setProgress(v: number) { p = v; draw(); },
    activate() { if (active) return; active = true; size(); load(); },
    destroy() { gen++; ro.disconnect(); mqs.forEach(m => m.removeEventListener('change', onMq)); el.remove(); },
  };
}
