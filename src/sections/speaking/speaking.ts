import './speaking.css';
import { speaking as content } from '../../content/site';
import { reveal } from '../../lib/reveal';

/**
 * 08b Speaking — PLACEHOLDER (D-041). Sits under Leadership and belongs to the Leadership nav link.
 * Layout is a neutral list until the design is decided; rows are labelled placeholders.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export function mountSpeaking(root: HTMLElement) {
  const el = document.createElement('section');
  el.id = 'speaking'; el.className = 'speaking'; el.setAttribute('aria-labelledby', 'speaking-title');
  el.innerHTML = `
    <div class="speaking__inner">
      <h2 class="speaking__header" id="speaking-title">${esc(content.header)}</h2>
      <p class="speaking__lead">${esc(content.lead)}</p>
      <ul class="speaking__list" role="list">
        ${content.talks.map(t => `<li class="speaking__row">
          <span class="speaking__date">${esc(t.date)}</span>
          <span class="speaking__event">${esc(t.event)}</span>
          <span class="speaking__title">${esc(t.title)}</span>
          <span class="speaking__place">${esc(t.place)}</span></li>`).join('')}
      </ul>
    </div>`;
  root.append(el);
  reveal([...el.querySelectorAll<HTMLElement>('.speaking__header, .speaking__lead, .speaking__list')]);
}
