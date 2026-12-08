// Stage 11 — case-study modal acceptance tests. Usage: NODE_PATH=$(npm root -g) node qa/modal.js
// Writes docs/qa/case-study/qa.json + screenshots. Every assertion is recorded with its measured value.
const { chromium, open, save, shotPath } = require('./lib');
const PROJECTS = ['halcyon', 'field-notes', 'tidewater', 'northline'];
const FULL_VPS = ['1440x900', '390x844'];                 // full per-project acceptance
const GEO_VPS = ['1920x1080', '1440x900', '1024x768', '768x1024', '390x844'];
const out = { generated: new Date().toISOString(), geometry: {}, acceptance: {}, timing: {}, lazy: {}, reducedMotion: {}, checks: [] };
const check = (name, pass, value) => { out.checks.push({ name, pass: !!pass, value }); if (!pass) console.log('FAIL', name, JSON.stringify(value)); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Real touch drag via CDP (synthesizeScrollGesture does not scroll in this headless mobile emulation; verified).
async function swipe(ctx, page, x = 190, from = 700, to = 200) {
  const cdp = await ctx.newCDPSession(page); const T = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await T('touchStart', from); for (let y = from - 10; y >= to; y -= 10) { await T('touchMove', y); await sleep(8); } await T('touchEnd'); await cdp.detach();
}

async function toTile(page, id) {
  await page.evaluate(id => { const t = document.querySelector(`.pcta[data-project="${id}"]`).closest('.ptile'); scrollTo(0, Math.round(t.getBoundingClientRect().top + scrollY + 120)); }, id);
  await sleep(900);
}
const ctaBox = (page, id) => page.evaluate(id => { const r = document.querySelector(`.pcta[data-project="${id}"]`).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, top: r.top }; }, id);
async function openVia(page, id, how = 'mouse') {
  const c = await ctaBox(page, id);
  if (how === 'keyboard') { await page.focus(`.pcta[data-project="${id}"]`); await page.keyboard.press('Enter'); }
  else if (how === 'tap') await page.touchscreen.tap(c.x, c.y);
  else await page.mouse.click(c.x, c.y);
  return c;
}
const st = page => page.evaluate(() => {
  const d = document.querySelector('dialog.cs'); const a = document.activeElement;
  return { open: d.open, state: window.__cs.state, project: d.dataset.project || null, scrollTop: d.scrollTop, scrollY, htmlOverflow: document.documentElement.style.overflow,
    suspended: document.documentElement.classList.contains('is-suspended'), focusInDialog: d.contains(a) || a === d,
    focus: a === d ? 'dialog' : a?.className || a?.tagName, title: d.querySelector('#cs-title')?.textContent || null };
});
const waitState = async (page, s, max = 3000) => { const t = Date.now(); while (Date.now() - t < max) { if ((await page.evaluate(() => window.__cs.state)) === s) return Date.now() - t; await sleep(25); } return -1; };
const dlgScroll = (page, y) => page.evaluate(y => { const d = document.querySelector('dialog.cs'); d.scrollTop = y === 'mid' ? (d.scrollHeight - d.clientHeight) / 2 : y === 'end' ? d.scrollHeight : y; return d.scrollTop; }, y);

async function geometry(b, vpn) {
  const { ctx, page } = await open(b, vpn); await toTile(page, 'halcyon');
  const before = await page.evaluate(() => scrollY); const trig = await ctaBox(page, 'halcyon');
  await openVia(page, 'halcyon', vpn === '390x844' || vpn === '768x1024' ? 'tap' : 'mouse'); await waitState(page, 'open');
  const g = await page.evaluate(() => {
    const d = document.querySelector('dialog.cs'); const R = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
    const cs = e => getComputedStyle(e); const q = s => d.querySelector(s);
    const t = q('.cs__title'), h3 = q('.csb--intro h3'), p = q('.csb--intro p'), h4 = q('.csb--cmp h4'), ap = q('.csb--right p');
    return { panel: R(q('.cs__panel')), radius: cs(q('.cs__panel')).borderTopLeftRadius, scrim: cs(q('.cs__scrim')).backdropFilter, close: { ...R(q('.cs__close')), bg: cs(q('.cs__close')).backgroundColor },
      title: { ...R(t), fs: cs(t).fontSize, lh: cs(t).lineHeight, align: cs(t).textAlign }, h3: { x: R(h3).x, fs: cs(h3).fontSize, lh: cs(h3).lineHeight },
      lead: { x: R(p).x, w: R(p).w, fs: cs(p).fontSize, lh: cs(p).lineHeight, color: cs(p).color }, h4: { x: R(h4).x, w: R(h4).w, fs: cs(h4).fontSize },
      asymText: { x: R(ap).x, w: R(ap).w }, asymMedia: R(q('.csb--right .asym__media')), mirrorMedia: R(q('.csb--left .asym__media')), mirrorText: R(q('.csb--left .asym__text')),
      showcase: R(q('.show__media')), pair: [...d.querySelectorAll('.pair__media')].map(R), scrollHeight: d.scrollHeight, innerWidth, innerHeight };
  });
  g.trigger = trig; out.geometry[vpn] = g;
  await page.screenshot({ path: shotPath(`case-study/${vpn}-halcyon-top.jpg`), quality: 80 });
  await page.keyboard.press('Escape'); await waitState(page, 'closed');
  check(`${vpn} geometry close→scroll restored`, (await page.evaluate(() => scrollY)) === before, before);
  await ctx.close();
}

async function acceptance(b, vpn) {
  const touch = vpn === '390x844';
  const { ctx, page } = await open(b, vpn); const res = {}; out.acceptance[vpn] = res;
  // lazy loading: no case-study media requested before any open / intent
  const caseReq = () => page.evaluate(() => performance.getEntriesByType('resource').map(e => e.name).filter(n => n.includes('/media/case/')).map(n => n.split('/').pop()));
  out.lazy[vpn] = { atLoad: await caseReq() };
  check(`${vpn} no case media at load`, out.lazy[vpn].atLoad.length === 0, out.lazy[vpn].atLoad);
  for (const id of PROJECTS) {
    const r = res[id] = {};
    await toTile(page, id);
    const y0 = await page.evaluate(() => scrollY);
    const playing0 = await page.evaluate(() => [...document.querySelectorAll('video')].filter(v => !v.paused).length);
    // 1 open (mouse / tap) → correct project
    const tr = await openVia(page, id, touch ? 'tap' : 'mouse');
    r.openMs = await waitState(page, 'open');
    const s1 = await st(page); r.open = s1;
    check(`${vpn} ${id} opens the correct project`, s1.open && s1.project === id, s1.project);
    check(`${vpn} ${id} focus moves into dialog`, s1.focusInDialog, s1.focus);
    check(`${vpn} ${id} page locked (html overflow hidden)`, s1.htmlOverflow === 'hidden', s1.htmlOverflow);
    check(`${vpn} ${id} page media suspended`, s1.suspended && (await page.evaluate(() => [...document.querySelectorAll('video')].every(v => v.paused))), { playingBefore: playing0 });
    r.blocks = await page.evaluate(() => [...document.querySelectorAll('dialog.cs .csb')].map(e => e.className.replace('csb ', '')));
    check(`${vpn} ${id} all template blocks present`, r.blocks.length === 6 && (await page.evaluate(() => !!document.querySelector('dialog.cs .cs__hero img'))), r.blocks);
    check(`${vpn} ${id} no generic portfolio headings`, !(await page.evaluate(() => /\b(Challenge|Process|Results)\b/.test(document.querySelector('dialog.cs').innerText))), null);
    check(`${vpn} ${id} no demo-data disclaimer (D-035)`, await page.evaluate(() => !/Demonstration|demo|placeholder/i.test(document.querySelector('.cmp__note')?.textContent || '')), null);
    await page.screenshot({ path: shotPath(`case-study/${vpn}-${id}-open.jpg`), quality: 80 });
    // 2 independent scroll + background lock (wheel on desktop, touch gesture on phone)
    const yBefore = await page.evaluate(() => scrollY);
    if (touch) {
      await swipe(ctx, page);
    } else { await page.mouse.move(700, 450); for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 120); await sleep(40); } }
    await sleep(600);
    const s2 = await st(page); r.afterScrollGesture = { dialogScrollTop: s2.scrollTop, pageY: s2.scrollY };
    check(`${vpn} ${id} ${touch ? 'touch' : 'wheel'} scrolls the dialog only`, s2.scrollTop > 200 && s2.scrollY === yBefore, r.afterScrollGesture);
    // overscroll at the end must not chain to the page
    await dlgScroll(page, 'end'); await sleep(200);
    if (touch) await swipe(ctx, page); else { for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 200); await sleep(40); } }
    await sleep(500); const s2b = await st(page);
    check(`${vpn} ${id} overscroll at end does not move the page`, s2b.scrollY === yBefore, { pageY: s2b.scrollY, yBefore });
    // 3 middle + end; images inside loaded
    await dlgScroll(page, 'mid'); await sleep(500); await page.screenshot({ path: shotPath(`case-study/${vpn}-${id}-middle.jpg`), quality: 80 });
    await dlgScroll(page, 'end'); await sleep(700); await page.screenshot({ path: shotPath(`case-study/${vpn}-${id}-end.jpg`), quality: 80 });
    r.imagesLoaded = await page.evaluate(() => [...document.querySelectorAll('dialog.cs img')].map(i => i.complete && i.naturalWidth > 0));
    check(`${vpn} ${id} every image rendered`, r.imagesLoaded.every(Boolean), r.imagesLoaded);
    // 4 Tab never leaves the dialog
    const tabs = []; for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); tabs.push(await page.evaluate(() => { const d = document.querySelector('dialog.cs'), a = document.activeElement; return d.contains(a) || a === d || a === document.body; })); }
    check(`${vpn} ${id} Tab stays in dialog`, tabs.every(Boolean), tabs);
    // 5 close from the END with the close button, scroll restored, focus restored
    await page.evaluate(() => document.querySelector('dialog.cs').scrollTop = document.querySelector('dialog.cs').scrollHeight);
    const cb = await page.evaluate(() => { const r = document.querySelector('.cs__close').getBoundingClientRect(); return { x: r.x + 28, y: r.y + 28 }; });
    touch ? await page.touchscreen.tap(cb.x, cb.y) : await page.mouse.click(cb.x, cb.y);
    r.closeMs = await waitState(page, 'closed');
    let s3 = await st(page); r.closedFromEnd = s3;
    check(`${vpn} ${id} close button from end: scroll restored exactly`, s3.scrollY === y0, { before: y0, after: s3.scrollY });
    check(`${vpn} ${id} focus returns to trigger`, s3.focus.includes('pcta'), s3.focus);
    check(`${vpn} ${id} media resumed / page unlocked`, !s3.suspended && s3.htmlOverflow === '', s3);
    check(`${vpn} ${id} trigger visible again`, await page.evaluate(id => getComputedStyle(document.querySelector(`.pcta[data-project="${id}"]`)).visibility === 'visible', id), null);
    // 6 reopen → initial state (top); close from the MIDDLE with Escape
    await openVia(page, id, touch ? 'tap' : 'mouse'); await waitState(page, 'open');
    const s4 = await st(page); check(`${vpn} ${id} reopens in initial state (scrollTop 0)`, s4.scrollTop === 0 && s4.project === id, s4.scrollTop);
    await dlgScroll(page, 'mid'); await page.keyboard.press('Escape'); await waitState(page, 'closed');
    s3 = await st(page); check(`${vpn} ${id} Escape from middle: scroll restored`, s3.scrollY === y0 && !s3.open, { before: y0, after: s3.scrollY });
    // 7 keyboard open (Enter on focused CTA) → close from TOP with the button via keyboard (Enter on close)
    await openVia(page, id, 'keyboard'); await waitState(page, 'open');
    const s5 = await st(page); check(`${vpn} ${id} keyboard Enter opens`, s5.open && s5.project === id, s5.project);
    await page.focus('.cs__close'); await page.keyboard.press('Enter'); await waitState(page, 'closed');
    s3 = await st(page); check(`${vpn} ${id} close from top via keyboard: scroll + focus restored`, s3.scrollY === y0 && s3.focus.includes('pcta'), s3);
    // 8 rapid open/close (×5, Escape 120 ms after opening starts)
    const rapid = [];
    for (let k = 0; k < 5; k++) { await openVia(page, id, touch ? 'tap' : 'mouse'); await sleep(120); await page.keyboard.press('Escape'); rapid.push(await waitState(page, 'closed')); }
    s3 = await st(page);
    check(`${vpn} ${id} rapid open/close settles closed + restored`, rapid.every(t => t >= 0) && !s3.open && s3.scrollY === y0 && !s3.suspended, { rapid, y: s3.scrollY });
    r.rapid = rapid; r.trigger = tr;
  }
  out.lazy[vpn].afterAll = (await caseReq()).length;
  await ctx.close();
}

async function timing(b) {
  // Sample panel y/opacity and close width every ~40 ms through open and close (1440).
  const { ctx, page } = await open(b, '1440x900'); await toTile(page, 'halcyon');
  const sample = () => page.evaluate(() => { const p = document.querySelector('.cs__panel'), c = document.querySelector('.cs__close'), s = document.querySelector('.cs__scrim');
    return { t: Math.round(performance.now()), panelY: Math.round(p.getBoundingClientRect().y), op: +(+getComputedStyle(p).opacity).toFixed(2), scrim: +(+getComputedStyle(s).opacity).toFixed(2), closeW: Math.round(c.getBoundingClientRect().width) }; });
  await openVia(page, 'halcyon'); const o = []; for (let i = 0; i < 30; i++) { o.push(await sample()); await sleep(40); }
  await page.keyboard.press('Escape'); const c = []; for (let i = 0; i < 24; i++) { if (!(await page.evaluate(() => document.querySelector('dialog.cs').open))) { c.push({ closed: true, t: Math.round(await page.evaluate(() => performance.now())) }); break; } c.push(await sample()); await sleep(40); }
  const t0 = o[0].t, settle = o.find(s => s.panelY === 62 && s.op === 1); out.timing = { open: o.map(s => ({ ...s, t: s.t - t0 })), close: c.map(s => ({ ...s, t: s.t - c[0].t })), openSettleMs: settle ? settle.t - t0 : null, closeMs: c[c.length - 1].t - c[0].t };
  check('open settles ≈1 s (reference 0.9–1.1 s)', out.timing.openSettleMs >= 700 && out.timing.openSettleMs <= 1250, out.timing.openSettleMs);
  check('close ≈0.8 s', out.timing.closeMs >= 600 && out.timing.closeMs <= 1100, out.timing.closeMs);
  await ctx.close();
}

async function reduced(b) {
  const { ctx, page } = await open(b, '1440x900', { reducedMotion: 'reduce' }); await toTile(page, 'tidewater');
  await openVia(page, 'tidewater'); await sleep(90);
  const mid = await page.evaluate(() => getComputedStyle(document.querySelector('.cs__panel')).transform);
  const ms = await waitState(page, 'open');
  const bars = await page.evaluate(() => [...document.querySelectorAll('.csb--cmp')].every(e => e.classList.contains('is-in')));
  out.reducedMotion = { transformDuringOpen: mid, openMs: ms, barsStatic: bars };
  check('reduced motion: fade only (no rise), fast', mid === 'none' && ms >= 0 && ms < 450, out.reducedMotion);
  check('reduced motion: comparison bars shown without growth', bars, bars);
  await page.screenshot({ path: shotPath('case-study/1440x900-reduced-motion-open.jpg'), quality: 80 });
  await page.keyboard.press('Escape'); await waitState(page, 'closed'); await ctx.close();
}

(async () => {
  const b = await chromium.launch();
  for (const v of GEO_VPS) await geometry(b, v);
  for (const v of FULL_VPS) await acceptance(b, v);
  await timing(b); await reduced(b);
  await b.close();
  out.summary = { passed: out.checks.filter(c => c.pass).length, failed: out.checks.filter(c => !c.pass).length };
  save('case-study/qa.json', out); console.log(out.summary);
})();
