// D-040 · Nav bar: Intro, History, Projects | LOGO | Writing, Leadership, Contact.
// - Fixed, opaque paper (charcoal over the dark band), so the page scrolls beneath a still bar.
// - The centre logo appears when the hero logo reaches the top of the hero film ("docks"), and the hero logo fades
//   out at the same moment. Scrolling back up reverses it.
// - Side Quests belongs to Projects: the Projects link stays current through it.
// - Phones: the centre logo, and a Menu button that opens the same six links.
// No scroll handlers: IntersectionObserver only (MASTER-SPEC §10). Anchor clicks scroll smoothly unless reduced motion.
import { nav as content, hero } from '../../content/site';
import signature from '../../assets/signature.svg?raw';

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const links = (l: { label: string; href: string }[]) => l.map(i => `<li><a href="${i.href}">${esc(i.label)}</a></li>`).join('');

export function mountNav() {
  const el = document.createElement('header');
  el.className = 'nav'; el.dataset.tone = 'light'; el.dataset.docked = 'false';
  el.innerHTML = `
    <nav class="nav__inner" aria-label="${esc(content.label)}">
      <ul class="nav__links nav__links--left">${links(content.left)}</ul>
      <a class="nav__logo" href="#hero" aria-label="${esc(hero.logo.label)}, back to the top">
        <span class="nav__sig" aria-hidden="true">${signature}</span></a>
      <ul class="nav__links nav__links--right">${links(content.right)}</ul>
      <button class="nav__menu" type="button" aria-expanded="false" aria-controls="nav-panel">Menu</button>
    </nav>
    <div class="nav__panel" id="nav-panel" hidden><ul>${links([...content.left, ...content.right])}</ul></div>`;
  document.body.insertBefore(el, document.getElementById('app'));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const navH = () => el.offsetHeight;
  const menu = el.querySelector<HTMLButtonElement>('.nav__menu')!;
  const panel = el.querySelector<HTMLElement>('.nav__panel')!;
  const setMenu = (open: boolean) => { menu.setAttribute('aria-expanded', String(open)); panel.hidden = !open; el.dataset.menu = String(open); };
  menu.addEventListener('click', () => setMenu(panel.hidden));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { setMenu(false); menu.focus(); } });
  document.addEventListener('click', e => { if (!panel.hidden && !el.contains(e.target as Node)) setMenu(false); });

  // Anchor navigation: land the section's top just under the bar; move focus to the section for keyboard users.
  el.addEventListener('click', e => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]'); if (!a) return;
    const target = document.querySelector<HTMLElement>(a.getAttribute('href')!); if (!target) return;
    e.preventDefault(); setMenu(false);
    const y = a.classList.contains('nav__logo') ? 0 : target.getBoundingClientRect().top + scrollY - navH();
    scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true }); history.replaceState(null, '', a.getAttribute('href'));
  });

  // Docking: the hero logo's top crosses the film's top edge (bar height + tile gap).
  const heroLogo = document.querySelector<HTMLElement>('.hero__logo');
  const heroMedia = document.querySelector<HTMLElement>('.hero__media');
  let dockIO: IntersectionObserver | undefined;
  const watchDock = () => {
    dockIO?.disconnect(); if (!heroLogo || !heroMedia) { el.dataset.docked = 'true'; return; }
    const edge = Math.round(navH() + parseFloat(getComputedStyle(heroMedia).marginTop || '0'));
    dockIO = new IntersectionObserver(([e]) => {
      const docked = e.boundingClientRect.top < (e.rootBounds?.top ?? edge) + .5;
      el.dataset.docked = String(docked);
      const root = document.documentElement;   // set only once it has docked, so the load intro is untouched
      if (docked || root.dataset.heroLogo) root.dataset.heroLogo = docked ? 'docked' : 'hero';
    }, { rootMargin: `-${edge}px 0px 0px 0px`, threshold: [0, 1] });
    dockIO.observe(heroLogo);
  };

  // Tone and current section: whichever section sits under the bar.
  const ids = ['hero', 'logos', 'information', 'history', 'projects', 'side-quests', 'my-book', 'leadership', 'contact'];
  const dark = new Set(['history', 'projects']);
  const navFor: Record<string, string> = { 'side-quests': 'projects' };   // Side Quests sits under Projects in the nav
  const under = new Set<string>();
  const anchors = [...el.querySelectorAll<HTMLAnchorElement>('.nav__links a, .nav__panel a')];
  let toneIO: IntersectionObserver | undefined;
  const watchTone = () => {
    toneIO?.disconnect(); under.clear();
    toneIO = new IntersectionObserver(es => {
      for (const e of es) e.isIntersecting ? under.add(e.target.id) : under.delete(e.target.id);
      const cur = ids.find(id => under.has(id));
      el.dataset.tone = cur && dark.has(cur) ? 'dark' : 'light';
      anchors.forEach(a => cur && a.getAttribute('href') === `#${navFor[cur] ?? cur}` ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
    }, { rootMargin: `0px 0px -${Math.max(0, innerHeight - navH() - 1)}px 0px` });
    ids.forEach(id => { const s = document.getElementById(id); if (s) toneIO!.observe(s); });
  };
  const watch = () => { watchDock(); watchTone(); };
  addEventListener('resize', watch); watch();
}
