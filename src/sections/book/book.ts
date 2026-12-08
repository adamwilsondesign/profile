import './book.css';
import { book as content } from '../../content/site';
import { bindLocalProgress, travelMap, type ProgressRenderer } from '../../lib/local-progress';
import { createFrameSequence } from './frame-sequence';

/**
 * 07 My Book — composition from iPhone Duo "Versatility" (docs/sections/07-my-book.md); playback is the user-approved
 * adaptation: page turns tied to local scroll progress (reversible, deterministic, no pin, no added distance).
 * Reduced motion: a static cover still, no scrubbing.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const rich = (t: string) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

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
    unbind = bindLocalProgress(frame, travelMap(content.progress.startAt, content.progress.endAt), v => { p = v; r.setProgress(v); },
      { onNear: () => r.activate() });
  };
  reduce.addEventListener('change', setup);
  setup();

  // debug/QA handle
  (window as any).__book = { get p() { return p; }, get frame() { return renderer?.frame ?? -1; }, get loaded() { return renderer?.loaded ?? 0; }, get mode() { return el.dataset.mode; } };
}
