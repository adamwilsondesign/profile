/**
 * Section-header entrance (apple.com/ipad-pro, D-034). One-way while on screen, re-armed off screen:
 * - reveals when the element's top crosses 85 % of the viewport height (Apple's headers start at ≈ 0.75–0.84 vh);
 * - hides again only once it is entirely below the viewport (invisible to the reader), so scrolling back down replays it;
 * - elements already above the viewport (restored scroll, deep link) are shown at once, without animating.
 * Timing/easing live in CSS (`.reveal-up`, tokens). `stagger` (ms) offsets successive elements in one group.
 */
export function reveal(els: (HTMLElement | null | undefined)[], opts: { stagger?: number } = {}) {
  const list = els.filter((e): e is HTMLElement => !!e);
  if (!list.length) return () => {};
  list.forEach((e, i) => { e.classList.add('reveal-up'); if (opts.stagger) e.style.setProperty('--reveal-delay', `${(i * opts.stagger) / 1000}s`); });
  const lead = list[0];
  const show = (animate: boolean) => list.forEach(e => {
    if (!animate) { e.classList.add('no-transition'); requestAnimationFrame(() => requestAnimationFrame(() => e.classList.remove('no-transition'))); }
    e.classList.add('is-revealed');
  });
  const hide = () => list.forEach(e => e.classList.remove('is-revealed'));
  // The group is triggered by its first element (a header and its companions move as one unit).
  const enter = new IntersectionObserver(([e]) => { if (e.isIntersecting) show(true); }, { rootMargin: '0px 0px -15% 0px' });
  const leave = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting && e.boundingClientRect.top >= (e.rootBounds?.height ?? innerHeight)) hide();
    else if (!e.isIntersecting && e.boundingClientRect.bottom <= 0) show(false);
  });
  enter.observe(lead); leave.observe(lead);
  return () => { enter.disconnect(); leave.disconnect(); };
}
