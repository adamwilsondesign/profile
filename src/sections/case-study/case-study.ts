/**
 * 05b — Shared case-study modal (one instance, any project). Spec: docs/sections/05b-case-study-modal.md.
 * Native <dialog> (top layer, inert page, Escape) that is itself the scroll container; the homepage stays mounted,
 * locked and in place underneath. Opens on `casestudy:open` from the Projects gallery.
 */
import './case-study.css';
import { projects, DEMO_DATA_NOTE, type CaseBlock, type Pic, type Project } from '../../content/projects';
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
        <p class="cmp__note">Unit: ${esc(b.unit)}. ${esc(DEMO_DATA_NOTE)}</p></div></section>`;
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
  return `<span class="cs__eyebrow">Temporary demo project · fictional content for layout review</span>
    <h2 class="cs__title" id="cs-title">${esc(c.title)}</h2>
    <div class="cs__hero"${c.heroFocus ? ` style="--focus:${c.heroFocus}"` : ''}>${img(c.hero, true)}</div>
    ${c.blocks.map(block).join('')}`;
}

export function mountCaseStudy() {
  const dlg = document.createElement('dialog');
  dlg.className = 'cs'; dlg.setAttribute('aria-labelledby', 'cs-title'); dlg.tabIndex = -1;
  dlg.innerHTML = `<div class="cs__scrim" aria-hidden="true"></div><article class="cs__panel"></article>
    <button class="cs__close" type="button" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>`;
  document.body.append(dlg);
  const scrim = dlg.querySelector<HTMLElement>('.cs__scrim')!, panel = dlg.querySelector<HTMLElement>('.cs__panel')!;
  const close = dlg.querySelector<HTMLButtonElement>('.cs__close')!;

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

  /** Morph keyframes from the trigger pill to the 56 px close circle (FLIP). */
  const morph = () => {
    const t = trigger?.getBoundingClientRect(); const c = close.getBoundingClientRect();
    if (!t || !t.width) return null;
    return [{ transform: `translate(${t.left - c.left}px, ${t.top - c.top}px)`, width: `${t.width}px`, height: `${t.height}px` },
            { transform: 'translate(0, 0)', width: '56px', height: '56px' }];
  };

  const run = (dir: 'in' | 'out') => {
    const rm = reduce(), dur = dir === 'in' ? OPEN_MS : CLOSE_MS, easing = dir === 'in' ? EASE_OPEN : EASE_CLOSE;
    const rise = `translateY(${Math.round(Math.min(innerHeight * .4, 360))}px)`;
    const k = (from: Keyframe, to: Keyframe) => (dir === 'in' ? [from, to] : [to, from]);
    const list: Animation[] = [
      scrim.animate(k({ opacity: 0 }, { opacity: 1 }), { duration: rm ? 200 : dur * .6, easing: 'linear', fill: 'both' }),
      // opacity completes early (by 35 % in, from 65 % out) so the panel never reads as a ghost while it rises
      panel.animate(rm ? k({ opacity: 0 }, { opacity: 1 }) : dir === 'in'
        ? [{ opacity: 0, transform: rise }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'none' }]
        : [{ opacity: 1, transform: 'none' }, { opacity: 1, offset: .65 }, { opacity: 0, transform: rise }],
        { duration: rm ? 200 : dur, easing, fill: 'both' }),
    ];
    const m = !rm && morph();
    list.push(m ? close.animate(dir === 'in' ? m : [...m].reverse(), { duration: dur * .7, easing, fill: 'both' })
               : close.animate(k({ opacity: 0 }, { opacity: 1 }), { duration: 200, fill: 'both' }));
    list.push(close.firstElementChild!.animate(k({ opacity: 0 }, { opacity: 1 }), { duration: rm ? 200 : dur * .4, delay: dir === 'in' && !rm ? dur * .3 : 0, fill: 'both' }));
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
