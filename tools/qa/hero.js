// Stage 06 QA — hero. Usage: NODE_PATH=$(npm root -g) node tools/qa/hero.js
const { chromium, open, save, shotPath } = require('./lib');
const probe = p => p.evaluate(() => {
  const q = s => document.querySelector(s); const r = e => { const b = e.getBoundingClientRect(); return { t: Math.round(b.top), h: Math.round(b.height), w: Math.round(b.width) }; };
  const v = q('.hero__video'); const a = q('.hero__attribution');
  return { sy: Math.round(scrollY), lockup: r(q('.hero__lockup')), sticky: r(q('.hero__sticky')), video: { ...r(v), ct: +v.currentTime.toFixed(2), paused: v.paused, src: v.currentSrc.split('/').pop() },
    scrim: +getComputedStyle(q('.hero__scrim')).opacity, attr: a ? +getComputedStyle(a).opacity : null, toggle: r(q('.hero__toggle')), toggleState: q('.hero__toggle').dataset.state };
});
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const name of ['1920x1080', '1440x900', '1280x800', '1024x768', '768x1024', '430x932', '390x844', '375x667']) {
    const { ctx, page } = await open(b, name); await page.waitForTimeout(1200);
    const r = { initial: await probe(page) };
    await page.screenshot({ path: shotPath(`hero/${name}-initial.jpg`), type: 'jpeg', quality: 80 });
    const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const range = Math.min(H, Math.round(r.initial.sticky.h * 2.6));
    r.down = []; for (let y = 0; y <= range; y += 30) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(60); r.down.push(await probe(page)); }
    r.up = []; for (let y = range - (range % 30); y >= 0; y -= 30) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(60); r.up.push(await probe(page)); }
    if (['1440x900', '390x844', '1024x768', '1920x1080'].includes(name)) {
      const m = r.initial.sticky.h; const states = name === '390x844' ? { start: 0, video: 300, release: 700 } :
        { start: 0, exit25: Math.round(m * .2), exit50: Math.round(m * .38), headlineGone: Math.round(m * .56), unobstructed: Math.round(m * .66), release: Math.round(m * .716 + m * .35) };
      for (const [k, y] of Object.entries(states)) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(350); await page.screenshot({ path: shotPath(`hero/${name}-${k}.jpg`), type: 'jpeg', quality: 80 }); }
    }
    out[name] = r; await ctx.close();
  }
  // Interaction tests at 1440×900
  const t = {}; { const { ctx, page } = await open(b, '1440x900'); await page.waitForTimeout(1500);
    const t0 = await probe(page); await page.click('.hero__toggle'); await page.waitForTimeout(400); const p1 = await probe(page);
    await page.evaluate(() => scrollTo(0, 4000)); await page.waitForTimeout(800); const away = await probe(page);
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(1200); const back = await probe(page);
    await page.click('.hero__toggle'); await page.waitForTimeout(1200); const resumed = await probe(page);
    t.manualPause = { playingAtLoad: !t0.video.paused, pausedAfterClick: p1.video.paused, stillPausedAfterLeaveReturn: back.video.paused && back.toggleState === 'paused', resumed: !resumed.video.paused, ctAdvancedAfterResume: resumed.video.ct > back.video.ct };
    // rapid scroll
    for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, i % 2 ? -900 : 1100); await page.waitForTimeout(16); } await page.waitForTimeout(400);
    t.rapid = await probe(page); await ctx.close(); }
  { const { ctx, page } = await open(b, '1440x900', { reducedMotion: 'reduce' }); await page.waitForTimeout(1500); t.reducedMotion = await probe(page);
    await page.screenshot({ path: shotPath('hero/1440x900-reduced-motion.jpg'), type: 'jpeg', quality: 80 }); await ctx.close(); }
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.route('**/*.mp4', r => r.abort()); const page = await ctx.newPage();
    await page.goto(require('./lib').OUT && (process.env.QA_BASE || 'http://127.0.0.1:4173/')); await page.waitForTimeout(1500);
    t.failedMedia = await page.evaluate(() => ({ failedFlag: document.querySelector('.hero__media').dataset.mediaFailed, toggleHidden: document.querySelector('.hero__toggle').hidden, poster: document.querySelector('.hero__video').poster.split('/').pop() }));
    await page.screenshot({ path: shotPath('hero/1440x900-failed-media.jpg'), type: 'jpeg', quality: 80 }); await ctx.close(); }
  out.tests = t; save('hero/trace.json', out); console.log(JSON.stringify(t, null, 1)); await b.close();
})();
