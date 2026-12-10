import { folios } from '../content/site';

/**
 * D-042 · Folio lines. An editorial running line at the top of each section, as on the moodboard's printed pieces
 * ("COLLECTION 01 … 2023", "MILAN DESIGN WEEK 24"): a hairline, then typewriter metadata (number, section, note).
 * Absolutely placed in each section's top padding, so no section geometry moves. Decorative: aria-hidden, because
 * the section headings already name the sections.
 */
export function mountFolios() {
  Object.entries(folios).forEach(([id, [label, note]], i) => {
    const s = document.getElementById(id); if (!s) return;
    const f = document.createElement('div');
    f.className = 'folio'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = `<span class="folio__no">No.&nbsp;${String(i + 1).padStart(2, '0')}</span><span class="folio__label">${label}</span><span class="folio__note">${note}</span>`;
    s.prepend(f);
  });
}

/** D-042 · Full stops in display headlines carry the brand orange (wrapped in place; text content is unchanged). */
export function markStops() {
  const sel = '.hero__headline, .information__headline, .history__title, .projects__title, .ptile__headline, .sq__title, .book__headline, .lead__header, .contact__header';
  document.querySelectorAll<HTMLElement>(sel).forEach(h => {
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); const nodes: Text[] = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
    nodes.forEach(t => {
      if (!t.data.includes('.')) return;
      const frag = document.createDocumentFragment();
      t.data.split(/(\.)/).forEach(part => {
        if (part === '.') { const s = document.createElement('span'); s.className = 'ed-stop'; s.textContent = '.'; frag.append(s); }
        else if (part) frag.append(part);
      });
      t.replaceWith(frag);
    });
  });
}

/**
 * D-043 · Imperfection layer ("too shiny, too safe, too refined": the user, 2026-12-10). Shared SVG filters for the
 * display type, so the headlines print like ink on pulp: edges pushed about by the fibres, the odd pinhole where the
 * ink did not take. Two hand marks in brand orange: the marker underline under the Information claim, and the second
 * sentence of the Information headline set hot, as the moodboard's "Skills can be taught." page does.
 */
export function mountInk() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  svg.innerHTML = `<defs>
    <filter id="ed-ink" x="-3%" y="-12%" width="106%" height="124%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="7" result="fibre"/>
      <feDisplacementMap in="SourceGraphic" in2="fibre" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="spread"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="3" result="grain"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 6.2" result="holes"/>
      <feComposite in="spread" in2="holes" operator="in"/>
    </filter>
    <filter id="ed-ink-sm" x="-3%" y="-12%" width="106%" height="124%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="7" result="fibre"/>
      <feDisplacementMap in="SourceGraphic" in2="fibre" scale="1.3" xChannelSelector="R" yChannelSelector="G" result="spread"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="3" result="grain"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 8.3" result="holes"/>
      <feComposite in="spread" in2="holes" operator="in"/>
    </filter></defs>`;
  document.body.prepend(svg);

  // Marker underline under the Information claim (its first strong run: "I like things that are made well.").
  document.querySelector('.information__copy strong')?.classList.add('ed-mark');
  // "Made with care. Built to last.": the second sentence in brand orange.
  const h = document.querySelector<HTMLElement>('.information__headline');
  if (h && !h.querySelector('.ed-hot')) {
    const m = /^(.*?\.\s+)(.+)$/s.exec(h.textContent || '');
    if (m) { h.textContent = m[1]; const s = document.createElement('span'); s.className = 'ed-hot'; s.textContent = m[2]; h.append(s); }
  }
}
