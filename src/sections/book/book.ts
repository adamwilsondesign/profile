import './book.css';
import { book as content } from '../../content/site';
import { bindLocalProgress, travelMap, type ProgressRenderer } from '../../lib/local-progress';
import { createFrameSequence } from './frame-sequence';
import { reveal } from '../../lib/reveal';

/**
 * 07 My Book — composition from iPhone Duo "Versatility" (docs/sections/07-my-book.md); playback is the user-approved
 * adaptation: page turns tied to local scroll progress (reversible, deterministic, no pin, no added distance).
 * Reduced motion: a static cover still, no scrubbing.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const rich = (t: string) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

/**
 * Scroll progress → sequence position, with a resting hold on every open spread. The frame timeline is fixed by the
 * render (tools/media/book/scene.py: spread 1 = frames 0–6; page k turns over frames 6+16k → 22+16k, back to back;
 * the book closes over 72–108; cover rests 109–111), so with a linear map spreads 2–4 were fully open for only one
 * frame (≈5 px of scroll). Holds are taken from the turns, not added: the approved distance (D-029) is unchanged.
 * Pure function of p: the same scroll position always gives the same pose, in either direction.
 * [p, frame] knots, linear between them. Must be revised if the sequence is re-rendered with a different timeline.
 */
const PACE: [number, number][] = [[0, 0], [0.05, 6], [0.15, 22], [0.21, 22], [0.31, 38], [0.37, 38], [0.47, 54], [0.53, 54], [0.63, 70], [0.69, 71], [0.94, 109], [1, 111]];
const LAST = 111;
export const pace = (p: number) => {
  for (let k = 1; k < PACE.length; k++) { const [p1, f1] = PACE[k]; if (p <= p1) { const [p0, f0] = PACE[k - 1]; return (f0 + (f1 - f0) * (p1 > p0 ? (p - p0) / (p1 - p0) : 1)) / LAST; } }
  return 1;
};

export function mountBook(root: HTMLElement) {
  const el = document.createElement('section');
  el.id = 'my-book'; el.className = 'book'; el.setAttribute('aria-labelledby', 'book-title');
  const cta = content.cta;
  const ctaHtml = cta.href
    ? `<a class="book__cta" href="${esc(cta.href)}">${esc(cta.label)}</a>`
    : `<button class="book__cta" type="button" aria-disabled="true" aria-describedby="book-cta-note">${esc(cta.label)}</button>
       <p class="book__cta-note" id="book-cta-note">${esc(cta.pendingNote)}</p>`;
  el.innerHTML = `
    <p class="book__eyebrow">${esc(content.eyebrow)}</p>
    <h2 class="book__headline" id="book-title">${content.headline.split('\n').map(esc).join('<br>')}</h2>
    <div class="book__media"></div>
    <p class="book__copy">${rich(content.paragraph)}</p>
    <div class="book__actions">${ctaHtml}</div>`;
  root.append(el);
  reveal([el.querySelector<HTMLElement>('.book__eyebrow'), el.querySelector<HTMLElement>('.book__headline')]);   // D-034: eyebrow + headline move as one header

  const frame = el.querySelector<HTMLElement>('.book__media')!;
  const seq = content.sequence;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer: (ProgressRenderer & { frame?: number; loaded?: number }) | null = null, unbind = () => {}, p = 0;

  const still = () => {
    const pic = document.createElement('picture'); pic.className = 'book__still';
    const last = String(seq.frames - 1).padStart(3, '0');
    pic.innerHTML = seq.sets.slice(0, -1).map(s => `<source media="${s.query}" srcset="${s.base}${last}.${seq.ext}">`).join('') +
      `<img src="${seq.sets[seq.sets.length - 1].base}${last}.${seq.ext}" alt="${esc(content.alt.replace(/: its pages.*$/, ', shown closed on its cover.'))}" loading="lazy" decoding="async">`;
    return pic;
  };
  const setup = () => {
    unbind(); renderer?.destroy(); renderer = null; frame.replaceChildren();
    if (reduce.matches) { frame.append(still()); el.dataset.mode = 'static'; return; }
    el.dataset.mode = 'scroll';
    const r = createFrameSequence(seq, content.alt); renderer = r; frame.append(r.element);
    unbind = bindLocalProgress(frame, travelMap(content.progress.startAt, content.progress.endAt), v => { p = v; r.setProgress(seq.frames === LAST + 1 ? pace(v) : v); },
      { onNear: () => r.activate() });
  };
  reduce.addEventListener('change', setup);
  setup();

  // debug/QA handle
  (window as any).__book = { get p() { return p; }, get frame() { return renderer?.frame ?? -1; }, get loaded() { return renderer?.loaded ?? 0; }, get mode() { return el.dataset.mode; } };
}
