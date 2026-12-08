import './information.css';
import { information as content } from '../../content/site';
import { createInlineVideo, ICON } from '../../lib/inline-video';

/** 03 Information — reference: Apple HomeView "Delights up the house." (docs/sections/03-information.md). */
const rich = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

export function mountInformation(root: HTMLElement) {
  const el = document.createElement('section');
  el.id = 'information'; el.className = 'information'; el.setAttribute('aria-labelledby', 'information-title');
  el.innerHTML = `
    <h2 class="information__headline reveal" id="information-title">${content.headline}</h2>
    <div class="information__media">
      <div class="information__stage">
        <video class="information__video" muted loop playsinline preload="metadata" aria-label="${content.video.alt}"></video>
      </div>
      <div class="information__controls">
        <button class="media-toggle media-toggle--light information__toggle" type="button">${ICON}</button>
      </div>
    </div>
    <p class="information__copy reveal">${rich(content.paragraph)}</p>`;
  root.append(el);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Plays once ≈ 100 px of the section is in view (reference rel −100); pauses offscreen; manual pause persists.
  createInlineVideo({ video: el.querySelector('video')!, toggle: el.querySelector<HTMLButtonElement>('.information__toggle'),
    observe: el.querySelector('.information__media')!, sources: content.video.sources, playRatio: 0, rootMargin: '0px 0px -100px 0px',
    label: content.video.label });
  // One-time subtle text reveal on first entry (reference: fade/translate, staggered).
  if (!reduce) {
    el.classList.add('information--pre');
    new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { el.classList.add('information--in'); io.disconnect(); } }),
      { rootMargin: '0px 0px -15% 0px' }).observe(el);
  }
}
