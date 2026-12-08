import './projects.css';
import { projects, type Project } from '../../content/projects';
import { openCaseStudy } from '../../lib/case-study-bus';
import { createInlineVideo, ICON } from '../../lib/inline-video';
import { isSuspended, onSuspendChange } from '../../lib/page-suspend';
import { createTidewater } from './tidewater';
import { reveal } from '../../lib/reveal';

/**
 * 05 Projects gallery — four tiles: full / half + half / full (user adaptation; reference: iPad Pro theme tiles).
 * Each tile = one art-directed visual + one floating CTA pill (Apple "Learn how … ⊕" pattern) that is sticky
 * 30 px above the viewport bottom but contained by its own tile, expanding from a 56 px circle while the tile is
 * in view. CTAs only emit `openCaseStudy(id, trigger)`; the modal is a separate component (05b).
 */
const PLUS = '<span class="pcta__icon" aria-hidden="true"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="18"/><path d="M18 11v14M11 18h14" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg></span>';
// Tidewater identity card (part of the temporary demo visual; decorative, the canvas carries the alt text).
const TW_CARD = `<div class="tw-card" aria-hidden="true"><b>Tidewater</b><span>Surface currents · live</span>
  <i class="tw-card__bar"></i><span class="tw-card__scale"><em>0</em><em>0.8 m/s</em></span></div>`;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function visual(p: Project) {
  const v = p.home.visual;
  if (v.kind === 'image') return `<picture>${v.sources.slice(0, -1).map(s => `<source media="${s.query}" srcset="${s.src}">`).join('')}<img src="${v.sources.at(-1)!.src}" alt="${v.alt}" loading="lazy" decoding="async"></picture>`;
  if (v.kind === 'video') return `<video muted playsinline preload="metadata" aria-label="${v.alt}"></video>`;
  return `<canvas role="img" aria-label="${v.alt}"></canvas>${TW_CARD}<button class="media-toggle ptile__toggle" type="button">${ICON}</button>`;
}

export function mountProjects(root: HTMLElement) {
  const el = document.createElement('section');
  el.id = 'projects'; el.className = 'projects'; el.setAttribute('aria-label', 'Projects');
  const em = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const lead = (p: Project) => { const b = p.caseStudy.blocks.find(x => x.type === 'intro'); return b && 'lead' in b ? em(b.lead) : ''; };
  el.innerHTML = `<div class="projects__header"><h2 class="projects__title">Projects.</h2></div>
    <div class="projects__grid">${projects.map(p => `
      <article class="ptile ptile--${p.layout} ptile--${p.home.tone}" id="project-${p.id}" aria-label="${p.name}">
        <div class="ptile__media"><div class="ptile__visual">${visual(p)}</div></div>
        <div class="ptile__copy"><h3 class="ptile__headline">${p.caseStudy.title.split('\n').join('<br>')}</h3><p class="ptile__lead">${lead(p)}</p></div>
        <div class="ptile__rail"><button class="pcta" type="button" aria-haspopup="dialog" data-project="${p.id}" data-collapsed="true">
          <span class="pcta__bg" aria-hidden="true"></span><span class="pcta__label">${p.home.cta}</span>${PLUS}</button></div>
      </article>`).join('')}</div>`;
  root.append(el);
  reveal([el.querySelector<HTMLElement>('.projects__title')]);
  el.querySelectorAll<HTMLElement>('.ptile__copy').forEach(c => reveal([c.querySelector('h3'), c.querySelector('p')], { stagger: 80 }));

  el.querySelectorAll<HTMLElement>('.ptile').forEach((tile, i) => {
    const p = projects[i];
    const cta = tile.querySelector<HTMLButtonElement>('.pcta')!;
    cta.addEventListener('click', () => openCaseStudy(p.id, cta));
    // container-aware pill geometry: label width + icon, capped by the tile; collapse offset for the 56 px circle
    const fit = () => {
      const lab = cta.querySelector<HTMLElement>('.pcta__label')!;
      // Stage 21: where the full label cannot fit (≤ 390 px phones), show "Learn more"; the accessible name stays complete.
      lab.textContent = p.home.cta; cta.removeAttribute('aria-label');
      if (Math.ceil(lab.scrollWidth) + 82 > tile.clientWidth - 32) { cta.setAttribute('aria-label', p.home.cta); lab.textContent = 'Learn more'; }
      // left pad 20 + label + gap 16 + icon 36 + right pad 10; on narrow tiles the gap collapses before the label truncates
      const wnt = Math.min(Math.ceil(lab.scrollWidth) + 20 + 16 + 46, tile.clientWidth - 32);
      cta.style.setProperty('--pw', `${wnt}px`); cta.style.setProperty('--half', `${wnt / 2 - 28}px`);
      tile.style.setProperty('--media-h', `${tile.querySelector<HTMLElement>('.ptile__media')!.offsetHeight}px`);
    };
    new ResizeObserver(fit).observe(tile); document.fonts?.ready.then(fit);
    // expand while the tile meaningfully occupies the viewport (reference: 56 → 375 morph as the tile enters)
    // Outside that range the pass is hidden entirely (D-034, Apple choreography); keyboard focus always brings it in.
    let inView = false, focused = false;
    const sync = () => { const v = String(!(inView || focused)); if (cta.dataset.collapsed !== v) cta.dataset.collapsed = v; };
    new IntersectionObserver(([e]) => {
      const vis = e.intersectionRect.height / Math.min(innerHeight, e.boundingClientRect.height || 1);
      inView = e.isIntersecting && (inView ? vis > .15 : vis > .35); sync();   // hysteresis: no flip-flop near the edge
    }, { threshold: Array.from({ length: 21 }, (_, k) => k / 20) }).observe(tile);
    cta.addEventListener('focus', () => { focused = true; sync(); }); cta.addEventListener('blur', () => { focused = false; sync(); });

    const v = p.home.visual; const host = tile.querySelector<HTMLElement>('.ptile__visual')!;
    if (v.kind === 'video') {
      const video = host.querySelector('video')!; video.loop = !v.playOnce;
      createInlineVideo({ video, observe: host, sources: v.sources, playRatio: .4 });
    } else if (v.kind === 'animation') {
      const canvas = host.querySelector('canvas')!; const anim = createTidewater(canvas, { reduced: reduce() });
      const toggle = host.querySelector<HTMLButtonElement>('.ptile__toggle')!; let manual = false, visible = false;
      const ring = toggle.querySelector<SVGCircleElement>('.ring-progress')!;
      const sync = () => { toggle.dataset.state = anim.paused ? 'paused' : 'playing'; toggle.setAttribute('aria-label', `${anim.paused ? 'Play' : 'Pause'} ${p.name} animation`); };
      const tick = () => { ring.style.strokeDashoffset = String(100 - anim.progress * 100); if (!anim.paused) requestAnimationFrame(tick); };
      const evaluate = () => { if (visible && !manual && !reduce() && !isSuspended()) { if (anim.paused) { anim.play(); requestAnimationFrame(tick); } } else anim.pause(); sync(); };
      toggle.addEventListener('click', () => { if (anim.paused) { manual = false; anim.play(); requestAnimationFrame(tick); } else { manual = true; anim.pause(); } sync(); });
      new IntersectionObserver(([e]) => { visible = e.isIntersecting && e.intersectionRatio > .25; evaluate(); }, { threshold: [0, .25, .5] }).observe(host);
      onSuspendChange(evaluate);
      sync();
    }
  });
}
