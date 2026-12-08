// Stage 09 QA — History.
const { chromium, open, save, shotPath } = require('./lib');
const state = p => p.evaluate(() => { const s = document.getElementById('history'); const st = s.querySelector('.history__stage').getBoundingClientRect();
  const r = e => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y - st.top), w: Math.round(b.width), h: Math.round(b.height) }; };
  const list = s.querySelector('.history__list'); const openItems = [...s.querySelectorAll('.history__item.is-open')].map(li => +li.dataset.index);
  const visCards = [...s.querySelectorAll('.history__card')].filter(c => getComputedStyle(c).visibility === 'visible').length;
  const active = [...s.querySelectorAll('.history__figure.is-active')].map(f => +f.dataset.index);
  const vids = [...s.querySelectorAll('.history__figure video')].map(v => ({ i: +v.closest('figure').dataset.index, paused: v.paused, src: !!v.currentSrc }));
  return { state: s.dataset.state, openItems, visCards, active, vids, stage: r(s.querySelector('.history__stage')), list: r(list), listCentreOffset: Math.round(list.getBoundingClientRect().top + list.getBoundingClientRect().height / 2 - (st.top + st.height / 2)),
    items: [...s.querySelectorAll('.history__item')].map(r), chev: [...s.querySelectorAll('.history__chev')].map(b => ({ ...r(b), disabled: b.disabled })), close: r(s.querySelector('.history__close')),
    paddles: [...s.querySelectorAll('.history__paddle')].map(b => ({ ...r(b), disabled: b.disabled })), focus: document.activeElement && (document.activeElement.id || document.activeElement.className),
    trackLeft: Math.round(s.querySelector('.history__track').scrollLeft), docOverflowX: document.documentElement.scrollWidth - innerWidth }; });
// Raw pointer click: Playwright's page.click() runs scrollIntoViewIfNeeded, which moves the page on the small layout (harness artifact).
const tap = async (p, sel) => { const bb = await p.locator(sel).first().boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); };
const toStage = p => p.evaluate(() => { const s = document.querySelector('.history__stage'); scrollTo(0, s.getBoundingClientRect().top + scrollY - (innerHeight - s.offsetHeight) / 2); });
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const name of ['1440x900', '1024x768', '768x1024', '390x844']) {
    const { ctx, page } = await open(b, name); await toStage(page); await page.waitForTimeout(800);
    const small = name === '390x844'; const r = { landing: await state(page), chapters: [] };
    await page.screenshot({ path: shotPath(`history/${name}-landing.jpg`), type: 'jpeg', quality: 82 });
    if (small) await page.click('.history__row-pill[data-index="0"]'); else await page.click('#history-pill-0');
    for (let i = 0; i < 7; i++) {
      await page.waitForTimeout(1200); const s = await state(page); r.chapters.push(s);
      await page.screenshot({ path: shotPath(`history/${name}-chapter-${i + 1}.jpg`), type: 'jpeg', quality: 82 });
      if (i < 6) await page.click(small ? '.history__paddle[data-dir="1"]' : '.history__chev[data-dir="1"]');
    }
    r.nextDisabledAtEnd = (small ? r.chapters[6].paddles[1] : r.chapters[6].chev[1]).disabled;
    r.prevDisabledAtStart = (small ? r.chapters[0].paddles[0] : r.chapters[0].chev[0]).disabled;
    await tap(page, '.history__close'); await page.waitForTimeout(900); r.afterClose = await state(page);
    await page.screenshot({ path: shotPath(`history/${name}-after-close.jpg`), type: 'jpeg', quality: 82 });
    out[name] = r; await ctx.close();
  }
  const t = {};
  { const { ctx, page } = await open(b, '1440x900'); await toStage(page); await page.waitForTimeout(600);
    // non-adjacent jump + revisit
    await page.click('#history-pill-1'); await page.waitForTimeout(300); await page.click('#history-pill-5'); await page.waitForTimeout(1200); t.jump2to6 = await state(page);
    await page.screenshot({ path: shotPath('history/1440x900-jump-2-to-6.jpg'), type: 'jpeg', quality: 82 });
    await page.click('#history-pill-1'); await page.waitForTimeout(1200); t.revisit2 = await state(page);
    // rapid selection: last click wins, never two cards
    for (const i of [0, 3, 6, 2, 4]) { await page.click(`#history-pill-${i}`, { force: true }).catch(() => {}); await page.waitForTimeout(40); }
    const mid = await state(page); await page.waitForTimeout(1200); t.rapid = { mid: { open: mid.openItems, visCards: mid.visCards }, final: await state(page) };
    // close from each chapter
    t.closeFromEach = []; for (let i = 0; i < 7; i++) { await page.click(`#history-pill-${i}`); await page.waitForTimeout(700); await tap(page, '.history__close'); await page.waitForTimeout(700); const s = await state(page); t.closeFromEach.push({ i, state: s.state, active: s.active, focus: s.focus }); }
    // keyboard: focus pill 3, Enter, ArrowDown on list, Escape
    await page.focus('#history-pill-2'); await page.keyboard.press('Enter'); await page.waitForTimeout(900); const k1 = await state(page);
    await page.keyboard.press('Escape'); await page.waitForTimeout(700); const k2 = await state(page);
    await page.keyboard.press('ArrowDown'); const k3 = await page.evaluate(() => document.activeElement.id);
    t.keyboard = { enterOpens: k1.openItems, focusAfterOpen: k1.focus, escapeCloses: k2.state, focusAfterEscape: k2.focus, arrowMovesTo: k3 };
    // resize while active
    await page.click('#history-pill-4'); await page.waitForTimeout(800); await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(900);
    const rs1 = await state(page); await page.screenshot({ path: shotPath('history/resize-1440-to-390-chapter5.jpg'), type: 'jpeg', quality: 82 });
    await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(900); const rs2 = await state(page);
    t.resize = { at390: { state: rs1.state, active: rs1.active, trackLeft: rs1.trackLeft }, back1440: { state: rs2.state, open: rs2.openItems, visCards: rs2.visCards } };
    await ctx.close(); }
  { const { ctx, page } = await open(b, '390x844'); await toStage(page); await page.waitForTimeout(600);
    await page.click('.history__row-pill[data-index="2"]'); await page.waitForTimeout(900); const a = await state(page);
    await page.evaluate(() => document.querySelector('.history__track').scrollBy({ left: 320 * 2, behavior: 'instant' })); await page.waitForTimeout(900); const sw = await state(page);
    await page.screenshot({ path: shotPath('history/390x844-swiped-to-5.jpg'), type: 'jpeg', quality: 82 });
    await tap(page, '.history__close'); await page.waitForTimeout(700); const cl = await state(page);
    const rowLeft = await page.evaluate(() => document.querySelector('.history__row').scrollLeft);
    // sticky row range
    const stageTop = await page.evaluate(() => document.querySelector('.history__stage').getBoundingClientRect().top + scrollY); const ys = [];
    for (let y = stageTop - 844; y <= stageTop + 700; y += 20) { await page.evaluate(v => scrollTo(0, v), y); ys.push(await page.evaluate(() => Math.round(document.querySelector('.history__row-wrap').getBoundingClientRect().top))); }
    const pinned = ys.map((v, i) => [i, v]).filter(([i, v]) => i > 0 && v === ys[i - 1]).length * 20;
    t.mobile = { openedFromRow: a.openItems.length === 0 ? a.active : a.active, afterSwipe: sw.active, closeState: cl.state, rowScrolledToLast: rowLeft, stickyPinnedPx: pinned }; await ctx.close(); }
  { const { ctx, page } = await open(b, '1440x900', { reducedMotion: 'reduce' }); await toStage(page); await page.click('#history-pill-3'); await page.waitForTimeout(150); t.reducedMotion = { state: (await state(page)).openItems }; await page.screenshot({ path: shotPath('history/1440x900-reduced-motion.jpg'), type: 'jpeg', quality: 82 }); await ctx.close(); }
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.route('**/media/history/ch4*', r => r.abort()); await ctx.route('**/media/history/ch5*', r => r.abort()); const page = await ctx.newPage();
    await page.goto(process.env.QA_BASE || 'http://127.0.0.1:4173/'); await toStage(page); await page.click('#history-pill-3'); await page.waitForTimeout(1200);
    const f4 = await page.evaluate(() => document.querySelector('.history__figure[data-index="3"]').dataset.mediaFailed); await page.screenshot({ path: shotPath('history/1440x900-failed-media-ch4.jpg'), type: 'jpeg', quality: 82 });
    await page.click('.history__chev[data-dir="1"]'); await page.waitForTimeout(1500); const f5 = await page.evaluate(() => document.querySelector('.history__figure[data-index="4"]').dataset.mediaFailed);
    t.failedMedia = { imageChapter4: f4, videoChapter5: f5, uiStillWorks: (await state(page)).openItems }; await ctx.close(); }
  out.tests = t; save('history/qa.json', out);
  const brief = {}; for (const k of ['1440x900', '1024x768', '768x1024', '390x844']) brief[k] = { landingList: out[k].landing.list, landingItems: out[k].landing.items.slice(0, 2), ch1: out[k].chapters[0].items[0], ch1Centre: out[k].chapters[0].listCentreOffset, ch7Centre: out[k].chapters[6].listCentreOffset, chev: out[k].chapters[3].chev, close: out[k].chapters[3].close, paddles: out[k].chapters[3].paddles, prevDisabledAtStart: out[k].prevDisabledAtStart, nextDisabledAtEnd: out[k].nextDisabledAtEnd, activeSeq: out[k].chapters.map(c => c.active[0]), visCards: out[k].chapters.map(c => c.visCards), afterClose: out[k].afterClose.state, overflow: out[k].landing.docOverflowX };
  console.log(JSON.stringify({ brief, tests: t }, null, 1)); await b.close();
})();
