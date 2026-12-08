// Mechanism-independent motion probe: scrolls a page in 50 px steps and, at each step, samples the *computed*
// opacity / transform / clip-path / filter of every heading, paragraph, media element and figure on screen.
// Any element whose rendered state changes while it is on screen is moving — whatever technique drives it
// (CSS transition, keyframes, scroll timeline, JS, canvas excluded). Output: per-element motion profiles.
// Usage: NODE_PATH=$(npm root -g) node visible-motion.js <name> <url> [viewport] → docs/references/<name>/data/visible-motion-<vp>.json
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const L = require('./lib');
const [name, url, vpn = '1440x900'] = process.argv.slice(2);
const vp = L.VIEWPORTS.find(v => v.name === vpn);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext(L.contextOptions(vp)); const page = await ctx.newPage();
  await L.load(page, url); await page.waitForTimeout(2000);
  await page.evaluate(() => { let n = 0; for (const e of document.querySelectorAll('h1,h2,h3,h4,p,picture,img,video,figure,canvas,li,a.button,a[class*="cta"],button,[class*="headline"],[class*="eyebrow"],[class*="copy"],[class*="tile"],[class*="card"]')) e.dataset.vm = n++; });
  const docH = await page.evaluate(() => document.documentElement.scrollHeight);
  const steps = [];
  for (let y = 0; y < docH; y += 50) {
    await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(70);
    steps.push(await page.evaluate(() => { const out = []; const vh = innerHeight;
      for (const e of document.querySelectorAll('[data-vm]')) { const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh || !r.width) continue;
        const cs = getComputedStyle(e); const m = cs.transform === 'none' ? null : new DOMMatrix(cs.transform);
        out.push([+e.dataset.vm, +(r.top / vh).toFixed(3), +(+cs.opacity).toFixed(3), m ? +m.m41.toFixed(1) : 0, m ? +m.m42.toFixed(1) : 0, m ? +Math.hypot(m.a, m.b).toFixed(3) : 1, cs.clipPath === 'none' ? '' : cs.clipPath.slice(0, 60), cs.filter === 'none' ? '' : cs.filter.slice(0, 40)]); }
      return { y: Math.round(scrollY), els: out }; }));
    if (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2)) break;
  }
  const meta = await page.evaluate(() => [...document.querySelectorAll('[data-vm]')].map(e => { let s = e; while (s && !['SECTION', 'FOOTER', 'HEADER', 'NAV'].includes(s.tagName)) s = s.parentElement;
    const c = typeof e.className === 'string' ? e.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return { tag: e.tagName.toLowerCase() + (c ? '.' + c : ''), sec: s ? (s.className && typeof s.className === 'string' ? s.className.split(/\s+/).slice(0, 2).join('.') : s.tagName) || s.id : 'body', text: (e.innerText || e.getAttribute('alt') || '').trim().slice(0, 40) }; }));
  // Profiles: elements whose opacity / translate / scale / clip / filter varied while on screen.
  const prof = new Map();
  for (const s of steps) for (const [i, top, op, tx, ty, sc, clip, filt] of s.els) { const p = prof.get(i) || { i, ...meta[i], samples: [] }; p.samples.push([s.y, top, op, tx, ty, sc, clip, filt]); prof.set(i, p); }
  const moving = [];
  for (const p of prof.values()) { const v = k => p.samples.map(x => x[k]);
    const range = k => { const a = v(k); return Math.max(...a) - Math.min(...a); };
    const r = { op: +range(2).toFixed(3), tx: +range(3).toFixed(1), ty: +range(4).toFixed(1), sc: +range(5).toFixed(3), clip: new Set(v(6)).size > 1, filter: new Set(v(7)).size > 1 };
    if (r.op > 0.05 || r.tx > 4 || r.ty > 4 || r.sc > 0.02 || r.clip || r.filter) {
      // classify: scroll-linked if the property changes across ≥ 4 distinct scroll steps; triggered if it jumps within ≤ 2
      const ch = p.samples.filter((x, k) => k && (Math.abs(x[2] - p.samples[k - 1][2]) > 0.01 || Math.abs(x[4] - p.samples[k - 1][4]) > 0.5 || Math.abs(x[3] - p.samples[k - 1][3]) > 0.5 || Math.abs(x[5] - p.samples[k - 1][5]) > 0.005 || x[6] !== p.samples[k - 1][6]));
      moving.push({ ...p, range: r, changingSteps: ch.length, firstChangeTop: ch.length ? ch[0][1] : null, lastChangeTop: ch.length ? ch[ch.length - 1][1] : null, samples: p.samples.filter((_, k) => k % 2 === 0).slice(0, 60) }); } }
  const out = path.join(L.outDirs(name).data, `visible-motion-${vpn}.json`);
  fs.writeFileSync(out, JSON.stringify({ url, viewport: vpn, docH, sampled: prof.size, moving }, null, 1));
  console.log('saved', out, { docH, sampledElements: prof.size, moving: moving.length });
  await b.close();
})();
