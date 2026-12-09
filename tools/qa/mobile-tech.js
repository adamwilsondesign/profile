// Stage 21 — mobile technical checks with real touch input (CDP Input.dispatchTouchEvent; Chromium emulation, not a device).
// Usage: NODE_PATH=$(npm root -g) node tools/qa/mobile-tech.js   → docs/qa/mobile/tech.json
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const BASE = process.env.QA_BASE || 'http://127.0.0.1:4173/';
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const out = { generated: new Date().toISOString(), method: 'Chromium device emulation + CDP touch events (no physical device)', checks: [] };
const check = (name, pass, value) => { out.checks.push({ name, pass: !!pass, value }); console.log(pass ? 'ok  ' : 'FAIL', name, pass ? '' : JSON.stringify(value)); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function open(b, w, h, extra = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: w >= 768 || h >= 768 ? IPAD : IOS, ...extra });
  const page = await ctx.newPage(); await page.goto(BASE, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready);
  const cdp = await ctx.newCDPSession(page);
  // drag from (x0,y0) to (x1,y1) in n steps — a real touch sequence, so native scrolling/snap/overscroll handle it
  const drag = async (x0, y0, x1, y1, n = 16, dt = 12) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
    for (let i = 1; i <= n; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / n, y: y0 + (y1 - y0) * i / n }] }); await sleep(dt); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  return { ctx, page, drag };
}
const to = (page, sel, off = 0) => page.evaluate(([s, o]) => { const y = document.querySelector(s).getBoundingClientRect().top + scrollY + o; scrollTo(0, y); return Math.round(scrollY); }, [sel, off]);

(async () => {
  const b = await chromium.launch();
  // ── 390×844 phone
  { const { ctx, page, drag } = await open(b, 390, 844);
    await sleep(1200);
    // hero: portrait film chosen, pinned tile fills the small viewport height minus gaps
    const hero = await page.evaluate(() => { const v = document.querySelector('.hero__video'), m = document.querySelector('.hero__media').getBoundingClientRect(); return { src: (v.currentSrc || '').split('/').pop(), w: Math.round(m.width), h: Math.round(m.height), sticky: getComputedStyle(document.querySelector('.hero__sticky')).position }; });
    check('390 hero uses the portrait film', hero.src === 'aurora-portrait.mp4', hero);
    check('390 hero tile is portrait and pinned (sticky)', hero.h > hero.w * 1.8 && hero.sticky === 'sticky', hero);
    await page.evaluate(() => scrollTo(0, 300)); await sleep(300);
    const pinned = await page.evaluate(() => Math.round(document.querySelector('.hero__media').getBoundingClientRect().top));
    const navH = await page.evaluate(() => document.querySelector('.nav').offsetHeight);   // D-040: pinned under the nav bar
    check('390 hero film stays pinned while the lockup scrolls', pinned === navH + 12, { pinned, navH });
    // Side Quests: horizontal swipe moves the gallery, not the page
    let y = await to(page, '.sq__gallery', -120); await sleep(900);
    const g0 = await page.evaluate(() => document.querySelector('.sq__gallery').scrollLeft);
    await drag(340, 420, 60, 424); await sleep(1200);
    const g1 = await page.evaluate(() => ({ sl: document.querySelector('.sq__gallery').scrollLeft, y: Math.round(scrollY) }));
    check('390 Side Quests horizontal swipe moves the gallery only', g1.sl > g0 + 200 && Math.abs(g1.y - y) <= 2, { g0, g1, y });
    // vertical swipe over the gallery still scrolls the page (gesture isolation both ways)
    await drag(200, 600, 200, 300); await sleep(900);
    const g2 = await page.evaluate(() => Math.round(scrollY));
    check('390 vertical swipe over the gallery scrolls the page', g2 > g1.y + 150, { before: g1.y, after: g2 });
    // Leadership: same isolation
    y = await to(page, '.lead__track', -150); await sleep(900);
    const lt = await page.evaluate(() => { const s = document.querySelector('.lead__track'); const r = s.querySelector('.lead__tile').getBoundingClientRect(); return { sl: s.scrollLeft, y: r.top + r.height / 2 }; });
    const l0 = lt.sl; await drag(340, lt.y, 60, lt.y + 3); await sleep(1200);
    const l1 = await page.evaluate(() => ({ sl: document.querySelector('.lead__track').scrollLeft, y: Math.round(scrollY) }));
    check('390 Leadership horizontal swipe moves the gallery only', l1.sl > l0 + 150 && Math.abs(l1.y - y) <= 2, { l0, l1, y });
    // History small: chapter row scrolls horizontally without moving the page
    y = await to(page, '.history__stage', 0); await sleep(900);
    const rowBox = await page.evaluate(() => { const r = document.querySelector('.history__row').getBoundingClientRect(); return { y: r.top + r.height / 2, sl: document.querySelector('.history__row').scrollLeft }; });
    await drag(340, rowBox.y, 80, rowBox.y + 2); await sleep(900);
    const h1 = await page.evaluate(() => ({ sl: document.querySelector('.history__row').scrollLeft, y: Math.round(scrollY) }));
    check('390 History chapter row swipes horizontally, page stays', h1.sl > rowBox.sl + 100 && Math.abs(h1.y - y) <= 2, { rowBox, h1, y });
    // History: open a chapter (tap), carousel shown, reset via close
    await page.tap('.history__row-pill:nth-child(2)'); await sleep(900);
    const ho = await page.evaluate(() => ({ state: document.querySelector('.history').dataset.state, car: getComputedStyle(document.querySelector('.history__carousel')).opacity }));
    check('390 History: tapping a chapter opens its card carousel', ho.state === 'open' && +ho.car === 1, ho);
    await page.tap('.history__close'); await sleep(900);
    const hc = await page.evaluate(() => document.querySelector('.history').dataset.state);
    check('390 History: close resets to the chapter row', hc === 'landing', hc);
    // Projects: the pass sits over the copy, never over the artwork
    for (const id of ['halcyon', 'northline']) {
      await to(page, `#project-${id} .ptile__copy`, -500); await sleep(1600);
      const r = await page.evaluate(id => { const t = document.querySelector(`#project-${id}`); const m = t.querySelector('.ptile__media').getBoundingClientRect(), p = t.querySelector('.pcta').getBoundingClientRect(); return { mediaBottom: Math.round(m.bottom), passTop: Math.round(p.top), collapsed: t.querySelector('.pcta').dataset.collapsed }; }, id);
      check(`390 ${id} pass does not overlap the artwork`, r.passTop >= r.mediaBottom, r);
    }
    // Modal: close control persistent while touch-scrolling the case study
    await to(page, '#project-halcyon .ptile__copy', -300); await sleep(1600);
    await page.tap('#project-halcyon .pcta'); await sleep(1300);
    const c0 = await page.evaluate(() => { const r = document.querySelector('.cs__close').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.left)]; });
    await drag(200, 700, 200, 200, 20); await sleep(800); await drag(200, 700, 200, 200, 20); await sleep(800);
    const c1 = await page.evaluate(() => { const r = document.querySelector('.cs__close').getBoundingClientRect(); const d = document.querySelector('dialog.cs'); return { pos: [Math.round(r.top), Math.round(r.left)], scrollTop: Math.round((d.querySelector('.cs__scroll') || d).scrollTop), vis: getComputedStyle(document.querySelector('.cs__close')).opacity }; });
    check('390 modal close control stays put while the case study scrolls', c1.pos[0] === c0[0] && c1.pos[1] === c0[1] && +c1.vis === 1, { c0, c1 });
    await page.tap('.cs__close'); await sleep(1100);
    // document width
    const dw = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check('390 document width = viewport', dw <= 0, dw);
    // orientation change → landscape and back
    await page.setViewportSize({ width: 844, height: 390 }); await sleep(900);
    const land = await page.evaluate(() => ({ ow: document.documentElement.scrollWidth - innerWidth, heroSrc: document.querySelector('.hero__video').currentSrc.split('/').pop() }));
    check('rotate to 844×390: no horizontal overflow', land.ow <= 0, land);
    await page.setViewportSize({ width: 390, height: 844 }); await sleep(900);
    const back = await page.evaluate(() => ({ ow: document.documentElement.scrollWidth - innerWidth, heroSrc: document.querySelector('.hero__video').currentSrc.split('/').pop() }));
    check('rotate back to 390×844: portrait film restored, no overflow', back.ow <= 0 && back.heroSrc === 'aurora-portrait.mp4', back);
    // browser-chrome change (emulated as a viewport height change): the pinned hero is sized in svh
    await page.evaluate(() => scrollTo(0, 200)); await sleep(300);
    const sv0 = await page.evaluate(() => Math.round(document.querySelector('.hero__media').getBoundingClientRect().height));
    await page.setViewportSize({ width: 390, height: 764 }); await sleep(500);
    const sv1 = await page.evaluate(() => Math.round(document.querySelector('.hero__media').getBoundingClientRect().height));
    out.chromeResize = { at844: sv0, at764: sv1, note: 'Chromium has no dynamic toolbar, so svh tracks the resized viewport here; on iOS/Android svh is fixed to the toolbar-expanded height and does not change when chrome hides.' };
    await ctx.close(); }
  // ── reduced motion (390): hero film and Side Quests do not autoplay
  { const { ctx, page } = await open(b, 390, 844, { reducedMotion: 'reduce' }); await sleep(1500);
    const rm = await page.evaluate(async () => { const v = document.querySelector('.hero__video'); const r = { hero: v.paused }; document.querySelector('#side-quests').scrollIntoView(); await new Promise(x => setTimeout(x, 1500)); r.sq = window.__sq?.state; return r; });
    check('390 reduced motion: hero film paused, Side Quests not autoplaying', rm.hero && rm.sq === 'paused', rm);
    await ctx.close(); }
  // ── 768×1024 portrait tablet: portrait art chosen
  { const { ctx, page } = await open(b, 768, 1024); await sleep(1200);
    const H = await page.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 500) { await page.evaluate(y => scrollTo(0, y), y); await sleep(40); }
    const t = await page.evaluate(() => ({ hero: document.querySelector('.hero__video').currentSrc.split('/').pop(), halcyon: document.querySelector('#project-halcyon video').currentSrc.split('/').pop(),
      fieldnotes: document.querySelector('#project-field-notes img').currentSrc.split('/').pop(), history: document.querySelector('.history__figure img')?.currentSrc.split('/').pop(), ow: document.documentElement.scrollWidth - innerWidth }));
    check('768 portrait tablet uses portrait art (hero, Halcyon, Field Notes, History)', t.hero === 'aurora-portrait.mp4' && t.halcyon === 'halcyon-small.mp4' && t.fieldnotes === 'fieldnotes-small.jpg' && /small/.test(t.history || ''), t);
    check('768 document width = viewport', t.ow <= 0, t.ow);
    await ctx.close(); }
  await b.close();
  fs.mkdirSync(path.join(__dirname, '../../docs/qa/mobile'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '../../docs/qa/mobile/tech.json'), JSON.stringify(out, null, 1));
  console.log(out.checks.filter(c => c.pass).length, '/', out.checks.length, 'passed');
})();
