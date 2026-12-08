// Stage 08 QA — Information.
const { chromium, open, save, shotPath } = require('./lib');
const geo = p => p.evaluate(() => { const s = document.getElementById('information'); const r = e => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y - s.getBoundingClientRect().top), w: Math.round(b.width), h: Math.round(b.height) }; };
  const q = x => s.querySelector(x); const cs = getComputedStyle(q('.information__headline')); const ps = getComputedStyle(q('.information__copy'));
  return { headline: { ...r(q('.information__headline')), font: `${cs.fontSize}/${cs.lineHeight} w${cs.fontWeight}` }, stage: r(q('.information__stage')), video: r(q('video')), toggle: r(q('.information__toggle')),
    copy: { ...r(q('.information__copy')), font: `${ps.fontSize}/${ps.lineHeight} w${ps.fontWeight}`, color: ps.color }, docOverflowX: document.documentElement.scrollWidth - innerWidth }; });
const vstate = p => p.evaluate(() => { const v = document.querySelector('#information video'); return { paused: v.paused, ct: +v.currentTime.toFixed(2), src: v.currentSrc.split('/').pop(), btn: document.querySelector('.information__toggle').dataset.state }; });
(async () => {
  const b = await chromium.launch(); const out = { geometry: {} };
  for (const name of ['1920x1080', '1440x900', '1280x800', '1024x768', '768x1024', '430x932', '390x844', '375x667']) {
    const { ctx, page } = await open(b, name);
    const top = await page.evaluate(() => document.getElementById('information').getBoundingClientRect().top + scrollY);
    await page.evaluate(y => scrollTo(0, y - 60), top); await page.waitForTimeout(1600);
    out.geometry[name] = await geo(page);
    await page.screenshot({ path: shotPath(`information/${name}.jpg`), type: 'jpeg', quality: 82 });
    if (['1440x900', '390x844'].includes(name)) for (const t of [0, 2.2, 4.8, 7.3]) {
      await page.evaluate(t => { const v = document.querySelector('#information video'); v.pause(); v.currentTime = t; }, t); await page.waitForTimeout(500);
      await page.screenshot({ path: shotPath(`information/${name}-t${t}.jpg`), type: 'jpeg', quality: 82 });
    }
    await ctx.close();
  }
  // Playback initiation / pause persistence at 1440
  const t = {}; { const { ctx, page } = await open(b, '1440x900');
    const top = await page.evaluate(() => document.getElementById('information').getBoundingClientRect().top + scrollY);
    const mediaTop = await page.evaluate(() => document.querySelector('.information__media').getBoundingClientRect().top + scrollY);
    t.atTopOfPage = await vstate(page);
    await page.evaluate(y => scrollTo(0, y - innerHeight + 60), mediaTop); await page.waitForTimeout(700); t.media60pxInView = await vstate(page);
    await page.evaluate(y => scrollTo(0, y - innerHeight + 140), mediaTop); await page.waitForTimeout(700); t.media140pxInView = await vstate(page);
    await page.evaluate(y => scrollTo(0, y - 60), top); await page.waitForTimeout(1500); const a = await vstate(page);
    await page.click('.information__toggle'); await page.waitForTimeout(300); const p1 = await vstate(page);
    await page.evaluate(y => scrollTo(0, y + 2500), top); await page.waitForTimeout(700);
    await page.evaluate(y => scrollTo(0, y - 60), top); await page.waitForTimeout(1500); const back = await vstate(page);
    await page.click('.information__toggle'); await page.waitForTimeout(1000); const res = await vstate(page);
    t.manualPause = { playing: !a.paused, pausedAfterClick: p1.paused, ctAtPause: p1.ct, afterLeaveReturn: back, resumed: !res.paused && res.ct > back.ct };
    // offscreen suspension without manual pause
    await page.evaluate(y => scrollTo(0, y + 2500), top); await page.waitForTimeout(700); t.offscreen = await vstate(page);
    await page.evaluate(y => scrollTo(0, y - 60), top); await page.waitForTimeout(1200); t.returned = await vstate(page);
    // loop seam: ct wraps without stall
    const cts = []; for (let i = 0; i < 24; i++) { cts.push(await page.evaluate(() => +document.querySelector('#information video').currentTime.toFixed(2))); await page.waitForTimeout(400); }
    t.loopSamples = cts; await ctx.close(); }
  { const { ctx, page } = await open(b, '1440x900', { reducedMotion: 'reduce' }); await page.evaluate(() => document.getElementById('information').scrollIntoView()); await page.waitForTimeout(1200);
    t.reducedMotion = await vstate(page); await page.screenshot({ path: shotPath('information/1440x900-reduced-motion.jpg'), type: 'jpeg', quality: 82 }); await ctx.close(); }
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.route('**/objects-*.mp4', r => r.abort()); const page = await ctx.newPage();
    await page.goto(process.env.QA_BASE || 'http://127.0.0.1:4173/'); await page.evaluate(() => document.getElementById('information').scrollIntoView()); await page.waitForTimeout(1500);
    t.failedMedia = await page.evaluate(() => ({ flag: document.querySelector('.information__media').dataset.mediaFailed, toggleHidden: document.querySelector('.information__toggle').hidden }));
    await page.screenshot({ path: shotPath('information/1440x900-failed-media.jpg'), type: 'jpeg', quality: 82 }); await ctx.close(); }
  out.tests = t; save('information/qa.json', out); console.log(JSON.stringify(out, null, 1).slice(0, 6000)); await b.close();
})();
