import './logo-strip.css';
import { logoStrip as content, BP, type LogoMark } from '../../content/site';

/** 02 Logo strip — seamless linear marquee in normal flow after the Hero (docs/sections/02-logo-strip.md). */
const GLYPHS: Record<string, string> = {
  dot: '<circle cx="9" cy="9" r="6"/>',
  ring: '<circle cx="9" cy="9" r="6.2" fill="none" stroke="currentColor" stroke-width="2.6"/>',
  bars: '<rect x="2" y="3" width="3.4" height="12" rx="1"/><rect x="7.3" y="6" width="3.4" height="9" rx="1"/><rect x="12.6" y="9" width="3.4" height="6" rx="1"/>',
  leaf: '<path d="M3 15C3 7 8 3 16 3c0 8-4 12-13 12z"/>',
  tri: '<path d="M9 2.5 16 15H2z"/>',
};
const mark = (l: LogoMark) => l.svg
  ? `<span class="logo-mark" style="--s:${l.scale ?? 1}">${l.svg}</span>`
  : `<span class="logo-mark logo-mark--${l.style}" style="--s:${l.scale ?? 1}">${l.glyph ? `<svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">${GLYPHS[l.glyph]}</svg>` : ''}<span>${l.name}</span></span>`;

export function mountLogoStrip(root: HTMLElement) {
  const el = document.createElement('section');
  el.id = 'logos'; el.className = 'logo-strip'; el.setAttribute('aria-label', content.label);
  const set = (hidden: boolean) => `<ul class="logo-strip__set" ${hidden ? 'aria-hidden="true"' : 'role="list"'}>${content.logos.map(l => `<li ${hidden ? '' : `aria-label="${l.name}"`}>${mark(l)}</li>`).join('')}</ul>`;
  el.innerHTML = `<div class="logo-strip__viewport"><div class="logo-strip__track">${set(false)}</div></div>`;
  root.append(el);

  const track = el.querySelector<HTMLElement>('.logo-strip__track')!;
  const first = track.firstElementChild as HTMLElement;
  const small = matchMedia(BP.small);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // Loop distance = rendered width of one set (incl. its trailing gap). Enough clones to cover the widest screen twice.
  const layout = () => {
    track.querySelectorAll(':scope > .logo-strip__set[aria-hidden="true"]').forEach(n => n.remove());
    if (reduce.matches) { track.style.removeProperty('--loop'); el.dataset.static = 'true'; return; }
    delete el.dataset.static;
    const w = first.getBoundingClientRect().width;
    if (!w) return;
    const needed = Math.max(2, Math.ceil((Math.max(innerWidth, screen.width) * 2) / w) + 1);
    for (let i = 1; i < needed; i++) track.insertAdjacentHTML('beforeend', set(true));
    const speed = small.matches ? content.speed.small : content.speed.desktop;
    track.style.setProperty('--loop', `${-w}px`);
    track.style.setProperty('--dur', `${(w / speed).toFixed(3)}s`);
  };
  let lastW = 0;
  new ResizeObserver(() => { const w = Math.round(first.getBoundingClientRect().width); if (w !== lastW) { lastW = w; layout(); } }).observe(first);
  reduce.addEventListener('change', layout); small.addEventListener('change', layout);
  document.fonts?.ready.then(layout);

  // Pause when offscreen; pause on hover (WCAG 2.2.2 pause mechanism alongside reduced-motion static layout).
  new IntersectionObserver(([e]) => { el.dataset.offscreen = String(!e.isIntersecting); }).observe(el);
}
