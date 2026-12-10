import './hero.css';
import { hero as content, BP } from '../../content/site';
import { createInlineVideo, ICON } from '../../lib/inline-video';
import signature from '../../assets/signature.svg?raw';

/**
 * 01 Hero — reference: Apple Vision Pro "Entertainment" (docs/sections/01-hero.md).
 * Layout is pure CSS (sticky media inside a tall track; lockup scrolls 1:1 over it).
 * JS only writes two scroll-linked opacities (verified darkening scrim + attribution) and runs the video.
 */
// Ratios of the media height, measured at 1920/1440/1024 (docs/references/hero/data/deep.json).
const SCRIM_MAX = 0.5;
const SCRIM_FADE_START = 0.106; // pinned travel / media height where the scrim begins to clear
const SCRIM_FADE_END = 0.56;    // … and is fully clear (headline has left the media)

export function mountHero(root: HTMLElement) {
  const el = document.createElement('section');
  el.id = 'hero'; el.className = 'hero'; el.setAttribute('aria-labelledby', 'hero-title');
  el.innerHTML = `
    <div class="hero__track">
      <div class="hero__sticky">
        <div class="hero__media">
          <video class="hero__video" muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1"></video>
          <div class="hero__scrim" aria-hidden="true"></div>
          <button class="media-toggle hero__toggle" type="button">${ICON}</button>
          ${content.running ? `<p class="hero__running" aria-hidden="true">${content.running.map(t => `<span>${t}</span>`).join('')}</p>` : ''}
          ${content.attribution ? `<p class="hero__attribution"><a href="${content.attribution.href}" target="_blank" rel="noopener">${content.attribution.text}</a></p>` : ''}
        </div>
      </div>
      <div class="hero__lockup">
        <p class="hero__logo"><span class="hero__sig" aria-hidden="true">${signature}</span><span class="visually-hidden">${content.logo.label}</span></p>
        <h1 class="hero__headline" id="hero-title">${content.headline.map(l => `<span>${l}</span>`).join(' ')}</h1>
      </div>
    </div>
    ${content.body ? `<div class="hero__copy content"><p class="hero__body">${content.body.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</p></div>` : ''}`;
  root.append(el);

  const video = el.querySelector<HTMLVideoElement>('.hero__video')!;
  const media = el.querySelector<HTMLElement>('.hero__media')!;
  createInlineVideo({ video, toggle: el.querySelector<HTMLButtonElement>('.hero__toggle'), observe: media, sources: content.video.sources,
    playRatio: 0.32, resetOnExit: true, label: content.video.label });

  // Load intro (D-034, apple.com/ipad-pro hero): only when the page opens at the top and motion is allowed. The logo line
  // appears as soon as the film's first frame is ready (cap 1.2 s); the headline then fades in (1.8 s ease-in, +0.25 s).
  if (scrollY < 10 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.classList.add('hero--intro');
    let done = false; const go = () => { if (done) return; done = true; requestAnimationFrame(() => el.classList.add('hero--intro-in')); };
    video.addEventListener('loadeddata', go, { once: true }); video.addEventListener('error', go, { once: true });
    if (video.readyState >= 2) go(); setTimeout(go, 1200);
    addEventListener('scroll', go, { once: true, passive: true });   // never hold the headline back from a reader who is already scrolling
  }

  // Scroll-linked opacities (transform/opacity only; no layout writes).
  const track = el.querySelector<HTMLElement>('.hero__track')!;
  const sticky = el.querySelector<HTMLElement>('.hero__sticky')!;
  const scrim = el.querySelector<HTMLElement>('.hero__scrim')!;
  const attr = el.querySelector<HTMLElement>('.hero__attribution');
  const stacked = matchMedia(BP.heroStacked);
  let trackTop = 0, mediaH = 0, pinTravel = 0, ticking = false;
  const measure = () => {
    trackTop = track.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 0);
    mediaH = sticky.offsetHeight; pinTravel = track.offsetHeight - mediaH; update();
  };
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const update = () => {
    ticking = false;
    const y = scrollY - trackTop;
    const p = clamp((y - SCRIM_FADE_START * mediaH) / ((SCRIM_FADE_END - SCRIM_FADE_START) * mediaH));
    scrim.style.opacity = (SCRIM_MAX * (1 - (1 - Math.cos((p * Math.PI) / 2)))).toFixed(4); // ease-in (sine), as sampled
    if (attr) attr.style.opacity = (1 - clamp((y - (pinTravel - 15)) / 60)).toFixed(3);    // fades as the pin releases
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', measure); stacked.addEventListener('change', measure);
  new ResizeObserver(measure).observe(track);
  measure();

  // D-043: the headline hands off at the same line as the logo (the film's top edge: bar height + tile gap), instead of
  // scrolling on over the paper strip under the bar. Same IntersectionObserver rule as the nav's docking (nav.ts).
  const headline = el.querySelector<HTMLElement>('.hero__headline')!;
  let titleIO: IntersectionObserver | undefined;
  const watchTitle = () => {
    titleIO?.disconnect();
    const edge = Math.round((parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 0) + (parseFloat(getComputedStyle(media).marginTop) || 0));
    titleIO = new IntersectionObserver(([e]) => {
      const out = e.boundingClientRect.top < (e.rootBounds?.top ?? edge) + .5;
      el.classList.toggle('hero--title-out', out); if (out) el.classList.add('hero--title-moved');
    }, { rootMargin: `-${edge}px 0px 0px 0px`, threshold: [0, 1] });
    titleIO.observe(headline);
  };
  addEventListener('resize', watchTitle); stacked.addEventListener('change', watchTitle);
  watchTitle();
}
