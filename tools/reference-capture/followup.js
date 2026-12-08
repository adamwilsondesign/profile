// Targeted follow-up captures for questions raised by the first pass.
// Usage: node followup.js <task>
const { chromium } = require('playwright');
const L = require('./lib');
const fs = require('fs');

const TASKS = {
  // History, mobile: open chapter 1 by tapping its pill, then advance with the next arrow through all chapters.
  async historyMobile(browser) {
    const out = {};
    for (const vpn of ['390x844', '768x1024']) {
      const vp = L.VIEWPORTS.find(v => v.name === vpn);
      const ctx = await browser.newContext(L.contextOptions(vp)); const page = await ctx.newPage();
      const { data, shots } = L.outDirs('history');
      await L.load(page, 'https://www.apple.com/ca/apple-watch-ultra-4/');
      const S = 'section.section-product-viewer';
      const sec = await L.docTop(page, S); await L.progressiveScrollTo(page, sec.top); await page.waitForTimeout(1200);
      const comp = await L.docTop(page, `${S} .product-viewer-component`);
      const st = () => page.evaluate((S) => {
        const items = [...document.querySelectorAll(`${S} li.control-item`)].map(li => { const r = li.getBoundingClientRect(); const bg = li.querySelector('.control-item-bg').getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bgw: Math.round(bg.width), bgh: Math.round(bg.height), cls: li.className }; });
        const grp = document.querySelector(`${S} ul.control-group`); const gr = grp.getBoundingClientRect(); const gcs = getComputedStyle(grp);
        const btns = [...document.querySelectorAll(`${S} button`)].filter(b => b.getBoundingClientRect().width > 0 && b.getBoundingClientRect().height > 0 && !b.classList.contains('control-item-open')).map(b => { const r = b.getBoundingClientRect(); return { aria: b.getAttribute('aria-label'), cls: b.className, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), disabled: b.disabled, op: getComputedStyle(b).opacity }; });
        return { scrollY: Math.round(scrollY), group: { x: Math.round(gr.x), y: Math.round(gr.y), w: Math.round(gr.width), h: Math.round(gr.height), transform: gcs.transform, overflowX: gcs.overflowX, scrollLeft: grp.scrollLeft, parentScrollLeft: grp.parentElement.scrollLeft }, items, btns };
      }, S);
      const r = { viewport: vp, component: comp, initial: await st(), steps: [] };
      await page.evaluate(y => scrollTo(0, y), Math.round(comp.top - 60)); await page.waitForTimeout(800);
      r.atComponent = await st();
      await page.screenshot({ path: `${shots}/${vpn}-fu-00-landing.jpg`, type: 'jpeg', quality: 72 });
      // tap first pill via its own coordinates (no auto-scrolling)
      const b0 = await page.$eval(`${S} button.control-item-open`, b => { const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      await page.mouse.click(b0.x, b0.y); await page.waitForTimeout(1500);
      r.steps.push(await st()); await page.screenshot({ path: `${shots}/${vpn}-fu-01.jpg`, type: 'jpeg', quality: 72 });
      for (let i = 2; i <= 8; i++) {
        const nx = await page.evaluate((S) => { const b = [...document.querySelectorAll(`${S} .paddlenav-next, ${S} .control-item-nav button[class*=next]`)].find(b => b.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, disabled: b.disabled }; }, S);
        if (!nx) { r.steps.push({ note: 'no visible next button' }); break; }
        await page.mouse.click(nx.x, nx.y); await page.waitForTimeout(1500);
        const s = await st(); s.clickedNext = nx; r.steps.push(s);
        await page.screenshot({ path: `${shots}/${vpn}-fu-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 72 });
      }
      // close
      const cl = await page.evaluate((S) => { const b = document.querySelector(`${S} .close-button`); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width }; }, S);
      if (cl.w > 0) { await page.mouse.click(cl.x, cl.y); await page.waitForTimeout(1500); r.afterClose = await st(); await page.screenshot({ path: `${shots}/${vpn}-fu-closed.jpg`, type: 'jpeg', quality: 72 }); }
      // horizontal swipe of the pill row in landing state
      r.swipe = await page.evaluate(async (S) => { const g = document.querySelector(`${S} ul.control-group`); const sc = [g, g.parentElement, g.parentElement.parentElement].find(e => e.scrollWidth > e.clientWidth + 2); if (!sc) return { scrollable: false }; sc.scrollLeft = 200; await new Promise(r => setTimeout(r, 400)); return { scrollable: true, cls: sc.className, scrollWidth: sc.scrollWidth, clientWidth: sc.clientWidth, scrollLeft: sc.scrollLeft, snap: getComputedStyle(sc).scrollSnapType }; }, S);
      out[vpn] = r; await ctx.close();
    }
    L.save(L.outDirs('history').data, 'followup-mobile-chapters.json', out);
  },
  // Hero at 768 and 900 wide without touch emulation: is the stacked layout width- or touch-driven?
  async heroBreakpoint(browser) {
    const out = {};
    for (const [w, h, mobile] of [[768, 1024, false], [900, 1024, false], [1068, 800, false], [1069, 800, false], [734, 900, false], [735, 900, false]]) {
      const ctx = await browser.newContext(L.contextOptions({ width: w, height: h, mobile })); const page = await ctx.newPage();
      await L.load(page, 'https://www.apple.com/apple-vision-pro/');
      const sec = await L.docTop(page, '.subsection-entertainment'); await L.progressiveScrollTo(page, sec.top);
      out[`${w}x${h}${mobile ? '-touch' : ''}`] = await L.measure(page, { headline: '.subsection-entertainment .section-headline', sticky: '.subsection-entertainment .sticky-element', video: '#entertainment-video' });
      await ctx.close();
    }
    L.save(L.outDirs('hero').data, 'followup-breakpoints.json', out);
  },
};
TASKS.bookPlayback = async (browser) => {
  const out = {};
  for (const vpn of ['1440x900', '390x844']) {
    const vp = L.VIEWPORTS.find(v => v.name === vpn);
    const ctx = await browser.newContext(L.contextOptions(vp)); const page = await ctx.newPage();
    await L.load(page, 'https://www.apple.com/ca/iphone-duo/');
    const lay = await L.docTop(page, 'section#versatility .media-type-layout');
    const P = { media: 'section#versatility .versatility-hero-video', video: '#versatility-hero-video', ui: 'section#versatility .versatility-hero-video .inline-media-ui' };
    await L.progressiveScrollTo(page, lay.top - vp.height * 2);
    const r = { approach: [], hold: [], leaveDown: [], back: [], hold2: [] };
    const t0 = Date.now(); const pr = async () => { const p = await L.probe(page, P); p.ms = Date.now() - t0; return p; };
    for (let y = lay.top - vp.height * 2; y <= lay.top + 100; y += 30) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(100); r.approach.push(await pr()); }
    for (let i = 0; i < 25; i++) { await page.waitForTimeout(200); r.hold.push(await pr()); }
    r.uiAtEnd = await L.measure(page, { ui: P.ui, btn: 'section#versatility .versatility-hero-video button' });
    for (let y = lay.top + 100; y <= lay.top + vp.height * 2.5; y += 60) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(80); r.leaveDown.push(await pr()); }
    await page.waitForTimeout(1500);
    for (let y = lay.top + vp.height * 2.5; y >= lay.top; y -= 30) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(100); r.back.push(await pr()); }
    for (let i = 0; i < 25; i++) { await page.waitForTimeout(200); r.hold2.push(await pr()); }
    // replay via control if one exists
    const b = await page.$('section#versatility .versatility-hero-video button');
    if (b) { await b.click({ timeout: 4000 }).catch(e => r.btnErr = e.message); r.afterBtn = []; for (let i = 0; i < 12; i++) { await page.waitForTimeout(200); r.afterBtn.push(await pr()); } }
    out[vpn] = r; await ctx.close();
  }
  L.save(L.outDirs('book').data, 'followup-playback.json', out);
};

TASKS.projectsModalPanel = async (browser) => {
  const out = {};
  for (const vpn of ['1920x1080', '1440x900', '1024x768', '768x1024', '390x844']) {
    const vp = L.VIEWPORTS.find(v => v.name === vpn);
    const ctx = await browser.newContext(L.contextOptions(vp)); const page = await ctx.newPage();
    await L.load(page, 'https://www.apple.com/ca/ipad-pro/');
    const sec = await L.docTop(page, 'section.subsection-chip'); await L.progressiveScrollTo(page, sec.top + 300); await page.waitForTimeout(800);
    const before = await page.evaluate(() => scrollY);
    const trig = await page.$eval('#aap-chip button', b => { const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height, top: r.y }; });
    await page.mouse.click(trig.x, trig.y);
    const tl = []; const t0 = Date.now();
    for (let i = 0; i < 14; i++) { await page.waitForTimeout(80); tl.push(await page.evaluate(() => { const sc = document.querySelector('.modal-scrim.modal-open, .modal-l2'); if (!sc) return null; const kids = [...sc.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 300 && r.height > 300 && parseFloat(getComputedStyle(e).borderTopLeftRadius) > 0; }); const k = kids[0]; if (!k) return { scrimOp: getComputedStyle(sc).opacity }; const r = k.getBoundingClientRect(); const cs = getComputedStyle(k); return { scrimOp: getComputedStyle(sc).opacity, y: Math.round(r.y), x: Math.round(r.x), w: Math.round(r.width), op: cs.opacity, tf: cs.transform }; })); tl[tl.length - 1] && (tl[tl.length - 1].ms = Date.now() - t0); }
    await page.waitForTimeout(800);
    const info = await page.evaluate(() => {
      const sc = document.querySelector('.modal-scrim.modal-open, .modal-l2');
      const all = [...sc.querySelectorAll('*')];
      const pick = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { tag: e.tagName, cls: (typeof e.className === 'string' ? e.className : '').slice(0, 90), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), radius: cs.borderRadius, bg: cs.backgroundColor, pos: cs.position, overflowY: cs.overflowY, pad: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join(' '), backdrop: cs.backdropFilter, maxW: cs.maxWidth }; };
      const panels = all.filter(e => { const r = e.getBoundingClientRect(); return r.width > 300 && r.height > 300 && (parseFloat(getComputedStyle(e).borderTopLeftRadius) > 0 || getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)'); }).slice(0, 6).map(pick);
      const scs = getComputedStyle(sc);
      const text = all.filter(e => /^H[1-4]$/.test(e.tagName) || (e.tagName === 'P' && e.innerText.length > 60)).filter(e => e.getBoundingClientRect().height > 0).slice(0, 8).map(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { tag: e.tagName, t: e.innerText.slice(0, 50), x: Math.round(r.x), w: Math.round(r.width), fs: cs.fontSize, lh: cs.lineHeight, fw: cs.fontWeight, ls: cs.letterSpacing, color: cs.color, align: cs.textAlign }; });
      const close = [...document.querySelectorAll('button')].filter(b => /close/i.test(b.className + (b.getAttribute('aria-label') || '')) && b.getBoundingClientRect().width > 0 && b.getBoundingClientRect().y > -10 && b.getBoundingClientRect().y < innerHeight).map(pick);
      const focus = document.activeElement ? (document.activeElement.getAttribute('aria-label') || document.activeElement.className) : null;
      return { scrim: { bg: scs.backgroundColor, backdrop: scs.backdropFilter, z: scs.zIndex, sh: sc.scrollHeight, ch: sc.clientHeight }, panels, text, close, focus, role: sc.getAttribute('role') || (sc.querySelector('[role=dialog]') || {}).getAttribute?.('role'), ariaModal: !!sc.querySelector('[aria-modal=true]') || sc.getAttribute('aria-modal') };
    });
    // Tab cycling: is focus trapped?
    const tabs = []; for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); tabs.push(await page.evaluate(() => { const a = document.activeElement; const sc = document.querySelector('.modal-scrim.modal-open, .modal-l2'); return { inModal: !!(sc && sc.contains(a)), label: (a.getAttribute('aria-label') || a.innerText || a.className || a.tagName).slice(0, 40) }; })); }
    // click close button and time the close
    const cb = await page.$('.aap-l2-close, .modal-close-button, button[class*=close]:not(.ac-ls-close)');
    let closeTl = [];
    if (cb) { await cb.click({ timeout: 4000 }).catch(() => {}); for (let i = 0; i < 10; i++) { await page.waitForTimeout(80); closeTl.push(await page.evaluate(() => { const sc = document.querySelector('.modal-l2'); return sc ? { cls: sc.className.slice(0, 60), op: getComputedStyle(sc).opacity, disp: getComputedStyle(sc).display } : null; })); } }
    const after = await page.evaluate(() => ({ scrollY, htmlOverflow: getComputedStyle(document.documentElement).overflow, focus: document.activeElement && (document.activeElement.getAttribute('aria-label') || document.activeElement.className) }));
    out[vpn] = { scrollBefore: before, trigger: trig, openTimeline: tl, info, tabs, closeTimeline: closeTl, after };
    await ctx.close();
  }
  L.save(L.outDirs('projects').data, 'followup-modal.json', out);
};
TASKS.sidequestsPause = async (browser) => {
  const out = {};
  for (const vpn of ['1440x900', '390x844']) {
    const vp = L.VIEWPORTS.find(v => v.name === vpn);
    const ctx = await browser.newContext(L.contextOptions(vp)); const page = await ctx.newPage();
    await L.load(page, 'https://www.apple.com/ca/macbook-neo/');
    const S = 'section.section-highlights';
    const sec = await L.docTop(page, S); await L.progressiveScrollTo(page, sec.top); 
    const samp = () => page.evaluate((S) => { const g = document.querySelector(`${S} .media-gallery`); const dots = [...document.querySelectorAll('#aap-media-card-gallery li.dotnav-item')]; const cur = dots.findIndex(d => d.classList.contains('current')); const b = document.querySelector('#aap-media-card-gallery .play-pause-button'); const vids = [...document.querySelectorAll(`${S} video`)].map(v => ({ ct: Math.round(v.currentTime * 10) / 10, p: v.paused })); const cards = [...document.querySelectorAll(`${S} li.card-container`)].map(c => { const r = c.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.width)]; }); return { t: Date.now(), cur, sl: Math.round(g.scrollLeft), btn: b.getAttribute('aria-label'), vids, cards: cards.slice(0, 3) }; }, S);
    const r = { start: [] };
    for (let i = 0; i < 8; i++) { await page.waitForTimeout(500); r.start.push(await samp()); }
    await page.click('#aap-media-card-gallery .play-pause-button'); r.pausedAt = await samp();
    r.whilePaused = []; for (let i = 0; i < 10; i++) { await page.waitForTimeout(1000); r.whilePaused.push(await samp()); }
    await page.click('#aap-media-card-gallery .play-pause-button'); r.resumedAt = await samp();
    r.afterResume = []; for (let i = 0; i < 10; i++) { await page.waitForTimeout(1000); r.afterResume.push(await samp()); }
    // leave section and return: autoplay state?
    await L.progressiveScrollTo(page, sec.top + 3000); await page.waitForTimeout(2000); r.offscreen = await samp();
    await L.progressiveScrollTo(page, sec.top); await page.waitForTimeout(2000); r.returned = await samp();
    // touch/native swipe: is the scroller user-scrollable?
    r.scroller = await page.evaluate((S) => { const g = document.querySelector(`${S} .media-gallery`); const cs = getComputedStyle(g); return { overflowX: cs.overflowX, snap: cs.scrollSnapType, touchAction: cs.touchAction, cls: g.parentElement.className }; }, S);
    out[vpn] = r; await ctx.close();
  }
  L.save(L.outDirs('sidequests').data, 'followup-pause.json', out);
};
(async () => { const b = await chromium.launch(); await TASKS[process.argv[2]](b); await b.close(); console.log('done', process.argv[2]); })();
