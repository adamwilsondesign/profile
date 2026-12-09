/**
 * 05b — Shared case-study modal (one instance, any project). Spec: docs/sections/05b-case-study-modal.md.
 * Native <dialog> (top layer, inert page, Escape) that is itself the scroll container; the homepage stays mounted,
 * locked and in place underneath. Opens on `casestudy:open` from the Projects gallery.
 */
import './case-study.css';
import { projects, type CaseBlock, type Pic, type Project } from '../../content/projects';
import { onCaseStudyRequest } from '../../lib/case-study-bus';
import { setSuspended } from '../../lib/page-suspend';

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const rich = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const img = (p: Pic, eager = false) => `<img src="${p.src}" alt="${esc(p.alt)}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const OPEN_MS = 1000, CLOSE_MS = 800;           // dossier §B: settles ≈0.9–1.1 s; closes ≈0.8 s (m)
const EASE_OPEN = 'cubic-bezier(.22, .9, .26, 1)', EASE_CLOSE = 'cubic-bezier(.5, 0, .75, .3)';  // (e) easing unverified

function block(b: CaseBlock, i: number): string {
  switch (b.type) {
    case 'intro': return `<section class="csb csb--intro"><div class="cs__col"><h3>${esc(b.heading)}</h3></div>
      <div class="cs__visual">${img(b.visual)}</div><div class="cs__col"><p>${rich(b.lead)}</p></div></section>`;
    case 'comparison': {
      const max = Math.max(...b.rows.map(r => r.value));
      return `<section class="csb csb--cmp"><div class="cs__col"><h4 id="cs-cmp-${i}">${esc(b.heading)}</h4>
        <div class="cmp"><ul class="cmp__rows" aria-labelledby="cs-cmp-${i}">${b.rows.map(r => `<li class="cmp__row">
          <span class="cmp__label">${esc(r.label)}<b>${esc(r.display)} <span class="visually-hidden">${esc(b.unit)}</span></b></span>
          <span class="cmp__bar" aria-hidden="true"><i style="--v:${(r.value / max).toFixed(4)}"></i></span></li>`).join('')}</ul>
        <div class="cmp__stats">${b.stats.map(s => `<div class="cmp__stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div></div>
        <p class="cmp__note">Unit: ${esc(b.unit)}.</p></div></section>`;
    }
    case 'asym': return `<section class="csb csb--asym csb--${b.side}"><div class="asym__text"><h3>${esc(b.heading)}</h3><p>${rich(b.text)}</p></div>
      <div class="asym__media">${img(b.visual)}</div></section>`;
    case 'showcase': return `<section class="csb csb--show"><div class="cs__col"><h3>${esc(b.heading)}</h3></div>
      <div class="show__media">${img(b.visual)}</div><div class="cs__col"><p>${rich(b.lead)}</p></div></section>`;
    case 'pair': return `<section class="csb csb--pair"><div class="cs__col"><h3>${esc(b.heading)}</h3></div><div class="pair">
      ${b.items.map(it => `<div class="pair__item"><div class="pair__media">${img(it.visual)}</div><p>${rich(it.text)}</p></div>`).join('')}</div></section>`;
  }
}

export function render(p: Project): string {
  const c = p.caseStudy;
  return `<h2 class="cs__title" id="cs-title">${esc(c.title)}</h2>
    <div class="cs__hero"${c.heroFocus ? ` style="--focus:${c.heroFocus}"` : ''}>${img(c.hero, true)}</div>
    ${c.blocks.map(block).join('')}`;
}

export function mountCaseStudy() {
  const dlg = document.createElement('dialog');
  dlg.className = 'cs'; dlg.setAttribute('aria-labelledby', 'cs-title'); dlg.tabIndex = -1;
  dlg.innerHTML = `<div class="cs__scrim" aria-hidden="true"></div>
    <div class="cs__veil cs__veil--t" aria-hidden="true"></div><div class="cs__veil cs__veil--l" aria-hidden="true"></div><div class="cs__veil cs__veil--r" aria-hidden="true"></div><div class="cs__veil cs__veil--b" aria-hidden="true"></div>
    <article class="cs__panel"></article>
    <button class="cs__close" type="button" aria-label="Close"><span class="cs__close-label" aria-hidden="true"></span><span class="cs__close-disc" aria-hidden="true"></span><svg class="cs__close-x" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>`;
  document.body.append(dlg);
  const panel = dlg.querySelector<HTMLElement>('.cs__panel')!;
  const close = dlg.querySelector<HTMLButtonElement>('.cs__close')!;
  const veilT = dlg.querySelector<HTMLElement>('.cs__veil--t')!, veils = [...dlg.querySelectorAll<HTMLElement>('.cs__veil')];
  const closeLabel = dlg.querySelector<HTMLElement>('.cs__close-label')!, closeDisc = dlg.querySelector<HTMLElement>('.cs__close-disc')!, closeX = dlg.querySelector<SVGElement>('.cs__close-x')!;

  type State = 'closed' | 'opening' | 'open' | 'closing';
  let state: State = 'closed', trigger: HTMLElement | null = null, savedY = 0, anims: Animation[] = [], io: IntersectionObserver | null = null;
  const root = document.documentElement;
  const debug = (window as any).__cs = { get state() { return state; }, get savedY() { return savedY; } };
  void debug;

  const lock = () => {
    savedY = scrollY;
    const sb = innerWidth - root.clientWidth;
    root.style.overflow = 'hidden'; if (sb > 0) root.style.paddingRight = `${sb}px`;
  };
  const unlock = () => { root.style.overflow = ''; root.style.paddingRight = ''; if (scrollY !== savedY) scrollTo(0, savedY); };

  /** Timed animation helper. Timings are written for the opening; the closing plays the same choreography mirrored
   *  in time (reversed keyframes, delay = T − delay − duration), so the close is the open run backwards. */
  const tl = (dir: 'in' | 'out', T: number) => (el: Element, kf: Keyframe[], d: number, D: number, easing = 'linear') =>
    el.animate(dir === 'in' ? kf : [...kf].reverse(), { delay: dir === 'in' ? d : Math.max(0, T - d - D), duration: D, easing, fill: 'both' });

  const run = (dir: 'in' | 'out') => {
    const rm = reduce(), T = dir === 'in' ? OPEN_MS : CLOSE_MS, easing = dir === 'in' ? EASE_OPEN : EASE_CLOSE;
    const riseY = Math.round(Math.min(innerHeight * .4, 360)), rise = `translateY(${riseY}px)`;
    const a = tl(dir, T), cs = getComputedStyle(dlg), top = parseFloat(cs.getPropertyValue('--top')), rad = parseFloat(cs.getPropertyValue('--radius'));
    if (rm) return [panel, close, ...veils].map(el => a(el, [{ opacity: 0 }, { opacity: 1 }], 0, 200));
    const list: Animation[] = [
      // Blur veils: the top band (the large area exposed while the panel rises) fades in with the rise and tracks the
      // panel's top edge; the thin side/bottom gutters fade in only as the panel settles, so no more than one blur
      // layer is recomposited per frame during the motion (D-035 frame-time measurements).
      a(veilT, [{ opacity: 0 }, { opacity: 1 }], 0, T * .6),
      ...veils.filter(v => v !== veilT).map(v => a(v, [{ opacity: 0 }, { opacity: 1 }], T * .8, T * .2)),
      veilT.animate(dir === 'in' ? [{ height: `${top + riseY + rad}px` }, { height: `${top + rad}px` }] : [{ height: `${top + rad}px` }, { height: `${top + riseY + rad}px` }], { duration: T, easing, fill: 'both' }),
      // opacity completes early (by 35 % in, from 65 % out) so the panel never reads as a ghost while it rises
      panel.animate(dir === 'in'
        ? [{ opacity: 0, transform: rise }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'none' }]
        : [{ opacity: 1, transform: 'none' }, { opacity: 1, offset: .65 }, { opacity: 0, transform: rise }],
        { duration: T, easing, fill: 'both' }),
    ];
    // The pass collapses into the close button in place: label out → pill → circle → ⊕ turns into ×.
    const t = trigger?.getBoundingClientRect(), c = close.getBoundingClientRect();
    if (t && t.width) {
      const dx = t.left + t.width / 2 - (c.left + c.width / 2), dy = t.top + t.height / 2 - (c.top + c.height / 2);
      const S = T / OPEN_MS;   // close runs the same choreography in 0.8 of the time
      list.push(
        a(close, [{ width: `${t.width}px`, translate: `${dx}px ${dy}px` }, { width: '56px', translate: '0 0' }], 90 * S, 380 * S, 'cubic-bezier(.3, 0, .15, 1)'),
        a(closeLabel, [{ opacity: 1 }, { opacity: 0 }], 0, 110 * S),
        a(closeDisc, [{ opacity: 1 }, { opacity: 0 }], 260 * S, 260 * S),
        a(closeX, [{ color: '#1d1d1f' }, { color: '#f5f5f7' }], 260 * S, 260 * S),   // D-041: black plus on the light square
        a(closeX, [{ rotate: '45deg' }, { rotate: '0deg' }], 230 * S, 420 * S, 'cubic-bezier(.3, 0, .15, 1)'));
    } else list.push(a(close, [{ opacity: 0 }, { opacity: 1 }], 0, 200));
    return list;
  };

  const finishClose = () => {
    anims.forEach(a => a.cancel()); anims = [];
    io?.disconnect(); io = null;
    dlg.close(); dlg.removeAttribute('data-project');
    unlock();
    setSuspended(false);
    if (trigger) { trigger.style.visibility = ''; trigger.focus({ preventScroll: true }); }
    if (scrollY !== savedY) scrollTo(0, savedY);
    state = 'closed'; dispatchEvent(new CustomEvent('casestudy:closed'));
  };

  function open(id: string, t: HTMLElement) {
    if (state !== 'closed') return;
    const p = projects.find(x => x.id === id); if (!p) return;
    state = 'opening'; trigger = t;
    panel.innerHTML = render(p); dlg.dataset.project = id;
    closeLabel.textContent = t.querySelector('.pcta__label')?.textContent ?? '';
    close.setAttribute('aria-label', `Close ${p.name} case study`);
    lock(); setSuspended(true);
    dlg.showModal(); dlg.scrollTop = 0; dlg.focus({ preventScroll: true });
    t.style.visibility = 'hidden';
    // comparison bars grow once in view of the dialog's own scroll
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io?.unobserve(e.target); } }), { root: dlg, threshold: .3 });
    panel.querySelectorAll('.csb--cmp').forEach(el => reduce() ? el.classList.add('is-in') : io!.observe(el));
    anims = run('in');
    Promise.all(anims.map(a => a.finished)).then(() => { if (state === 'opening') { state = 'open'; dispatchEvent(new CustomEvent('casestudy:opened')); } }, () => {});
  }

  function requestClose() {
    if (state === 'closed' || state === 'closing') return;
    if (state === 'opening') {
      // rapid open→close: reverse the running opening from wherever it is
      state = 'closing';
      anims.forEach(a => a.reverse());
      Promise.all(anims.map(a => a.finished)).then(() => { if (state === 'closing') finishClose(); }, () => {});
      return;
    }
    state = 'closing';
    anims.forEach(a => a.cancel());
    anims = run('out');
    Promise.all(anims.map(a => a.finished)).then(() => { if (state === 'closing') finishClose(); }, () => {});
  }

  close.addEventListener('click', requestClose);
  dlg.addEventListener('cancel', e => { e.preventDefault(); requestClose(); });   // Escape
  // The browser may close the dialog itself (close-watcher rules on repeated Escape): clean up the same way.
  dlg.addEventListener('close', () => { if (state !== 'closed') finishClose(); });
  onCaseStudyRequest(({ id, trigger: t }) => open(id, t));
  // Preload the hero on intent (spec §6): hover / focus on a CTA.
  const pre = new Set<string>();
  addEventListener('pointerover', e => preload(e.target), { passive: true });
  addEventListener('focusin', e => preload(e.target));
  function preload(target: EventTarget | null) {
    const b = (target as Element | null)?.closest?.('.pcta[data-project]'); const id = b?.getAttribute('data-project');
    const p = id && !pre.has(id) && projects.find(x => x.id === id); if (!p) return;
    pre.add(id!); const i = new Image(); i.src = p.caseStudy.hero.src;
  }
}
