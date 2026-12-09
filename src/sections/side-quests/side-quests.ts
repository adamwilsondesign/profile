import './side-quests.css';
import { sideQuests as content, type SideQuest } from '../../content/site';
import { isSuspended, onSuspendChange } from '../../lib/page-suspend';
import { reveal } from '../../lib/reveal';

/**
 * 06 Side Quests — reference: MacBook Neo "Get the highlights." (docs/sections/06-side-quests.md).
 * Native snap scroller + one small controller: state (playing | paused | ended), current index, progress (dwell clock for stills, the film's own time for videos).
 * Auto-advance never moves focus. Leaving the section auto-pauses; returning resumes unless the user paused.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const SIZES: [string, string][] = [['(max-width: 734px)', 'small'], ['(max-width: 1068px)', 'medium'], ['all', 'large']];
const ADVANCE_MS = 1000, JUMP_MS = 750;   // reference: ≈1.0 s advance, ≈0.75 s dot jump (m)
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const ICONS = `<svg viewBox="0 0 24 24" aria-hidden="true">
  <g data-g="pause" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.3"/><rect x="13.5" y="5" width="4" height="14" rx="1.3"/></g>
  <path data-g="play" fill="currentColor" d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10.2-6.4c.6-.4.6-1.3 0-1.7L9.6 4.8C8.9 4.3 8 4.8 8 5.6z"/>
  <path data-g="replay" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12a7 7 0 1 0 2.1-5M5 4v4h4"/></svg>`;

function media(q: SideQuest, i: number) {
  const m = q.media;
  if (m.kind === 'video') return `<video class="sq__video" muted playsinline preload="none" aria-label="${esc(m.alt)}" poster="${m.base}-large.jpg"></video>`;
  return `<picture>${SIZES.slice(0, 2).map(([qq, s]) => `<source media="${qq}" srcset="${m.base}-${s}.jpg">`).join('')}<img src="${m.base}-large.jpg" alt="${esc(m.alt)}" ${i ? 'loading="lazy"' : ''} decoding="async"></picture>`;
}

export function mountSideQuests(root: HTMLElement) {
  const Q = content.items; const N = Q.length;
  // Hook for QA/design review only: ?sq-cta-preview shows the optional CTA treatment on card 1 (no real destinations yet).
  const ctaPreview = new URLSearchParams(location.search).has('sq-cta-preview');
  const el = document.createElement('section');
  el.id = 'side-quests'; el.className = 'sq'; el.dataset.state = 'paused'; el.dataset.pass = 'out'; el.setAttribute('aria-labelledby', 'sq-title');
  el.setAttribute('aria-roledescription', 'gallery');
  el.innerHTML = `
    <div class="sq__header"><h2 class="sq__title" id="sq-title">${esc(content.header)}</h2>${content.note ? `<p class="sq__note">${esc(content.note)}</p>` : ''}</div>
    <div class="sq__stage">
    <ul class="sq__gallery" aria-label="${esc(content.label)}">
      ${Q.map((q, i) => { const cta = q.cta ?? (ctaPreview && i === 0 ? { label: 'Read the build notes', href: '#side-quests' } : null);
        return `<li class="sq__card" id="sq-card-${q.id}" data-theme="${q.theme}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${N}: ${esc(q.name)}">
        <div class="sq__media">${media(q, i)}</div>
        ${q.caption || cta ? `<div class="sq__caption">${q.caption ? esc(q.caption) : ''}${cta ? `<br><a class="sq__cta" href="${esc(cta.href)}">${esc(cta.label)}<span aria-hidden="true"> ›</span></a>` : ''}</div>` : ''}
      </li>`; }).join('')}
    </ul>
    <div class="sq__controls">
      <div class="sq__dots" role="tablist" aria-label="Choose a side quest">
        ${Q.map((q, i) => `<button class="sq__dot" type="button" role="tab" aria-controls="sq-card-${q.id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" aria-label="${esc(q.name)}"><i></i></button>`).join('')}
      </div>
      <button class="sq__play" type="button" aria-label="Pause ${content.label}">${ICONS}</button>
    </div></div>`;
  root.append(el);
  reveal([el.querySelector<HTMLElement>('.sq__title')]);   // D-034 header entrance

  const gallery = el.querySelector<HTMLElement>('.sq__gallery')!;
  const cards = [...el.querySelectorAll<HTMLElement>('.sq__card')];
  const dots = [...el.querySelectorAll<HTMLButtonElement>('.sq__dot')];
  const btn = el.querySelector<HTMLButtonElement>('.sq__play')!;
  const videos = cards.map(c => c.querySelector<HTMLVideoElement>('video'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  type State = 'playing' | 'paused' | 'ended';
  let state: State = 'paused', index = 0, elapsed = 0, endedFor = 0 /* ms the film has rested on its last frame */, manual = false, visible = false, raf = 0, last = 0, anim = 0, ourScroll = false;
  // Progress source per card. Stills: a dwell clock (≈6.6 s, reference). Films: the film itself — progress is
  // currentTime / duration and the card advances only once the film has ended, so a slow or buffering video is never
  // cut short and the indicator never runs ahead of the picture. If a film fails, its card falls back to the clock;
  // if it never starts, a generous ceiling keeps the gallery from stalling for good.
  const STALL_MS = 12000;
  const film = (i: number) => { const v = videos[i]; return v && cards[i].dataset.mediaFailed !== 'true' ? v : null; };
  const progress = (i: number) => { const v = film(i); if (!v) return Math.min(1, elapsed / content.dwellMs);
    return v.ended ? 1 : v.duration ? Math.min(1, v.currentTime / v.duration) : 0; };
  const done = (i: number) => { const v = film(i); if (!v) return elapsed >= content.dwellMs;
    return (v.ended && endedFor >= 100) || elapsed >= Math.max(content.dwellMs, (v.duration || 0) * 1000) + STALL_MS; };

  // ── media: pick a source per breakpoint, load only the current (and next) video; others stay paused at 0
  const srcFor = (base: string) => `${base}-${SIZES.find(([q]) => matchMedia(q).matches)![1]}`;
  const prime = (i: number) => { const v = videos[i]; if (!v || v.dataset.src) return; const b = srcFor(Q[i].media.base); v.dataset.src = b; v.poster = `${b}.jpg`; v.src = `${b}.mp4`; v.preload = 'auto'; };
  SIZES.forEach(([q]) => matchMedia(q).addEventListener('change', () => videos.forEach((v, i) => { if (v?.dataset.src) { delete v.dataset.src; prime(i); } })));
  const syncVideos = () => videos.forEach((v, i) => {
    if (!v) return;
    if (i !== index) { if (!v.paused) v.pause(); if (v.currentTime) v.currentTime = 0; return; }
    prime(i);
    if (state === 'playing' && visible && !isSuspended()) { const p = v.play(); p?.catch(() => {}); } else if (!v.paused) v.pause();
  });

  // ── rendering of state
  const paint = () => {
    el.dataset.state = state;
    btn.setAttribute('aria-label', `${state === 'playing' ? 'Pause' : state === 'ended' ? 'Replay' : 'Play'} ${content.label}`);
    dots.forEach((d, i) => { d.setAttribute('aria-selected', String(i === index)); d.tabIndex = i === index ? 0 : -1; });
    dots[index].style.setProperty('--p', String(progress(index)));
  };

  // ── horizontal motion (eased; snap suspended while we drive it)
  const scrollToCard = (i: number, ms: number) => {
    cancelAnimationFrame(anim);
    const from = gallery.scrollLeft, to = cards[i].offsetLeft - cards[0].offsetLeft;
    if (reduce.matches || ms === 0 || Math.abs(to - from) < 1) { ourScroll = true; gallery.scrollLeft = to; requestAnimationFrame(() => (ourScroll = false)); return; }
    gallery.classList.add('is-animating'); ourScroll = true; const t0 = performance.now();
    const step = (t: number) => { const k = Math.min(1, (t - t0) / ms); gallery.scrollLeft = from + (to - from) * easeOut(k);
      if (k < 1) anim = requestAnimationFrame(step); else { anim = 0; gallery.classList.remove('is-animating'); requestAnimationFrame(() => (ourScroll = false)); } };
    anim = requestAnimationFrame(step);
  };
  // Direct manipulation always wins: a swipe, drag or horizontal wheel during an advance/jump stops our animation and
  // hands the gallery back to native snap scrolling; the scroll handler below then treats it as a user takeover.
  const yieldToUser = () => {
    if (!anim) return;
    cancelAnimationFrame(anim); anim = 0; gallery.classList.remove('is-animating'); ourScroll = false;
  };
  gallery.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) yieldToUser(); }, { passive: true });
  gallery.addEventListener('pointerdown', yieldToUser);
  gallery.addEventListener('touchstart', yieldToUser, { passive: true });
  const go = (i: number, ms: number) => { index = i; elapsed = 0; endedFor = 0; prime(i); if (i + 1 < N) prime(i + 1); scrollToCard(i, ms); syncVideos(); paint(); };

  // ── clock: progress advances only while playing, visible, not suspended
  const running = () => state === 'playing' && visible && !isSuspended();
  const tick = (t: number) => {
    raf = 0; if (!running()) return;
    const dt = Math.min(100, t - last); last = t;
    elapsed += dt; if (film(index)?.ended) endedFor += dt;
    if (done(index)) {
      if (index < N - 1) go(index + 1, ADVANCE_MS);
      else { state = 'ended'; endedFor = 0; paint(); syncVideos(); return; }
    }
    paint(); raf = requestAnimationFrame(tick);
  };
  const evaluate = () => { syncVideos(); paint(); if (running() && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  // Play/pause control restored (D-038, user direction): autoplay is the default; a pause is kept until the visitor
  // plays again, including across leaving and re-entering the section (MASTER-SPEC §11).
  btn.addEventListener('click', () => {
    if (state === 'playing') { manual = true; state = 'paused'; }
    else if (state === 'ended') { manual = false; state = 'playing'; go(0, ADVANCE_MS); }
    else { manual = false; state = 'playing'; }
    evaluate();
  });
  // A dot jumps to its card. It replays after the end, otherwise it keeps the current play/pause choice.
  dots.forEach((d, i) => d.addEventListener('click', () => {
    if (state === 'ended') { state = reduce.matches ? 'paused' : 'playing'; manual = false; }
    go(i, JUMP_MS); evaluate();
  }));
  // roving tabindex for the tablist
  el.querySelector('.sq__dots')!.addEventListener('keydown', e => {
    const k = (e as KeyboardEvent).key; const cur = dots.indexOf(document.activeElement as HTMLButtonElement); if (cur < 0) return;
    const n = k === 'ArrowRight' ? cur + 1 : k === 'ArrowLeft' ? cur - 1 : k === 'Home' ? 0 : k === 'End' ? N - 1 : -9;
    if (n === -9) return; e.preventDefault(); const t = (n + N) % N; dots[t].focus(); dots[t].click();
  });

  // ── a user swipe / scroll of the gallery takes over: land on the snapped card and pause
  let settle = 0;
  gallery.addEventListener('scroll', () => {
    if (ourScroll) return;
    clearTimeout(settle);
    settle = window.setTimeout(() => {
      const x = gallery.scrollLeft; let best = 0;
      cards.forEach((c, i) => { if (Math.abs(c.offsetLeft - cards[0].offsetLeft - x) < Math.abs(cards[best].offsetLeft - cards[0].offsetLeft - x)) best = i; });
      if (state === 'playing') manual = true;
      if (state !== 'ended' || best !== index) state = 'paused';
      if (best !== index) { index = best; elapsed = 0; endedFor = 0; }
      evaluate();
    }, 140);
  }, { passive: true });

  // ── visibility: auto-pause on leave, resume on return unless manually paused (MASTER-SPEC §11)
  new IntersectionObserver(([e]) => {
    const was = visible; visible = e.isIntersecting && e.intersectionRatio >= .5;
    passIn();
    if (visible && !was && state === 'paused' && !manual && !reduce.matches) state = 'playing';
    evaluate();
  }, { threshold: [0, .5, .75] }).observe(gallery);
  // Floating controls enter with the gallery and leave with it (D-034); keyboard focus inside them keeps them in.
  let ctlFocus = false;
  function passIn() { el.dataset.pass = visible || ctlFocus ? 'in' : 'out'; }
  const ctl = el.querySelector<HTMLElement>('.sq__controls')!;
  ctl.addEventListener('focusin', () => { ctlFocus = true; passIn(); });
  ctl.addEventListener('focusout', () => { ctlFocus = false; passIn(); });
  onSuspendChange(evaluate);
  reduce.addEventListener('change', () => { if (reduce.matches && state === 'playing') { state = 'paused'; } evaluate(); });
  videos.forEach((v, i) => v?.addEventListener('error', () => { cards[i].dataset.mediaFailed = 'true'; }));

  prime(0); paint();
  // debug/QA handle
  (window as any).__sq = { get state() { return state; }, get index() { return index; }, get elapsed() { return elapsed; }, get manual() { return manual; } };
}
