// Stage 13 — My Book acceptance tests. Usage: NODE_PATH=$(npm root -g) node qa/book.js
const { chromium, open, save, shotPath } = require('./lib');
const fs = require('fs'); const path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = { generated: new Date().toISOString(), geometry: {}, distance: {}, traces: {}, payload: {}, perf: {}, checks: [] };
const check = (name, pass, value) => { out.checks.push({ name, pass: !!pass, value }); if (!pass) console.log('FAIL', name, JSON.stringify(value)); };
const near = (a, b, tol = 2) => Math.abs(a - b) <= tol;

// docs/references/book/MEASUREMENTS.md, section top at viewport top (layout block; the copy text differs, see REPORT)
const REF = {
  '1920x1080': { eyebrow: 128.4, media: [435, 1050, 655], copy: [540, 840], size: [21, 80, 21] },
  '1440x900': { eyebrow: 128.4, media: [195, 1050, 655], copy: [300, 840], size: [21, 80, 21] },
  '1024x768': { eyebrow: 95.8, media: [64, 896, 617.1], copy: [138.7, 746.7], size: [21, 64, 21] },
  '768x1024': { eyebrow: 96, media: [48, 672, 464.6], copy: [104, 560], size: [21, 64, 21] },
  '390x844': { eyebrow: 80.4, media: [24.4, 341.2, 251.5], copy: [24.4, 341.2], size: [19, 40, 19] },
  '375x667': { eyebrow: 80, media: [23.4, 328.1, 242.1], copy: [23.4, 328.1], size: [19, 40, 19] },
};
const toSection = page => page.evaluate(() => scrollTo(0, document.querySelector('#my-book').offsetTop));
const waitLoaded = async (page, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(() => window.__book.loaded) >= 112) return true; await sleep(100); } return false; };
// scrollY at which the mapping yields p (frame top at 0.72vh − p·D, D = 0.32vh + h/2) — keep in sync with site.ts book.progress
const yFor = (page, p) => page.evaluate(p => { const m = document.querySelector('.book__media'); const r = m.getBoundingClientRect(); const vh = innerHeight;
  const top = r.top + scrollY; const D = 0.32 * vh + r.height / 2; return Math.round(top - (0.72 * vh - p * D)); }, p);
// Expected frame for progress p: the pacing map from src/sections/book/book.ts (D-033; holds on every open spread).
const PACE = [[0, 0], [0.05, 6], [0.15, 22], [0.21, 22], [0.31, 38], [0.37, 38], [0.47, 54], [0.53, 54], [0.63, 70], [0.69, 71], [0.94, 109], [1, 111]];
const want = p => { for (let k = 1; k < PACE.length; k++) { const [p1, f1] = PACE[k]; if (p <= p1) { const [p0, f0] = PACE[k - 1]; return Math.round(f0 + (f1 - f0) * (p - p0) / (p1 - p0)); } } return 111; };
const st = page => page.evaluate(() => ({ y: Math.round(scrollY), p: window.__book.p, f: window.__book.frame }));

async function geometry(b, vpn) {
  const { ctx, page } = await open(b, vpn); await toSection(page); await sleep(1200);   // at-rest geometry: past the D-034 header reveal (≈0.5 s + trigger)
  const g = await page.evaluate(() => {
    const q = s => document.querySelector(s), R = e => { const r = e.getBoundingClientRect(); return [+r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)]; };
    const fs = e => parseFloat(getComputedStyle(e).fontSize);
    const h = q('.book__headline'); const range = document.createRange(); range.selectNodeContents(h); const hr = range.getBoundingClientRect();
    return { eyebrow: R(q('.book__eyebrow')), headline: R(h), headlineText: [+hr.x.toFixed(1), +hr.width.toFixed(1)], headlineLines: Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)),
      media: R(q('.book__media')), copy: R(q('.book__copy')), cta: R(q('.book__cta')), copyAlign: getComputedStyle(q('.book__copy')).textAlign,
      sizes: [fs(q('.book__eyebrow')), fs(h), fs(q('.book__copy'))], section: q('#my-book').getBoundingClientRect().height,
      overflow: document.documentElement.scrollWidth - innerWidth };
  });
  out.geometry[vpn] = g; const r = REF[vpn];
  check(`${vpn} eyebrow top`, near(g.eyebrow[1], r.eyebrow), [g.eyebrow[1], r.eyebrow]);
  check(`${vpn} type sizes (eyebrow/headline/copy)`, g.sizes.join() === [15, ({ 80: 88, 40: 44 })[r.size[1]] ?? r.size[1], ...r.size.slice(2)].join(), g.sizes);   // D-042: typewriter eyebrow at 15 px; D-044: headline set larger and solid (88/80, 64/58, 44/40)
  // D-037: on phones the render bleeds to min(118vw, 520px), centred on the viewport (the reference frame is narrower).
  const innerW = +vpn.split("x")[0];
  if (innerW <= 734) { const w = Math.min(innerW * 1.18, 520); check(`${vpn} media frame bleeds (D-037) x/w`, near(g.media[2], w) && near(g.media[0] + g.media[2] / 2, innerW / 2), [g.media, w]); }
  else check(`${vpn} media frame x/w/h`, near(g.media[0], r.media[0]) && near(g.media[2], r.media[1]) && near(g.media[3], r.media[2]), [g.media, r.media]);
  check(`${vpn} media directly below the headline`, near(g.media[1], g.headline[1] + g.headline[3], 1), [g.media[1], g.headline[1] + g.headline[3]]);
  check(`${vpn} copy x/w, directly below the media`, near(g.copy[0], r.copy[0]) && near(g.copy[2], r.copy[1]) && near(g.copy[1], g.media[1] + g.media[3], 1), [g.copy, r.copy]);
  check(`${vpn} no page horizontal overflow`, g.overflow <= 0, g.overflow);
  await ctx.close();
}

async function trace(b, vpn) {
  const { ctx, page } = await open(b, vpn); await toSection(page); await sleep(300);
  const ok = await waitLoaded(page); check(`${vpn} all 112 frames load once in reach`, ok, await page.evaluate(() => window.__book.loaded));
  const y0 = await yFor(page, 0), y1 = await yFor(page, 1);
  out.distance[vpn] = { startY: y0, endY: y1, px: y1 - y0, viewportHeights: +((y1 - y0) / (await page.evaluate(() => innerHeight))).toFixed(3) };
  const fwd = [], back = [];
  for (let y = y0 - 100; y <= y1 + 100; y += 10) { await page.evaluate(y => scrollTo(0, y), y); await sleep(34); fwd.push(await st(page)); }
  for (let y = y1 + 100; y >= y0 - 100; y -= 10) { await page.evaluate(y => scrollTo(0, y), y); await sleep(34); back.push(await st(page)); }
  out.traces[vpn] = { forward: fwd.map(s => [s.y, s.f]), backward: back.map(s => [s.y, s.f]) };
  const mono = fwd.every((s, i) => !i || s.f >= fwd[i - 1].f), monoB = back.every((s, i) => !i || s.f <= back[i - 1].f);
  check(`${vpn} frames advance monotonically scrolling down`, mono, null);
  check(`${vpn} frames reverse monotonically scrolling up`, monoB, null);
  const map = new Map(fwd.map(s => [s.y, s.f])); const mism = back.filter(s => map.has(s.y) && map.get(s.y) !== s.f);
  check(`${vpn} same scrollY → same frame in both directions`, mism.length === 0, mism.slice(0, 5));
  check(`${vpn} frame 0 before start, frame 111 after end`, fwd[0].f === 0 && fwd[fwd.length - 1].f === 111, [fwd[0], fwd[fwd.length - 1]]);
  check(`${vpn} exact frame = round(pace(p)) once loaded`, fwd.every(s => s.f === want(s.p)), fwd.filter(s => s.f !== want(s.p)).slice(0, 3));
  // viewport screenshots at p = 0, .25, .5, .75, 1
  for (const p of [0, .25, .5, .75, 1]) {
    await page.evaluate(y => scrollTo(0, y), await yFor(page, p)); await sleep(150);
    await page.screenshot({ path: shotPath(`book/${vpn}-p${String(p * 100).padStart(3, '0')}.jpg`), quality: 82 });
  }
  await ctx.close();
}

async function fling(b, vpn) {
  // fresh page: jump far into the sequence before frames have loaded — never blank, best available frame drawn
  const { ctx, page } = await open(b, vpn);
  const ys = [await yFor(page, .6), await yFor(page, .1), await yFor(page, .95), await yFor(page, .4)];
  const res = [];
  for (const y of ys) {
    await page.evaluate(y => scrollTo(0, y), y); await sleep(16);
    res.push(await page.evaluate(() => { const c = document.querySelector('.seq__canvas'), pst = document.querySelector('.seq__poster');
      let ink = false; if (c.classList.contains('is-ready') && c.width) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 4 * 97) if (d[i] < 200) { ink = true; break; } }
      return { canvas: c.classList.contains('is-ready'), ink, poster: pst.complete && pst.naturalWidth > 0, lqip: /^url\("data:image/.test(document.querySelector('.seq').style.backgroundImage), frame: window.__book.frame, loaded: window.__book.loaded }; }));
  }
  await sleep(250);
  res.push(await page.evaluate(() => ({ frame: window.__book.frame, loaded: window.__book.loaded, p: window.__book.p })));
  out.perf[`${vpn}-fling`] = res;
  check(`${vpn} fling before load: frame drawn, poster or inline placeholder visible at every jump`, res.slice(0, 4).every(r => (r.canvas && r.ink) || r.poster || r.lqip), res);
  await ctx.close();
}

async function wheel(b) {
  // long tasks while wheel-scrubbing through the sequence (all frames decoded)
  const { ctx, page } = await open(b, '1440x900'); await toSection(page); await waitLoaded(page);
  await page.evaluate(y => scrollTo(0, y), (await yFor(page, 0)) - 200); await sleep(200);
  await page.evaluate(() => { window.__lt = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: false }); });
  await page.mouse.move(700, 450);
  for (let i = 0; i < 24; i++) { await page.mouse.wheel(0, 50); await sleep(30); }
  for (let i = 0; i < 24; i++) { await page.mouse.wheel(0, -50); await sleep(30); }
  await sleep(300);
  const lt = await page.evaluate(() => window.__lt); out.perf.longTasks = lt;
  check('no main-thread long task > 50 ms while scrubbing (wheel down + up)', lt.every(d => d <= 50), lt);
  await ctx.close();
}

async function resize(b) {
  const { ctx, page } = await open(b, '1440x900'); await toSection(page); await waitLoaded(page);
  await page.evaluate(y => scrollTo(0, y), await yFor(page, .5)); await sleep(200);
  const res = [];
  for (const [w, h] of [[1024, 768], [1280, 800], [700, 900], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h }); await sleep(300); await page.evaluate(y => scrollTo(0, y), await yFor(page, .5)); await sleep(400);
    res.push(await page.evaluate(() => { const c = document.querySelector('.seq__canvas'), r = c.getBoundingClientRect(); return { w: innerWidth, canvas: [c.width, c.height], css: [Math.round(r.width), Math.round(r.height)], frame: window.__book.frame, p: +window.__book.p.toFixed(3) }; }).then(r => ({ ...r, want: want(r.p) })));
  }
  out.perf.resize = res;
  check('resize: canvas re-sized to its frame, a frame drawn at every size', res.every(r => r.canvas[0] >= r.css[0] && r.frame >= 0), res);
  check('resize: frame follows the mapping after resize (exact or nearest while the new set loads)', res.every(r => Math.abs(r.frame - r.want) <= 8), res);
  await ctx.close();
}

async function reduced(b) {
  for (const vpn of ['1440x900', '390x844']) {
    const { ctx, page } = await open(b, vpn, { reducedMotion: 'reduce' }); await toSection(page); await sleep(300);
    await page.evaluate(y => scrollTo(0, y), await yFor(page, .5)); await sleep(600);
    const r = await page.evaluate(() => ({ mode: window.__book.mode, canvas: !!document.querySelector('.seq__canvas'), img: (document.querySelector('.book__still img') || {}).currentSrc || '', ok: !!document.querySelector('.book__still img')?.complete }));
    check(`${vpn} reduced motion: static cover still, no scrubbing canvas`, r.mode === 'static' && !r.canvas && /f111\.webp$/.test(r.img), r);
    await page.screenshot({ path: shotPath(`book/${vpn}-reduced-motion.jpg`), quality: 82 });
    await ctx.close();
  }
}

async function cta(b) {
  const { ctx, page } = await open(b, '1440x900'); await toSection(page); await sleep(300);
  const r = await page.evaluate(() => { const s = document.querySelector('#my-book'); const c = s.querySelector('.book__cta');
    return { tag: c.tagName, label: c.textContent.trim(), disabled: c.getAttribute('aria-disabled'), note: s.querySelector('#book-cta-note')?.textContent, links: [...s.querySelectorAll('a[href]')].map(a => a.getAttribute('href')), mail: /mailto:|@/.test(s.innerHTML) }; });
  check('CTA "Request the book proposal" present; destination pending → inactive button, no note (D-035)', r.label === 'Request the book proposal' && r.tag === 'BUTTON' && r.disabled === 'true' && !r.note, r);
  check('no invented destination: no links, no email address in the section', r.links.length === 0 && !r.mail, r);
  const before = await page.evaluate(() => [location.href, scrollY]); await page.evaluate(() => document.querySelector('.book__cta').click()); await sleep(200);
  const after = await page.evaluate(() => [location.href, scrollY]); check('inactive CTA does nothing when activated', before.join() === after.join(), [before, after]);
  await page.evaluate(() => document.querySelector('.book__actions').scrollIntoView({ block: 'end' })); await page.evaluate(() => scrollBy(0, 80)); await sleep(300);
  await page.screenshot({ path: shotPath('book/1440x900-copy-cta.jpg'), quality: 82 });
  await ctx.close();
}

async function lazy(b) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage(); const reqs = [];
  page.on('request', r => { if (r.url().includes('/media/book/')) reqs.push(r.url()); });
  await page.goto(process.env.QA_BASE || 'http://127.0.0.1:4173/', { waitUntil: 'networkidle' }); await sleep(500);
  check('no book frames requested at page load (top of page)', reqs.length === 0, reqs.length);
  await ctx.close();
}

function payload() {
  const root = path.join(__dirname, '../../public/media/book');
  for (const k of ['large', 'small']) { const fsz = fs.readdirSync(path.join(root, k)).map(f => fs.statSync(path.join(root, k, f)).size);
    out.payload[k] = { frames: fsz.length, totalKiB: Math.round(fsz.reduce((a, b) => a + b, 0) / 1024), maxKiB: Math.round(Math.max(...fsz) / 1024), meanKiB: Math.round(fsz.reduce((a, b) => a + b, 0) / fsz.length / 1024) }; }
  check('frame sets complete (112 large, 112 small)', out.payload.large.frames === 112 && out.payload.small.frames === 112, out.payload);
}

(async () => {
  const b = await chromium.launch();
  payload();
  for (const v of Object.keys(REF)) await geometry(b, v);
  await trace(b, '1440x900'); await trace(b, '390x844');
  await fling(b, '1440x900'); await fling(b, '390x844');
  await wheel(b); await resize(b); await reduced(b); await cta(b); await lazy(b);
  await b.close();
  out.summary = { passed: out.checks.filter(c => c.pass).length, failed: out.checks.filter(c => !c.pass).length };
  save('book/qa.json', out); console.log(out.summary, JSON.stringify(out.distance));
})();
