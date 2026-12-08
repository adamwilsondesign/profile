// Stage 07 QA — logo strip.
const { chromium, open, save, shotPath } = require('./lib');
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const name of ['1920x1080', '1440x900', '1024x768', '768x1024', '390x844', '375x667']) {
    const { ctx, page } = await open(b, name); await page.waitForTimeout(800);
    await page.evaluate(() => document.getElementById('logos').scrollIntoView({ block: 'center' })); await page.waitForTimeout(800);
    const m = await page.evaluate(() => { const el = document.getElementById('logos'); const tr = el.querySelector('.logo-strip__track'); const sets = tr.children; const a = tr.getAnimations()[0];
      const r = el.getBoundingClientRect(); const lis = [...sets[0].children].map(li => { const b = li.firstElementChild.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height) }; });
      return { docOverflowX: document.documentElement.scrollWidth - innerWidth, bodyOverflowX: document.body.scrollWidth - innerWidth, sectionH: Math.round(r.height), setW: sets[0].getBoundingClientRect().width, sets: sets.length,
        trackW: tr.getBoundingClientRect().width, loop: getComputedStyle(tr).getPropertyValue('--loop'), dur: getComputedStyle(tr).getPropertyValue('--dur'), playState: a && a.playState, logos: lis,
        coverage: tr.getBoundingClientRect().width - sets[0].getBoundingClientRect().width >= innerWidth }; });
    // constant speed: sample transform x over 2 s
    const xs = []; for (let i = 0; i < 5; i++) { xs.push(await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.logo-strip__track')).transform).m41)); await page.waitForTimeout(500); }
    m.speedPxPerS = xs.slice(1).map((x, i) => +((xs[i] - x) * 2).toFixed(1));
    // seamless wrap: frame at t = dur − 0.001 s vs t = 0 must be pixel-identical
    const clip = await page.evaluate(() => { const r = document.getElementById('logos').getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top), width: innerWidth, height: Math.min(r.height, innerHeight) }; });
    const at = async t => { await page.evaluate(t => { const a = document.querySelector('.logo-strip__track').getAnimations()[0]; a.pause(); a.currentTime = t; }, t); await page.waitForTimeout(100); return page.screenshot({ clip }); };
    const dur = parseFloat(m.dur) * 1000; const A = await at(0); const B = await at(dur - 0.5); const C = await at(dur);
    m.wrapIdentical = Buffer.compare(A, C) === 0; m.preWrapBytesEqualToStart = Buffer.compare(A, B) === 0;
    await page.evaluate(() => document.querySelector('.logo-strip__track').getAnimations()[0].play());
    await page.screenshot({ path: shotPath(`logo-strip/${name}.jpg`), type: 'jpeg', quality: 82 });
    // offscreen pause
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500);
    m.offscreenPlayState = await page.evaluate(() => getComputedStyle(document.querySelector('.logo-strip__track')).animationPlayState);
    out[name] = m; await ctx.close();
  }
  { const { ctx, page } = await open(b, '1440x900', { reducedMotion: 'reduce' }); await page.evaluate(() => document.getElementById('logos').scrollIntoView({ block: 'center' })); await page.waitForTimeout(500);
    out.reducedMotion = await page.evaluate(() => ({ static: document.getElementById('logos').dataset.static, anim: getComputedStyle(document.querySelector('.logo-strip__track')).animationName, scrollable: document.querySelector('.logo-strip__viewport').scrollWidth > innerWidth }));
    await page.screenshot({ path: shotPath('logo-strip/1440x900-reduced-motion.jpg'), type: 'jpeg', quality: 82 }); await ctx.close(); }
  // Hero → strip transition stills
  { const { ctx, page } = await open(b, '1440x900'); for (const y of [1100, 1500, 1800]) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(400); await page.screenshot({ path: shotPath(`logo-strip/1440x900-transition-${y}.jpg`), type: 'jpeg', quality: 80 }); } await ctx.close(); }
  { const { ctx, page } = await open(b, '390x844'); for (const y of [500, 800]) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(400); await page.screenshot({ path: shotPath(`logo-strip/390x844-transition-${y}.jpg`), type: 'jpeg', quality: 80 }); } await ctx.close(); }
  save('logo-strip/qa.json', out); console.log(JSON.stringify(out, (k, v) => k === 'logos' ? undefined : v, 1)); await b.close();
})();
