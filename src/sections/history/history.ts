import './history.css';
import { history as content } from '../../content/site';
import { createInlineVideo, ICON } from '../../lib/inline-video';
import { reveal } from '../../lib/reveal';

/**
 * 04 History — reference: Apple Watch Ultra 4 "Take a closer look." (docs/sections/04-history.md).
 * One state machine (`landing | open(n)`), two layouts: vertical expanding pills (≥ 735) and a horizontal pill row →
 * card carousel (≤ 734). Latest selection always wins: every transition is a CSS transition towards the current state.
 */
const SMALL = '(max-width: 734px)';
const PLUS = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 6.5v9M6.5 11h9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const CHEV = (d: 'up' | 'down' | 'left' | 'right') => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${{ up: 'M7 14l5-5 5 5', down: 'M7 10l5 5 5-5', left: 'M14 7l-5 5 5 5', right: 'M10 7l5 5-5 5' }[d]}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
// Stage 21: portrait tablets take the portrait cut (the landscape medium cut showed ≈36 % of its frame at 768×1024).
const srcset = (base: string, ext: string) => [['(max-width: 734px), (max-width: 1068px) and (orientation: portrait)', 'small'], ['(max-width: 1068px)', 'medium'], ['all', 'large']].map(([q, s]) => ({ query: q, src: `${base}-${s}.${ext}`, poster: `${base}-${s}.jpg` }));
const picture = (m: { base: string; alt: string }, eager = false) => `<picture><source media="(max-width: 734px), (max-width: 1068px) and (orientation: portrait)" srcset="${m.base}-small.jpg"><source media="(max-width: 1068px)" srcset="${m.base}-medium.jpg"><img src="${m.base}-large.jpg" alt="${m.alt}" ${eager ? '' : 'loading="lazy"'} decoding="async"></picture>`;

export function mountHistory(root: HTMLElement) {
  const C = content.chapters;
  const el = document.createElement('section');
  el.id = 'history'; el.className = 'history'; el.dataset.state = 'landing'; el.setAttribute('aria-labelledby', 'history-title');
  el.innerHTML = `
    <div class="history__header"><h2 class="history__title" id="history-title">${content.header}</h2></div>
    <div class="history__stage">
      <div class="history__media">
        <figure class="history__figure is-active" data-index="-1">${picture(content.landing, true)}</figure>
        ${C.map((c, i) => `<figure class="history__figure" data-index="${i}" data-type="${c.media.type}">${c.media.type === 'image' ? picture(c.media) :
          `<video muted loop playsinline preload="none" aria-label="${c.media.alt}"></video><button class="media-toggle history__media-toggle" type="button">${ICON}</button>`}</figure>`).join('')}
      </div>
      <ol class="history__list" aria-label="Chapters">
        ${C.map((c, i) => `<li class="history__item" data-index="${i}">
          <span class="history__bg" aria-hidden="true"></span>
          <button class="history__pill" type="button" aria-expanded="false" aria-controls="history-card-${i}" id="history-pill-${i}">${PLUS}<span>${c.label}</span></button>
          <div class="history__card" id="history-card-${i}" role="region" aria-labelledby="history-pill-${i}" hidden><p><strong>${c.title}</strong> ${c.body}</p></div>
        </li>`).join('')}
      </ol>
      <div class="history__chevrons">
        <button class="history__chev" type="button" data-dir="-1" aria-label="Previous chapter">${CHEV('up')}</button>
        <button class="history__chev" type="button" data-dir="1" aria-label="Next chapter">${CHEV('down')}</button>
      </div>
      <button class="history__close" type="button" aria-label="Close chapter">${CLOSE}</button>
      <div class="history__row-zone"><div class="history__row-wrap"><div class="history__row" role="list" aria-label="Chapters">
        ${C.map((c, i) => `<button class="history__row-pill" role="listitem" type="button" data-index="${i}">${PLUS}<span>${c.label}</span></button>`).join('')}
      </div></div></div>
      <div class="history__carousel" aria-roledescription="carousel" aria-label="Chapters">
        <div class="history__track">${C.map((c, i) => `<div class="history__slide" data-index="${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} of 7"><p><strong>${c.title}</strong> ${c.body}</p></div>`).join('')}</div>
        <button class="history__paddle" type="button" data-dir="-1" aria-label="Previous chapter">${CHEV('left')}</button>
        <button class="history__paddle" type="button" data-dir="1" aria-label="Next chapter">${CHEV('right')}</button>
      </div>
    </div>`;
  root.append(el);
  reveal([el.querySelector<HTMLElement>('.history__title')]);   // D-034 header entrance

  const $ = <T extends Element>(s: string) => el.querySelector<T>(s)!;
  const $$ = <T extends Element>(s: string) => [...el.querySelectorAll<T>(s)];
  const items = $$<HTMLLIElement>('.history__item'), figures = $$<HTMLElement>('.history__figure');
  const track = $<HTMLElement>('.history__track'), row = $<HTMLElement>('.history__row');
  const small = matchMedia(SMALL);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let open = -1, lastOpen = 0, fadeTimer = 0;

  // Media: chapter videos attach their sources only when first opened (MASTER-SPEC §11).
  const players = new Map<number, ReturnType<typeof createInlineVideo>>();
  figures.forEach(f => { const i = +f.dataset.index!; f.querySelector('img')?.addEventListener('error', () => { f.dataset.mediaFailed = 'true'; }); if (i >= 0) f.querySelector('video')?.addEventListener('error', () => { f.dataset.mediaFailed = 'true'; }); });
  const ensurePlayer = (i: number) => {
    if (players.has(i) || C[i].media.type !== 'video') return;
    const f = figures[i + 1];
    players.set(i, createInlineVideo({ video: f.querySelector('video')!, toggle: f.querySelector<HTMLButtonElement>('.history__media-toggle'), observe: f, sources: srcset(C[i].media.base, 'mp4'), playRatio: 0.3, label: `${C[i].label} video` }));
  };

  // Desktop sizing: each item's height/width animate between pill and card size; the list stays centred.
  const sizeItems = () => {
    items.forEach((li, i) => {
      const pill = li.querySelector<HTMLElement>('.history__pill')!, card = li.querySelector<HTMLElement>('.history__card')!;
      card.hidden = false; const cw = card.offsetWidth, ch = card.offsetHeight; card.hidden = i !== open;
      const isOpen = i === open;
      li.style.setProperty('--w', `${isOpen ? cw : pill.offsetWidth}px`); li.style.setProperty('--h', `${isOpen ? ch : 56}px`);
    });
  };

  const render = (focusTarget?: HTMLElement | null) => {
    el.dataset.state = open < 0 ? 'landing' : 'open';
    figures.forEach(f => { const on = +f.dataset.index! === open; f.classList.toggle('is-active', on); if (on) f.classList.add('was-active'); });
    // Keep every previously shown figure underneath until the newest one has fully faded in (no dip to black).
    // One timer, restarted by each selection: rapid switching never strips a figure that is still covering the stage.
    clearTimeout(fadeTimer);
    fadeTimer = window.setTimeout(() => figures.forEach(f => { if (!f.classList.contains('is-active')) f.classList.remove('was-active'); }), reduce.matches ? 0 : 650);
    players.forEach((p, i) => { if (i !== open) p.pause(); });
    if (open >= 0) { ensurePlayer(open); if (C[open].media.type === 'video') players.get(open)?.play(); }
    items.forEach((li, i) => { li.classList.toggle('is-open', i === open); li.querySelector('.history__pill')!.setAttribute('aria-expanded', String(i === open)); });
    sizeItems();
    $$<HTMLButtonElement>('.history__chev, .history__paddle').forEach(b => { b.disabled = open < 0 || (b.dataset.dir === '-1' ? open === 0 : open === 6); });
    $$<HTMLElement>('.history__slide').forEach((s, i) => { s.toggleAttribute('inert', i !== open); });
    if (open >= 0 && small.matches) scrollSlide(open, false);
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  };
  const go = (i: number, focus?: HTMLElement | null) => { open = Math.max(-1, Math.min(6, i)); if (open >= 0) lastOpen = open; render(focus); };
  const close = () => {
    const back = lastOpen; open = -1; render();
    if (small.matches) { const p = row.children[back] as HTMLElement; row.scrollLeft = p.offsetLeft - (row.clientWidth - p.offsetWidth) / 2; p.focus({ preventScroll: true }); }
    else $<HTMLElement>(`#history-pill-${back}`).focus({ preventScroll: true });
  };

  // Desktop / tablet controls
  items.forEach((li, i) => li.querySelector('.history__pill')!.addEventListener('click', () => go(i, li.querySelector<HTMLElement>('.history__card'))));
  $$<HTMLButtonElement>('.history__chev').forEach(b => b.addEventListener('click', () => {
    go(open + +b.dataset.dir!);
    const other = $$<HTMLButtonElement>('.history__chev').find(x => x !== b)!;
    (b.disabled ? other : b).focus({ preventScroll: true });
  }));
  $('.history__close').addEventListener('click', close);
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open >= 0) { e.preventDefault(); close(); }               // deviation D-013: added for a11y
    const t = e.target as HTMLElement;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && t.closest('.history__list')) {
      e.preventDefault(); const idx = +t.closest<HTMLElement>('.history__item')!.dataset.index! + (e.key === 'ArrowDown' ? 1 : -1);
      el.querySelector<HTMLElement>(`#history-pill-${Math.max(0, Math.min(6, idx))}`)?.focus();
    }
  });

  // Small: row → carousel. Swiping the carousel changes the chapter once the scroll settles.
  const slideLeft = (i: number) => (track.children[i] as HTMLElement).offsetLeft - parseFloat(getComputedStyle(track).paddingLeft);
  const scrollSlide = (i: number, smooth: boolean) => track.scrollTo({ left: slideLeft(i), behavior: smooth && !reduce.matches ? 'smooth' : 'instant' as ScrollBehavior });
  $$<HTMLButtonElement>('.history__row-pill').forEach(b => b.addEventListener('click', () => go(+b.dataset.index!, $<HTMLElement>('.history__close'))));
  $$<HTMLButtonElement>('.history__paddle').forEach(b => b.addEventListener('click', () => { const n = Math.max(0, Math.min(6, open + +b.dataset.dir!)); scrollSlide(n, true); go(n); }));
  let settle = 0;
  track.addEventListener('scroll', () => { clearTimeout(settle); settle = window.setTimeout(() => {
    if (open < 0 || !small.matches) return;
    const n = Math.round(track.scrollLeft / ((track.children[1] as HTMLElement).offsetLeft - (track.children[0] as HTMLElement).offsetLeft));
    if (n !== open && n >= 0 && n <= 6) { open = n; lastOpen = n; const keep = track.scrollLeft; render(); track.scrollLeft = keep; }
  }, 120); }, { passive: true });

  new ResizeObserver(() => sizeItems()).observe($('.history__stage'));
  small.addEventListener('change', () => render());
  document.fonts?.ready.then(() => sizeItems());
  render();
}
