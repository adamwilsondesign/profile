// Stage 10 QA — Projects gallery.
const { chromium, open, save, shotPath } = require('./lib');
const geo = p => p.evaluate(() => {
  const s = document.getElementById('projects'); const top = s.getBoundingClientRect().top;
  const r = e => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y - top), w: Math.round(b.width), h: Math.round(b.height) }; };
  return { section: r(s), tiles: [...s.querySelectorAll('.ptile')].map(t => ({ id: t.id, ...r(t), cta: r(t.querySelector('.pcta')), label: t.querySelector('.pcta__label').textContent })),
    docOverflowX: document.documentElement.scrollWidth - innerWidth };
});
// visible pill geometry = bg box minus the clip-path inset
const pill = (p, i) => p.evaluate(i => { const c = document.querySelectorAll('.pcta')[i]; const b = c.getBoundingClientRect(); const half = c.dataset.collapsed === 'true' ? parseFloat(getComputedStyle(c).getPropertyValue('--half')) : 0;
  return { vt: Math.round(b.top), vw: Math.round(b.width - 2 * half), collapsed: c.dataset.collapsed }; }, i);
const tileTop = (p, i) => p.evaluate(i => document.querySelectorAll('.ptile')[i].getBoundingClientRect().top + scrollY, i);
(async () => {
  const b = await chromium.launch(); const out = { geometry: {}, traces: {}, tests: {} };
  for (const name of ['1920x1080', '1440x900', '1024x768', '768x1024', '390x844', '375x667']) {
    const { ctx, page } = await open(b, name);
    const ys = []; for (let i = 0; i < 4; i++) ys.push(await tileTop(page, i));
    for (let i = 0; i < 4; i++) { await page.evaluate(y => scrollTo(0, y), ys[i]); await page.waitForTimeout(1400);
      if (i === 0) out.geometry[name] = await geo(page);
      if (['1440x900', '1024x768', '768x1024', '390x844'].includes(name) && !(i === 2 && !name.startsWith('390'))) await page.screenshot({ path: shotPath(`projects/${name}-p${i + 1}.jpg`), type: 'jpeg', quality: 82 }); }
    if (name === '1440x900') { await page.evaluate(y => scrollTo(0, y - 200), ys[1]); await page.waitForTimeout(1400); await page.screenshot({ path: shotPath('projects/1440x900-half-row.jpg'), type: 'jpeg', quality: 82 }); }
    await ctx.close();
  }
  // CTA sticky trace (tile 1 + tile 2) at 1440 and 390
  for (const name of ['1440x900', '390x844']) {
    const { ctx, page } = await open(b, name); const t0 = await tileTop(page, 0); const vh = await page.evaluate(() => innerHeight); const rows = [];
    for (let y = t0 - vh; y <= t0 + 2400; y += 40) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(40);
      rows.push({ rel: Math.round(y - t0), p1: await pill(page, 0), p2: await pill(page, 1) }); }
    await page.waitForTimeout(700);
    const pinned = k => { const r = rows.map(x => x[k].vt); let n = 0; for (let i = 1; i < r.length; i++) if (r[i] === r[i - 1]) n++; return { pinnedPx: n * 40, at: r.find((v, i) => i && v === r[i - 1]) }; };
    out.traces[name] = { rows, p1: pinned('p1'), p2: pinned('p2') };
    // a collapse/expand state sample
    await page.evaluate(y => scrollTo(0, y - innerHeight + 120), t0); await page.waitForTimeout(900); const entering = await pill(page, 0);
    await page.screenshot({ path: shotPath(`projects/${name}-p1-entering-collapsed.jpg`), type: 'jpeg', quality: 82 });
    await page.evaluate(y => scrollTo(0, y), t0); await page.waitForTimeout(900); const inview = await pill(page, 0);
    out.tests[`collapse-${name}`] = { entering, inview }; await ctx.close();
  }
  // CTA → openCaseStudy event for each tile (mouse + keyboard)
  { const { ctx, page } = await open(b, '1440x900'); await page.evaluate(() => { window.__cs = []; addEventListener('casestudy:open', e => window.__cs.push({ id: e.detail.id, trigger: e.detail.trigger.dataset.project })); });
    // Since Stage 11 each CTA really opens the shared modal: close it (Escape) before the next activation.
    const shut = async () => { await page.waitForTimeout(400); await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('dialog.cs')?.open, null, { timeout: 4000 }); };
    for (let i = 0; i < 4; i++) { await page.evaluate(y => scrollTo(0, y), await tileTop(page, i)); await page.waitForTimeout(700); await page.locator('.pcta').nth(i).click(); await shut(); }
    await page.locator('.pcta').nth(0).focus(); await page.keyboard.press('Enter'); await shut(); await page.locator('.pcta').nth(0).focus(); await page.keyboard.press(' '); await shut();
    out.tests.ctaEvents = await page.evaluate(() => window.__cs);
    out.tests.ctaNames = await page.evaluate(() => [...document.querySelectorAll('.pcta')].map(c => ({ name: c.textContent.trim(), haspopup: c.getAttribute('aria-haspopup') })));
    // play-once video
    await page.evaluate(y => scrollTo(0, y), await tileTop(page, 0)); await page.waitForTimeout(400);
    const v = () => page.evaluate(() => { const v = document.querySelector('#project-halcyon video'); return { paused: v.paused, ended: v.ended, ct: +v.currentTime.toFixed(2), loop: v.loop, src: v.currentSrc.split('/').pop() }; });
    const v0 = await v(); await page.waitForTimeout(6500); out.tests.halcyonVideo = { start: v0, after6_5s: await v() };
    // tidewater animation: plays in view, pauses offscreen, manual pause persists
    const tw = () => page.evaluate(() => { const b = document.querySelector('#project-tidewater .ptile__toggle'); return { state: b.dataset.state, label: b.getAttribute('aria-label') }; });
    const t3 = await tileTop(page, 2); await page.evaluate(y => scrollTo(0, y), t3); await page.waitForTimeout(800); const a = await tw();
    await page.click('#project-tidewater .ptile__toggle'); const pz = await tw();
    await page.evaluate(y => scrollTo(0, y + 3000), t3); await page.waitForTimeout(600); await page.evaluate(y => scrollTo(0, y), t3); await page.waitForTimeout(800); const back = await tw();
    await page.click('#project-tidewater .ptile__toggle'); const res = await tw();
    await page.evaluate(y => scrollTo(0, y + 3000), t3); await page.waitForTimeout(600); const off = await tw();
    out.tests.tidewater = { inView: a, afterPause: pz, afterLeaveReturn: back, resumed: res, offscreen: off };
    await ctx.close(); }
  { const { ctx, page } = await open(b, '1440x900', { reducedMotion: 'reduce' }); const t0 = await tileTop(page, 0); await page.evaluate(y => scrollTo(0, y), t0); await page.waitForTimeout(1500);
    out.tests.reducedMotion = await page.evaluate(() => ({ video: document.querySelector('#project-halcyon video').paused, tidewater: document.querySelector('#project-tidewater .ptile__toggle').dataset.state }));
    await page.screenshot({ path: shotPath('projects/1440x900-reduced-motion-p1.jpg'), type: 'jpeg', quality: 82 }); await ctx.close(); }
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.route('**/media/projects/**', r => r.abort()); const page = await ctx.newPage();
    await page.goto(process.env.QA_BASE || 'http://127.0.0.1:4173/'); const t0 = await tileTop(page, 0); await page.evaluate(y => scrollTo(0, y), t0); await page.waitForTimeout(1500);
    out.tests.failedMedia = await page.evaluate(() => ({ p1: document.querySelector('#project-halcyon .ptile__visual').dataset.mediaFailed, ctaStillWorks: !!document.querySelector('#project-halcyon .pcta') }));
    await page.screenshot({ path: shotPath('projects/1440x900-failed-media-p1.jpg'), type: 'jpeg', quality: 82 }); await ctx.close(); }
  save('projects/qa.json', out);
  console.log(JSON.stringify({ geometry: Object.fromEntries(Object.entries(out.geometry).map(([k, g]) => [k, { tiles: g.tiles.map(t => [t.x, t.y, t.w, t.h, t.cta.w]), ov: g.docOverflowX }])),
    traces: Object.fromEntries(Object.entries(out.traces).map(([k, t]) => [k, { p1: t.p1, p2: t.p2 }])), tests: out.tests }, null, 1));
  await b.close();
})();
