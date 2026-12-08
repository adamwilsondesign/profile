// Page-level horizontal overflow check. On emulated phones an element wider than the screen makes the browser zoom
// out (innerWidth > viewport width), which a scrollWidth-vs-innerWidth comparison cannot see. Compare against the
// configured viewport instead and list the offending elements.
const { chromium, open, save, VIEWPORTS } = require('./lib');
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const v of VIEWPORTS) { const { ctx, page } = await open(b, v.name);
    out[v.name] = await page.evaluate(W => {
      const cw = document.documentElement.clientWidth;
      const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); if (!r.width || r.right <= W + 1) return false;
        for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o !== 'visible') return false; } return true; })
        .map(e => `${e.tagName.toLowerCase()}.${(e.className.baseVal ?? e.className).split(' ')[0]} → ${Math.round(e.getBoundingClientRect().right)}`).slice(0, 10);
      return { viewport: W, innerWidth, innerHeight, clientWidth: cw, scrollWidth: document.documentElement.scrollWidth, ok: innerWidth === W && document.documentElement.scrollWidth <= W, unclipped: wide };
    }, v.width); await ctx.close(); }
  save('overflow.json', out); console.log(JSON.stringify(out, null, 1)); await b.close();
})();
