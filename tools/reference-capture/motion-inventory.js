// Motion inventory — records every animation a page actually runs while a user scrolls it, then hovers/presses its
// controls. Same instrument for an Apple reference page and for our own site, so the two are directly comparable.
// Research tooling: screenshots (if any) stay in docs/references/_captures (gitignored); only measurements are saved.
// Usage: NODE_PATH=$(npm root -g) node motion-inventory.js <name> <url> [viewport]  → docs/references/<name>/data/motion-inventory-<vp>.json
//
// Instrumentation (installed before any page script runs):
//  - transitionrun / transitionend / animationstart (capture phase): element, property, duration, delay, easing, and
//    where the element sat in the viewport when it started (trigger point as a fraction of viewport height).
//  - Element.prototype.animate (WAAPI): keyframe properties, duration, delay, easing, iterations.
//  - MutationObserver: class changes (scroll-triggered state switches) and inline-style writes (scroll-linked
//    animation: an element whose inline style is rewritten on many scroll steps is driven by scroll position).
//  - Canvas / video playback starts.
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const L = require('./lib');
const [name, url, vpn = '1440x900'] = process.argv.slice(2);
const vp = L.VIEWPORTS.find(v => v.name === vpn);

const INIT = () => {
  const T0 = performance.now(); const now = () => Math.round(performance.now() - T0);
  const sel = e => { if (!e || !e.tagName) return '?'; const c = typeof e.className === 'string' ? e.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).join('.') : '';
    return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (c ? '.' + c : ''); };
  const section = e => { let p = e; while (p && p !== document.body) { if (p.tagName === 'SECTION' || p.tagName === 'FOOTER' || p.tagName === 'NAV' || p.tagName === 'HEADER' || (p.tagName === 'DIALOG')) return sel(p); p = p.parentElement; } return 'body'; };
  const where = e => { const r = e.getBoundingClientRect(); return { top: +(r.top / innerHeight).toFixed(3), bottom: +(r.bottom / innerHeight).toFixed(3), h: Math.round(r.height), w: Math.round(r.width) }; };
  // split on top-level commas only, so cubic-bezier(…)/linear(…) easings stay whole
  const ix = (list, idx) => { const a = []; let d = 0, cur = ''; for (const ch of list) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { a.push(cur); cur = ''; } else cur += ch; } a.push(cur); return (a[idx] ?? a[a.length - 1] ?? a[0]).trim(); };
  const M = window.__motion = { tr: [], an: [], waapi: [], cls: [], styleWrites: new Map(), media: [], phase: 'load' };
  document.addEventListener('transitionrun', e => { const t = e.target; if (!(t instanceof Element)) return; const cs = getComputedStyle(t);
    const props = cs.transitionProperty.split(',');   // property names never contain commas let i = props.findIndex(p => p.trim() === e.propertyName); if (i < 0) i = props.findIndex(p => p.trim() === 'all'); if (i < 0) i = 0;
    M.tr.push({ t: now(), y: Math.round(scrollY), phase: M.phase, el: sel(t), sec: section(t), prop: e.propertyName, dur: ix(cs.transitionDuration, i), delay: ix(cs.transitionDelay, i), ease: ix(cs.transitionTimingFunction, i), at: where(t), pseudo: e.pseudoElement || '' }); }, true);
  document.addEventListener('animationstart', e => { const t = e.target; if (!(t instanceof Element)) return; const cs = getComputedStyle(t);
    M.an.push({ t: now(), y: Math.round(scrollY), phase: M.phase, el: sel(t), sec: section(t), name: e.animationName, dur: cs.animationDuration, delay: cs.animationDelay, ease: cs.animationTimingFunction, iter: cs.animationIterationCount, timeline: cs.animationTimeline || '', at: where(t) }); }, true);
  const orig = Element.prototype.animate;
  Element.prototype.animate = function (kf, opts) { try { const props = Array.isArray(kf) ? [...new Set(kf.flatMap(k => Object.keys(k).filter(p => !['offset', 'easing', 'composite'].includes(p))))] : Object.keys(kf || {});
      const o = typeof opts === 'number' ? { duration: opts } : (opts || {}); M.waapi.push({ t: now(), y: Math.round(scrollY), phase: M.phase, el: sel(this), sec: section(this), props, dur: o.duration, delay: o.delay || 0, ease: o.easing || 'linear', iter: o.iterations || 1, at: where(this) }); } catch (_) {}
    return orig.apply(this, arguments); };
  new MutationObserver(list => { for (const m of list) { const t = m.target; if (!(t instanceof Element)) continue;
      if (m.attributeName === 'class') { const was = new Set((m.oldValue || '').split(/\s+/).filter(Boolean)), is = new Set([...t.classList]);
        const add = [...is].filter(c => !was.has(c)), rem = [...was].filter(c => !is.has(c)); if (add.length || rem.length) M.cls.push({ t: now(), y: Math.round(scrollY), phase: M.phase, el: sel(t), sec: section(t), add, rem, at: where(t) }); }
      else if (m.attributeName === 'style') { const k = sel(t) + '@' + section(t); const r = M.styleWrites.get(k) || { n: 0, ys: new Set(), samples: [] }; r.n++; r.ys.add(Math.round(scrollY / 50));
        if (r.samples.length < 400) r.samples.push([Math.round(scrollY), t.getAttribute('style').slice(0, 160)]); M.styleWrites.set(k, r); } } })
    .observe(document, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'style'] });
  document.addEventListener('play', e => M.media.push({ t: now(), y: Math.round(scrollY), phase: M.phase, el: sel(e.target), sec: section(e.target), at: where(e.target), loop: e.target.loop }), true);
};

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(L.contextOptions(vp));
  await ctx.addInitScript(INIT);
  const page = await ctx.newPage();
  await L.load(page, url);
  await page.waitForTimeout(2500);
  const docH = await page.evaluate(() => document.documentElement.scrollHeight);
  // Down at a steady reading pace (100 px wheel notch every 90 ms ≈ 1100 px/s), then a pause, then back up.
  await page.evaluate(() => (window.__motion.phase = 'down'));
  await page.mouse.move(vp.width / 2, vp.height / 2);
  for (let i = 0; i < 2000; i++) { if (vp.mobile) await page.evaluate(() => scrollBy(0, 100)); else await page.mouse.wheel(0, 100); await page.waitForTimeout(90);
    if (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2)) break; }
  await page.waitForTimeout(1500);
  await page.evaluate(() => (window.__motion.phase = 'up'));
  for (let i = 0; i < 2000; i++) { if (vp.mobile) await page.evaluate(() => scrollBy(0, -100)); else await page.mouse.wheel(0, -100); await page.waitForTimeout(90);
    if (await page.evaluate(() => scrollY <= 0)) break; }
  await page.waitForTimeout(1000);

  // Static inventory: declared transitions on visible-ish elements (what would animate on state change).
  const declared = await page.evaluate(() => { const out = {}; for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e);
      if (cs.transitionDuration.split(',').every(d => parseFloat(d) === 0)) continue;
      const key = cs.transitionProperty + ' | ' + cs.transitionDuration + ' | ' + cs.transitionTimingFunction + ' | ' + cs.transitionDelay; out[key] = (out[key] || 0) + 1; } return out; });

  // Micro-interactions: hover then press each distinct kind of control (by selector), record transitions it fires.
  await page.evaluate(() => (window.__motion.phase = 'hover'));
  const controls = await page.evaluate(() => { const seen = new Set(), out = [];
    for (const e of document.querySelectorAll('a[href], button, [role="button"], [role="tab"]')) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const c = typeof e.className === 'string' ? e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''; const k = e.tagName + '.' + c; if (seen.has(k)) continue; seen.add(k);
      e.setAttribute('data-mi', out.length); out.push({ i: out.length, k, text: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 40) }); } return out.slice(0, 60); });
  const micro = [];
  for (const c of controls) {
    const loc = page.locator(`[data-mi="${c.i}"]`);
    try { await loc.scrollIntoViewIfNeeded({ timeout: 1500 }); } catch (_) { continue; }
    await page.mouse.move(2, 2); await page.waitForTimeout(250);
    const n0 = await page.evaluate(() => window.__motion.tr.length);
    try { await loc.hover({ timeout: 1500, force: true }); } catch (_) { continue; }
    await page.waitForTimeout(450);
    const n1 = await page.evaluate(() => window.__motion.tr.length);
    await page.mouse.down(); await page.waitForTimeout(200);
    const n2 = await page.evaluate(() => window.__motion.tr.length);
    await page.mouse.move(2, 2); await page.mouse.up(); await page.waitForTimeout(400);
    const n3 = await page.evaluate(() => window.__motion.tr.length);
    const tr = await page.evaluate(([a, b, c2, d]) => { const T = window.__motion.tr; const f = x => ({ el: x.el, prop: x.prop, dur: x.dur, delay: x.delay, ease: x.ease });
      return { hover: T.slice(a, b).map(f), press: T.slice(b, c2).map(f), out: T.slice(c2, d).map(f) }; }, [n0, n1, n2, n3]);
    const cursor = await loc.evaluate(e => getComputedStyle(e).cursor).catch(() => '');
    micro.push({ ...c, cursor, ...tr });
    // undo any navigation the press caused
    if (page.url().split('#')[0] !== url.split('#')[0]) { await page.goBack().catch(() => {}); await page.waitForTimeout(1500); }
  }

  const M = await page.evaluate(() => { const m = window.__motion; return { tr: m.tr, an: m.an, waapi: m.waapi, cls: m.cls, media: m.media,
    styleWrites: [...m.styleWrites].map(([k, v]) => ({ k, writes: v.n, distinctScroll50px: v.ys.size, samples: v.samples.filter((_, i) => i % 8 === 0).slice(0, 30) })).sort((a, b) => b.writes - a.writes) }; });
  const dirs = L.outDirs(name);
  const out = path.join(dirs.data, `motion-inventory-${vpn}.json`);
  fs.writeFileSync(out, JSON.stringify({ url, viewport: vpn, captured: new Date().toISOString(), docH, declared, micro, ...M }, null, 1));
  console.log('saved', out, { docH, transitions: M.tr.length, cssAnimations: M.an.length, waapi: M.waapi.length, classChanges: M.cls.length, styleWritten: M.styleWrites.length, media: M.media.length, controls: micro.length });
  await b.close();
})();
