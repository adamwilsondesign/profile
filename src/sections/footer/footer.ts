import './footer.css';
import { footer as content, nav } from '../../content/site';

/**
 * 10 Footer — PROVISIONAL (docs/sections/10-footer.md). Identity, copyright and configurable links only.
 * The navigation menu is deferred and is not part of this footer (D-006).
 */
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export function mountFooter() {
  const el = document.createElement('footer');
  el.className = 'site-footer';
  const links = (content.links.length ? content.links : [...nav.left, ...nav.right]).filter(l => l.label && l.href);
  el.innerHTML = `
    <div class="site-footer__inner">
      <p class="site-footer__name">${esc(content.name)}</p>
      ${links.length ? `<nav class="site-footer__links" aria-label="Footer"><ul>${links.map(l => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join('')}</ul></nav>` : ''}
      <p class="site-footer__legal">Copyright © ${new Date().getFullYear()} ${esc(content.name)}. All rights reserved.${content.note ? ` <span class="site-footer__note">${esc(content.note)}</span>` : ''}</p>
    </div>`;
  document.body.insertBefore(el, document.getElementById('app')!.nextSibling);
}
