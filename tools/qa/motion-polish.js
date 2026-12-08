// Stage 18 — verifies the iPad Pro motion language on our site against the measured Apple traces.
// Usage: NODE_PATH=$(npm root -g) node tools/qa/motion-polish.js [label] → docs/qa/motion-polish/<label>.json
const { chromium, open, save } = require('./lib');
const fs = require('fs'); const path = require('path');
const label = process.argv[2] || 'after';
const apple = JSON.parse(fs.readFileSync(path.join(__dirname, '../../docs/references/ipad-pro/data/aap-choreography-1440x900.json')));
const R = { checks: [] }; const check = (name, ok, detail) => { R.checks.push({ name, ok: !!ok, detail }); console.log(ok ? 'PASS' : 'FAIL', name, JSON.stringify(detail).slice(0, 220)); };
const at = (tr, t, k) => { let best = tr[0]; for (const r of tr) if (Math.abs(r[0] - t) < Math.abs(best[0] - t)) best = r; return best[k]; };

(async () => {
  const b = await chromium.launch();
  // ── hero intro
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage();
    await page.addInitScript(() => { window.__hi = []; const t0 = performance.now(); const f = () => { const h = document.querySelector('.hero__headline'), l = document.querySelector('.hero__logo');
      if (h) window.__hi.push([Math.round(performance.now() - t0), +(+getComputedStyle(l).opacity).toFixed(2), +(+getComputedStyle(h).opacity).toFixed(3)]); if (performance.now() - t0 < 4500) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await page.goto(process.env.QA_BASE || 'http://127.0.0.1:4173/', { waitUntil: 'load' }); await page.waitForTimeout(4600);
    const hi = await page.evaluate(() => window.__hi);
    const logoAt = (hi.find(r => r[1] === 1) || [])[0], hStart = (hi.find(r => r[2] > 0.005) || [])[0], hEnd = (hi.find(r => r[2] >= 0.999) || [])[0];
    R.heroIntro = { logoVisibleAt: logoAt, headlineStart: hStart, headlineDone: hEnd, fadeMs: hEnd - hStart, trace: hi.filter((_, i) => i % 6 === 0) };
    check('hero intro: headline fade ≈ 1.8 s ease-in after ≈ 0.25 s (Apple 1.8 s / 0.25 s)', Math.abs((hEnd - logoAt) - 2050) < 150, R.heroIntro.fadeMs && { logoAt, hStart, hEnd });
    await ctx.close(); }

  const { ctx, page } = await open(b, '1440x900');
  // ── header reveals
  R.reveals = {};
  for (const sel of ['.history__title', '.sq__title', '.book__eyebrow', '.lead__header', '.lead__card:nth-child(3) > figure', '.closing__statement']) {
    const top = await page.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
    await page.evaluate(y => scrollTo(0, y), top - 900 * 1.2); await page.waitForTimeout(500);
    // step down until it triggers, then sample by time
    let y = top - 900 * 1.2, trig = null;
    for (let k = 0; k < 60; k++) { y += 20; await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(30);
      if (await page.evaluate(s => document.querySelector(s).classList.contains('is-revealed'), sel)) { trig = await page.evaluate(s => +(document.querySelector(s).getBoundingClientRect().top / innerHeight).toFixed(3), sel); break; } }
    const tr = await page.evaluate(s => new Promise(res => { const e = document.querySelector(s); const out = [], t0 = performance.now(); const f = t => { const c = getComputedStyle(e); const m = new DOMMatrix(c.transform);
      out.push([Math.round(t - t0), +(+c.opacity).toFixed(3), +m.m42.toFixed(2)]); if (t - t0 < 1100) requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); }), sel);
    const delay = await page.evaluate(s => parseFloat(getComputedStyle(document.querySelector(s)).getPropertyValue('--reveal-delay')) || 0, sel);
    const done = ((tr.find(r => r[1] >= 0.999 && Math.abs(r[2]) < 0.05) || [])[0]) - delay;
    R.reveals[sel] = { triggerTopVh: trig, maxOffsetPx: Math.max(...tr.map(r => r[2])), settledMs: done, trace: tr.filter((_, i) => i % 3 === 0) };
    check(`reveal ${sel}: triggers ≈ 0.85 vh, 25 px → 0, settles ≈ 0.5 s`, trig != null && trig <= 0.86 && trig > 0.6 && done != null && done <= 650, { trig, settled: done, from: R.reveals[sel].maxOffsetPx });
    // re-arm: scroll back above (element fully below viewport) → hidden again, unseen
    await page.evaluate(y => scrollTo(0, y), top - 900 * 1.3); await page.waitForTimeout(200);
    const rearmed = await page.evaluate(s => !document.querySelector(s).classList.contains('is-revealed'), sel);
    check(`reveal ${sel}: re-arms only when fully below the viewport`, rearmed, {});
  }
  // ── Projects pass choreography vs Apple
  const passTrace = (sel) => page.evaluate(s => new Promise(res => { const a = document.querySelector(s); const bg = a.querySelector('.pcta__bg'), ic = a.querySelector('.pcta__icon'), tx = a.querySelector('.pcta__label');
    const vis = () => { const m = getComputedStyle(bg).clipPath.match(/inset\(([^)]*?)(?: round[^)]*)?\)/); if (!m) return null; const v = m[1].trim().split(/\s+/).map(parseFloat); const r = v[1] ?? v[0], l = v[3] ?? r;
      return Math.round(bg.offsetWidth - r - l); };
    const sc = e => { const v = getComputedStyle(e).scale; return v === 'none' ? 1 : +parseFloat(v).toFixed(3); };
    const out = [], t0 = performance.now(); const f = t => { const ca = getComputedStyle(a); const tr = ca.translate === 'none' ? 0 : parseFloat(ca.translate.split(' ')[1] || 0);
      out.push([Math.round(t - t0), +tr.toFixed(2), sc(bg), vis(), sc(ic), +(+getComputedStyle(tx).opacity).toFixed(3)]);
      if (t - t0 < 2000) requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); }), sel);
  const tile = '#project-halcyon';
  const tTop = await page.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY, tile);
  await page.evaluate(y => scrollTo(0, y), tTop - 900); await page.waitForTimeout(1200);
  const sel = `${tile} .pcta`;
  const pEnter = passTrace(sel); await page.evaluate(y => scrollTo(0, y), tTop - 200); const raw = await pEnter; const k0 = raw.findIndex(r => r[1] < 85.9); const t0 = raw[Math.max(0, k0 - 1)][0]; const enter = raw.slice(Math.max(0, k0 - 1)).map(r => [r[0] - t0, ...r.slice(1)]);
  const a = apple['aap-chip'].trace;   // [t, ty, bgScale, bgW, iconScale, textOp]
  const cmp = (k, scaleOurs = 1, scaleApple = 1) => { let m = 0; for (const t of [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500]) { const o = at(enter, t, k) * scaleOurs, ap = at(a, t, k) * scaleApple; m = Math.max(m, Math.abs(o - ap)); } return +m.toFixed(3); };
  const wOurs = enter.map(r => r[3]).filter(x => x != null); const wMin = Math.min(...wOurs), wMax = Math.max(...wOurs), wEnd = wOurs[wOurs.length - 1];
  const aw = a.map(r => r[3]); const awEnd = aw[aw.length - 1];
  const normW = (tr, min, end) => tr.map(r => [r[0], (r[3] - min) / (end - min)]);
  const wn = normW(enter.filter(r => r[3] != null), 56, wEnd), an = normW(a, 56, awEnd);
  let wDiff = 0; for (const t of [900, 1000, 1100, 1200, 1300, 1400]) wDiff = Math.max(wDiff, Math.abs(at(wn, t, 1) - at(an, t, 1)));
  R.pass = { enter: enter.filter((_, i) => i % 3 === 0), riseDiffPx: cmp(1), circleScaleDiff: cmp(2), iconScaleDiff: cmp(4), labelOpacityDiff: cmp(5), widthProgressDiff: +wDiff.toFixed(3), widthRange: [wMin, wMax, wEnd] };
  check('pass enter vs Apple: rise within 6 px at every 100 ms', R.pass.riseDiffPx <= 6, R.pass.riseDiffPx);
  check('pass enter vs Apple: circle scale within 0.08', R.pass.circleScaleDiff <= 0.08, R.pass.circleScaleDiff);
  check('pass enter vs Apple: icon pop within 0.15', R.pass.iconScaleDiff <= 0.15, R.pass.iconScaleDiff);
  check('pass enter vs Apple: label within 0.15', R.pass.labelOpacityDiff <= 0.15, R.pass.labelOpacityDiff);
  check('pass enter vs Apple: circle → pill progress within 0.12', R.pass.widthProgressDiff <= 0.12, R.pass.widthProgressDiff);
  check('pass width overshoots then settles (Apple ≈ +9 px)', wMax - wEnd >= 4 && wMax - wEnd <= 14, { wMax, wEnd });
  const pExit = passTrace(sel); await page.evaluate(y => scrollTo(0, y), tTop - 1400); const exit = await pExit;
  const gone = (exit.find(r => r[2] <= 0.02) || [])[0];
  R.pass.exit = exit.filter((_, i) => i % 3 === 0); R.pass.exitGoneMs = gone;
  check('pass exit: collapses and is gone ≈ 0.6 s (Apple ≈ 0.6 s)', gone && gone >= 450 && gone <= 750, gone);
  // ── Side Quests controls
  const g = await page.evaluate(() => document.querySelector('.sq__gallery').getBoundingClientRect().top + scrollY);
  await page.evaluate(y => scrollTo(0, y), g - 1200); await page.waitForTimeout(900);
  const sqPass = page.evaluate(() => new Promise(res => { const c = document.querySelector('.sq__controls'), p = document.querySelector('.sq__dot[aria-selected="true"]'); const out = [], t0 = performance.now();
    const f = t => { const tr = getComputedStyle(c).translate; out.push([Math.round(t - t0), tr === 'none' ? 0 : +parseFloat(tr.split(' ')[1] || 0).toFixed(1), +(+getComputedStyle(p).scale || 1).toFixed(3)]); if (t - t0 < 1500) requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); }));
  await page.evaluate(y => scrollTo(0, y), g - 150); const sq = await sqPass;
  const sqSettled = (sq.find((r, i) => i > 3 && Math.abs(r[1]) < 0.05 && Math.abs(r[2] - 1) < 0.003 && sq.slice(i).every(x => Math.abs(x[1]) < 0.05)) || [])[0];
  R.sqPass = { trace: sq.filter((_, i) => i % 3 === 0), settledMs: sqSettled };
  check('Side Quests controls enter with the pass spring (settled ≈ 0.8 s)', sqSettled && sqSettled < 1000 && Math.min(...sq.map(r => r[1])) < -1, { sqSettled, overshoot: Math.min(...sq.map(r => r[1])) });
  await ctx.close();

  // ── reduced motion: everything visible immediately
  { const { ctx, page } = await open(b, '1440x900', { reducedMotion: 'reduce' });
    const rm = await page.evaluate(async () => { const out = {}; for (const s of ['.hero__headline', '.history__title', '.lead__header', '.closing__statement']) { document.querySelector(s).scrollIntoView(); await new Promise(r => setTimeout(r, 50)); out[s] = +getComputedStyle(document.querySelector(s)).opacity; }
      const p = document.querySelector('.pcta'); out.pcta = { scale: getComputedStyle(p.querySelector('.pcta__bg')).scale, translate: getComputedStyle(p).translate }; return out; });
    R.reduced = rm; check('reduced motion: headers fully visible, no pass motion', Object.entries(rm).every(([k, v]) => k === 'pcta' || v === 1) && rm.pcta.translate === 'none', rm);
    await ctx.close(); }
  await b.close();
  save(`motion-polish/${label}.json`, R);
  console.log(R.checks.filter(c => c.ok).length, '/', R.checks.length, 'passed');
})();
