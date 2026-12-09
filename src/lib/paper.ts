// D-039 · Pulp-paper bleed-through. The page itself is the paper (body background, styles/paper.css). Behind the
// light content runs the faint, mirrored "reverse side" of other pages of the same book: justified serif text and
// photographs, set on the site's content column and margins. Decorative only: aria-hidden, no pointer events, the
// text is generated content (::before), so it is not selectable and not found by find-in-page.
// The dark band (History + Projects) is charcoal paper with no bleed-through.
import { projects } from '../content/projects';
import * as site from '../content/site';

// Light sheets: [first element, last element]. Each sheet is one continuous "page" behind those sections.
const SHEETS: [string, string][] = [['.hero__copy', '.information__stage'], ['#side-quests', '#leadership']];
const PHOTOS = [1, 2, 3, 4, 5, 6].map(i => `/media/paper/ghost-${i}.jpg`);
// D-040: no bleed-through behind the animated renders. The ghost fades out (FEATHER px) across each one's full band.
const CLEAR = ['.information__stage', '.book__media'];
const FEATHER = 56;

/** Every sentence-length string in the site's content: the ghost pages are other pages of the same book. */
function pool(): string[] {
  const out: string[] = []; const seen = new WeakSet<object>();
  const walk = (v: unknown) => {
    if (typeof v === 'string') {
      const t = v.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
      if (t.length >= 60 && !/^(data:|\/|https?:|\(|<)/.test(t)) out.push(t);
    } else if (v && typeof v === 'object' && !seen.has(v)) { seen.add(v); Object.values(v).forEach(walk); }
  };
  walk(projects); walk(site);
  return [...new Set(out)];
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export function mountPaper(app: HTMLElement) {
  const text = pool(); if (!text.length) return;
  let k = 0, ph = 0;
  // A column: paragraphs built from the pool, with a photograph after every few paragraphs (offset per column).
  const column = (seed: number) => {
    let html = ''; const every = 5 + (seed % 3);
    for (let p = 0; p < 90; p++) {
      let para = ''; while (para.length < 420) para += (para ? ' ' : '') + text[k++ % text.length];
      html += `<p data-t="${esc(para)}"></p>`;
      if ((p + seed * 2) % every === every - 1) html += `<figure class="ghost__fig"><img src="${PHOTOS[ph++ % PHOTOS.length]}" alt="" loading="lazy" decoding="async"></figure>`;
    }
    return `<div class="ghost__col">${html}</div>`;
  };
  // Outside <main> (the document structure stays section-only), positioned in document coordinates.
  const host = document.createElement('div'); host.className = 'paper-ghosts'; host.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(host, document.body.firstChild);
  const layers = SHEETS.map(([a, b], i) => {
    const el = document.createElement('div'); el.className = 'ghost';
    el.innerHTML = `<div class="ghost__sheet">${column(i * 2)}${column(i * 2 + 1)}</div>`;
    host.append(el); return { el, a, b };
  });
  // Position each sheet over its sections (document coordinates); re-measured on any layout change.
  let queued = 0;
  const place = () => {
    queued = 0; const top0 = -scrollY;
    for (const { el, a, b } of layers) {
      const ea = document.querySelector<HTMLElement>(a), eb = document.querySelector<HTMLElement>(b);
      if (!ea || !eb) { el.hidden = true; continue; }
      const t = ea.getBoundingClientRect().top - top0, bt = eb.getBoundingClientRect().bottom - top0;
      el.style.top = `${Math.round(t)}px`; el.style.height = `${Math.max(0, Math.round(bt - t))}px`;
      // Vertical mask: opaque, with a feathered gap over each animated render inside this sheet.
      const stops: string[] = [];
      for (const c of CLEAR) for (const m of document.querySelectorAll<HTMLElement>(c)) {
        const r = m.getBoundingClientRect(), y0 = r.top - top0 - t, y1 = r.bottom - top0 - t;
        if (y1 < 0 || y0 > bt - t) continue;
        stops.push(`#000 ${Math.round(y0 - FEATHER)}px`, `transparent ${Math.round(y0 + FEATHER * .4)}px`,
          `transparent ${Math.round(y1 - FEATHER * .4)}px`, `#000 ${Math.round(y1 + FEATHER)}px`);
      }
      const mask = stops.length ? `linear-gradient(#000 0, ${stops.join(', ')})` : '';
      el.style.maskImage = mask; el.style.setProperty('-webkit-mask-image', mask);
    }
  };
  const schedule = () => { if (!queued) queued = requestAnimationFrame(place); };
  new ResizeObserver(schedule).observe(app);
  addEventListener('resize', schedule); document.fonts?.ready.then(schedule); place();
}
