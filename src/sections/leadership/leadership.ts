import './leadership.css';
import { leadership as content } from '../../content/site';
import { reveal } from '../../lib/reveal';

/**
 * 08 Leadership — reference: iPhone Duo "Whatever shape your day takes." (docs/sections/08-leadership.md).
 * Native horizontal snap scroller + two paddles. Finite: Prev disabled at the start, Next at the end. No autoplay,
 * no loop, no indicators. Stops: each card's left edge to the content column; the last stop is the maximum scroll.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const STEP_MS = 750;                                   // reference ≈ 600–900 ms, eased (dossier §3)
const ease = (x: number) => 1 - Math.pow(1 - x, 3);
const CHEV = (d: string) => `<svg viewBox="0 0 36 36" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function mountLeadership(root: HTMLElement) {
  const P = content.partners;
  const el = document.createElement('section');
  el.id = 'leadership'; el.className = 'lead'; el.setAttribute('aria-labelledby', 'lead-title');
  el.innerHTML = `
    <h2 class="lead__header" id="lead-title">${esc(content.header)}</h2>
    <div class="lead__gallery" role="region" aria-label="${esc(content.label)}">
      <ul class="lead__track" aria-label="${esc(content.label)}" tabindex="0">
        ${P.map((p, i) => `<li class="lead__card" data-width="${p.width}">
          <figure>
            <div class="lead__tile"><picture>
              <source media="(max-width: 734px)" srcset="${p.image.base}-small.jpg">
              <img src="${p.image.base}-large.jpg" alt="${esc(p.image.alt)}" ${i > 1 ? 'loading="lazy"' : ''} decoding="async"${p.image.focus ? ` style="object-position:${p.image.focus}"` : ''}>
            </picture></div>
            <figcaption class="lead__caption"><span class="lead__lead">${esc(p.leadIn)}</span> ${esc(p.body)}${p.legal ? `<small class="lead__legal">${esc(p.legal)}</small>` : ''}</figcaption>
          </figure></li>`).join('')}
      </ul>
      <div class="lead__paddles">
        <button class="lead__paddle" type="button" data-dir="-1" aria-label="Previous partner" disabled>${CHEV('M20.5 11.5 14 18l6.5 6.5')}</button>
        <button class="lead__paddle" type="button" data-dir="1" aria-label="Next partner">${CHEV('M15.5 11.5 22 18l-6.5 6.5')}</button>
      </div>
    </div>`;
  root.append(el);
  reveal([el.querySelector<HTMLElement>('.lead__header')]);   // D-034 header entrance
  // Leadership dossier §3: "cards fade/translate in on first reveal". Same entrance, cards staggered 80 ms (stagger provisional).
  reveal([...el.querySelectorAll<HTMLElement>('.lead__card > figure')], { stagger: 80 });

  const track = el.querySelector<HTMLElement>('.lead__track')!;
  const cards = [...el.querySelectorAll<HTMLElement>('.lead__card')];
  const [prev, next] = [...el.querySelectorAll<HTMLButtonElement>('.lead__paddle')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let anim = 0, target: number | null = null;

  const max = () => track.scrollWidth - track.clientWidth;
  const stops = () => {
    const m = max(), s = cards.map(c => Math.min(m, Math.round(c.offsetLeft - cards[0].offsetLeft)));
    return [...new Set(s)].sort((a, b) => a - b);
  };
  const update = () => {
    const x = target ?? track.scrollLeft;
    prev.disabled = x <= 1; next.disabled = x >= max() - 1;
  };
  const animateTo = (to: number) => {
    cancelAnimationFrame(anim); target = to; update();
    if (reduce.matches) { track.scrollLeft = to; target = null; update(); return; }
    const from = track.scrollLeft, t0 = performance.now(); track.classList.add('is-animating');
    const step = (t: number) => { const k = Math.min(1, (t - t0) / STEP_MS); track.scrollLeft = from + (to - from) * ease(k);
      if (k < 1) anim = requestAnimationFrame(step); else { anim = 0; track.classList.remove('is-animating'); target = null; update(); } };
    anim = requestAnimationFrame(step);
  };
  // Direct manipulation always wins: a swipe, drag or horizontal wheel during a paddle step hands the track straight
  // back to native scrolling (snap restored) instead of being overwritten by the next animation frame.
  const yieldToUser = () => {
    if (!anim) return;
    cancelAnimationFrame(anim); anim = 0; track.classList.remove('is-animating'); target = null; update();
  };
  track.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) yieldToUser(); }, { passive: true });
  track.addEventListener('pointerdown', yieldToUser);
  track.addEventListener('touchstart', yieldToUser, { passive: true });
  const go = (dir: number) => {
    // one stop from the pending target (rapid input never skips past the next stop and never overshoots the ends)
    const s = stops(), x = target ?? track.scrollLeft;
    const to = dir > 0 ? s.find(v => v > x + 1) : [...s].reverse().find(v => v < x - 1);
    if (to !== undefined) animateTo(to);
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); } });
  track.addEventListener('scroll', () => { if (target === null) update(); }, { passive: true });
  track.addEventListener('scrollend', update);
  new ResizeObserver(update).observe(track);
  update();

  (window as any).__lead = { stops, get target() { return target; } };
}
