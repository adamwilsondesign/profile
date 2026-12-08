import './closing.css';
import { closing as content } from '../../content/site';
import { reveal } from '../../lib/reveal';

/**
 * 09 Final CTA — PROVISIONAL (docs/sections/09-final-cta.md). No reference: a quiet, typography-led close.
 * The optional action renders only when `closing.action.href` is set; there is no invented contact destination.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export function mountClosing(root: HTMLElement) {
  const el = document.createElement('section');
  el.id = 'closing'; el.className = 'closing'; el.setAttribute('aria-labelledby', 'closing-title');
  const a = content.action;
  el.innerHTML = `
    <div class="closing__inner">
      <h2 class="closing__statement" id="closing-title">${content.statement.split('\n').map(esc).join('<br>')}</h2>
      ${content.body ? `<p class="closing__body">${esc(content.body)}</p>` : ''}
      ${a.href && a.label ? `<p class="closing__actions"><a class="closing__action" href="${esc(a.href)}">${esc(a.label)}</a></p>` : ''}
    </div>`;
  root.append(el);
  reveal([...el.querySelectorAll<HTMLElement>('.closing__statement, .closing__body, .closing__actions')]);   // D-034 header entrance
}
