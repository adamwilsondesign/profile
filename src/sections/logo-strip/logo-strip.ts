import './logo-strip.css';
import { logoStrip as content, type LogoMark } from '../../content/site';

/** 02 Logo strip — D-041: a static grid of 18 marks (3 rows of 6), no animation, no hover (docs/sections/02-logo-strip.md). */
const GLYPHS: Record<string, string> = {
  dot: '<circle cx="9" cy="9" r="6"/>',
  ring: '<circle cx="9" cy="9" r="6.2" fill="none" stroke="currentColor" stroke-width="2.6"/>',
  bars: '<rect x="2" y="3" width="3.4" height="12"/><rect x="7.3" y="6" width="3.4" height="9"/><rect x="12.6" y="9" width="3.4" height="6"/>',
  leaf: '<path d="M3 15C3 7 8 3 16 3c0 8-4 12-13 12z"/>',
  tri: '<path d="M9 2.5 16 15H2z"/>',
};
const mark = (l: LogoMark) => l.svg
  ? `<span class="logo-mark" style="--s:${l.scale ?? 1}">${l.svg}</span>`
  : `<span class="logo-mark logo-mark--${l.style}" style="--s:${l.scale ?? 1}">${l.glyph ? `<svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">${GLYPHS[l.glyph]}</svg>` : ''}<span>${l.name}</span></span>`;

export function mountLogoStrip(root: HTMLElement) {
  const el = document.createElement('section');
  el.id = 'logos'; el.className = 'logo-strip'; el.setAttribute('aria-label', content.label);
  el.innerHTML = `<ul class="logo-strip__grid" role="list">${content.logos.map(l => `<li aria-label="${l.name}">${mark(l)}</li>`).join('')}</ul>`;
  root.append(el);
}
