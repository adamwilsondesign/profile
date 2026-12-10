import './information.css';
import { information as content, type Award } from '../../content/site';
import { createInlineVideo, ICON } from '../../lib/inline-video';

/** 03 Information — reference: Apple HomeView "Delights up the house." (docs/sections/03-information.md). */
const rich = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

/**
 * D-042 · Award stamp: a laurel wreath with the award name set in the middle, drawn as an imperfect debossed stamp.
 * Geometry is generated (seeded, so each stamp is slightly different but stable between visits); the filter warps the
 * edges, knocks speckles out of the ink and lights the relief from the top left. Decorative: the caption carries the text.
 */
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
function stamp(a: Award, i: number) {
  const r = rng(97 + i * 131), cx = 80, cy = 64, R = 50, D = Math.PI / 180;
  const f = (n: number) => n.toFixed(1);
  const parts: string[] = [];
  // Two branches climb from the knot at the bottom (90°) round to the crown, leaving a gap at the top.
  for (const side of [1, -1]) {                       // 1 = left branch (θ increasing), -1 = right branch
    const from = 90 + side * 16, to = 90 + side * 148, N = 10;
    const pt = (t: number) => { const th = (from + (to - from) * t) * D; return { th, x: cx + Math.cos(th) * R, y: cy + Math.sin(th) * R }; };
    const p0 = pt(0), p1 = pt(1);
    parts.push(`<path d="M${f(p0.x)} ${f(p0.y)} A${R} ${R} 0 0 ${side > 0 ? 1 : 0} ${f(p1.x)} ${f(p1.y)}" fill="none" stroke="currentColor" stroke-width="1.5"/>`);
    for (let k = 0; k < N; k++) {
      const t = (k + .5) / N, { th, x, y } = pt(t);
      const dx = -Math.sin(th) * side, dy = Math.cos(th) * side;          // growth direction along the stem
      const nx = Math.cos(th), ny = Math.sin(th);                         // outward normal
      const L = (13 - t * 5) * (1 + (r() - .5) * .12), W = L * .42;
      for (const out of [1, -1]) {
        const sp = (out > 0 ? 42 : 36) * D, ux = dx * Math.cos(sp) + nx * out * Math.sin(sp), uy = dy * Math.cos(sp) + ny * out * Math.sin(sp);
        const rot = Math.atan2(uy, ux) / D + (r() - .5) * 6;
        parts.push(`<path d="M0 0Q${f(L * .5)} ${f(-W)} ${f(L)} 0Q${f(L * .5)} ${f(W)} 0 0Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"/>`);
      }
    }
    const tip = pt(1.04);                                                  // a closing bud at each crown end
    parts.push(`<ellipse cx="${f(tip.x)}" cy="${f(tip.y)}" rx="3.2" ry="2" transform="rotate(${f(tip.th / D + 90)} ${f(tip.x)} ${f(tip.y)})"/>`);
  }
  // Knot and ribbon tails under the wreath.
  parts.push(`<path d="M${cx - 8} ${cy + R - 2}L${cx + 8} ${cy + R + 6}M${cx + 8} ${cy + R - 2}L${cx - 8} ${cy + R + 6}" fill="none" stroke="currentColor" stroke-width="2"/>`);
  const leaves = parts;
  // D-044: the label is set in the reading serif, large and clean, and is the only label: name, then category in
  // italic. It is pressed in by its own clean deboss (no warp or pinholes), so it reads at every size.
  const nn = a.mark.length, nl = a.noteLines.length, H = nn * 17 + 5 + nl * 12, top = cy - H / 2 - 1;
  const label = a.mark.map((m, k) => `<text x="${cx}" y="${f(top + 13.5 + k * 17)}" class="award__mark">${m}</text>`).join('')
    + a.noteLines.map((m, j) => `<text x="${cx}" y="${f(top + nn * 17 + 5 + 9.5 + j * 12)}" class="award__sub">${m}</text>`).join('');
  const tilt = ((r() - .5) * 5).toFixed(1);
  return `<svg class="award__stamp" viewBox="0 0 160 132" aria-hidden="true" style="--tilt:${tilt}deg">
    <defs><filter id="stamp-${i}" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="${3 + i * 5}" result="warp"/>
      <feDisplacementMap in="SourceGraphic" in2="warp" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="shape"/>
      <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="${11 + i * 7}" result="grain"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.65" result="holes"/>
      <feComposite in="shape" in2="holes" operator="in" result="ink"/>
      <!-- D-043 debossed: the die presses the mark into the sheet. The upper-left inner walls fall into shadow, the
           lower-right walls catch the light, and the ink sits unevenly in the hollow (holes, darker where it pooled). -->
      <feOffset in="shape" dx="1.3" dy="1.5" result="downR"/>
      <feComposite in="shape" in2="downR" operator="out" result="wallTL"/>
      <feGaussianBlur in="wallTL" stdDeviation=".45" result="wallTLs"/>
      <feFlood flood-color="#1d1a16" flood-opacity=".42"/><feComposite in2="wallTLs" operator="in" result="shade"/>
      <feOffset in="shape" dx="-1" dy="-1.1" result="upL"/>
      <feComposite in="shape" in2="upL" operator="out" result="wallBR"/>
      <feGaussianBlur in="wallBR" stdDeviation=".4" result="wallBRs"/>
      <feFlood flood-color="#fffdf7" flood-opacity=".65"/><feComposite in2="wallBRs" operator="in" result="lip"/>
      <feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="1" seed="${29 + i * 3}" result="pool"/>
      <feColorMatrix in="pool" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.6 -.35" result="poolA"/>
      <feComposite in="ink" in2="poolA" operator="in" result="pooled"/>
      <feMerge><feMergeNode in="ink"/><feMergeNode in="pooled"/><feMergeNode in="shade"/><feMergeNode in="lip"/></feMerge>
    </filter>
    <filter id="stamp-t-${i}" x="-5%" y="-10%" width="110%" height="120%" color-interpolation-filters="sRGB">
      <feOffset in="SourceAlpha" dx=".6" dy=".7" result="d"/><feComposite in="SourceAlpha" in2="d" operator="out" result="w"/>
      <feFlood flood-color="#1d1a16" flood-opacity=".5"/><feComposite in2="w" operator="in" result="shade"/>
      <feOffset in="SourceAlpha" dx="-.5" dy="-.5" result="u"/><feComposite in="SourceAlpha" in2="u" operator="out" result="w2"/>
      <feFlood flood-color="#fffdf7" flood-opacity=".7"/><feComposite in2="w2" operator="in" result="lip"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="lip"/></feMerge>
    </filter></defs>
    <g filter="url(#stamp-${i})" fill="currentColor">${leaves.join('')}</g>
    <g filter="url(#stamp-t-${i})" class="award__label">${label}</g></svg>`;
}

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
    <div class="information__split">
      <p class="information__copy reveal">${rich(content.paragraph)}</p>
      <ul class="awards reveal" role="list" aria-label="Awards">
        ${content.awards.map((a, i) => `<li class="award">${stamp(a, i)}<span class="visually-hidden">${a.title}, ${a.note}</span></li>`).join('')}
      </ul>
    </div>`;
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
