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


