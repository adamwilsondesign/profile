// Usage: node capture.js <sectionKey> [viewportName ...]
// Captures geometry, styles, scroll traces and interaction states for one reference section.
const { chromium } = require('playwright');
const L = require('./lib');

const TRACE_VPS = ['1440x900', '390x844'];
const INTERACT_VPS = ['1440x900', '1024x768', '390x844'];

const SECTIONS = {
  hero: {
    url: 'https://www.apple.com/apple-vision-pro/', root: '.subsection-entertainment',
    keys: { root: '.subsection-entertainment', eyebrow: '.subsection-entertainment .section-eyebrow', headline: '.subsection-entertainment .section-headline', scrollContainer: '.subsection-entertainment .scroll-container', sticky: '.subsection-entertainment .sticky-element', videoContainer: '.subsection-entertainment .sticky-element .video-container', video: '#entertainment-video', startframe: '.subsection-entertainment .sticky-element picture.start-frame img', playBtn: '.subsection-entertainment .sticky-element .play-pause-button', attribution: '.subsection-entertainment .video-attribution-wrapper', portalContent: '.subsection-entertainment .portal-content', body: '.subsection-entertainment .portal-copy p', drawerGallery: '#entertainment-gallery', galleryItem: '#entertainment-gallery li.gallery-item', paddle: '#entertainment-gallery .paddlenav button', section: 'section.section-experiences' },
    trace: { headline: '.subsection-entertainment .headline-lockup', sticky: '.subsection-entertainment .sticky-element', videoContainer: '.subsection-entertainment .sticky-element .video-container', videoWrapper: '.subsection-entertainment .sticky-element .video-wrapper', video: '#entertainment-video', playBtn: '.subsection-entertainment .sticky-element .inline-media-ui', attribution: '.subsection-entertainment .video-attribution-wrapper', body: '.subsection-entertainment .portal-copy p', gallery: '#entertainment-gallery' },
    traceRange: { before: 1.2, after: 0.4 },
  },
  information: {
    url: 'https://www.apple.com/apple-homeview/', root: 'section.section-experiences-intro',
    keys: { root: 'section.section-experiences-intro', headline: 'section.section-experiences-intro h2', headlineSpan: 'section.section-experiences-intro .ric-type-lockup-headline', mediaBlock: 'section.section-experiences-intro .media-type-layout-media', stack: 'section.section-experiences-intro .video-element-stack', video: '#experiences-video', mediaUi: 'section.section-experiences-intro .inline-media-ui', playBtn: 'section.section-experiences-intro .play-pause-button', copyWrap: 'section.section-experiences-intro .type-lockup-body .ric-type-lockup-copy', copy: 'section.section-experiences-intro .type-lockup-body p' },
    trace: { headline: 'section.section-experiences-intro h2', stack: 'section.section-experiences-intro .video-element-stack', video: '#experiences-video', playBtn: 'section.section-experiences-intro .inline-media-ui', copy: 'section.section-experiences-intro .type-lockup-body .ric-type-lockup-copy' },
    traceRange: { before: 1.0, after: 0.6 },
    interact: async (page, ctx) => {
      const r = { timeline: [] };
      await L.progressiveScrollTo(page, ctx.secTop - 60); await page.waitForTimeout(500);
      // sample the playback timeline: frames every 0.5s over ~10s
      for (let i = 0; i < 20; i++) {
        r.timeline.push(await L.probe(page, { video: '#experiences-video', playBtn: 'section.section-experiences-intro .play-pause-button' }));
        if (i % 2 === 0) await L.shot(page, `${ctx.shots}/${ctx.vp}-playback-${String(i).padStart(2, '0')}.jpg`, { clip: await ctx.clipOf('section.section-experiences-intro .media-type-layout-media') });
        await page.waitForTimeout(500);
      }
      r.btnBefore = await L.measure(page, { btn: 'section.section-experiences-intro .play-pause-button', ui: 'section.section-experiences-intro .inline-media-ui' });
      await page.click('section.section-experiences-intro .play-pause-button').catch(e => r.clickErr = e.message);
      await page.waitForTimeout(1200);
      r.afterPause = await L.measure(page, { video: '#experiences-video', btn: 'section.section-experiences-intro .play-pause-button' });
      await L.shot(page, `${ctx.shots}/${ctx.vp}-paused.jpg`);
      // scroll away and back: does the manual pause persist?
      await L.progressiveScrollTo(page, ctx.secTop + 2500); await page.waitForTimeout(800);
      await L.progressiveScrollTo(page, ctx.secTop - 60); await page.waitForTimeout(1500);
      r.afterReturnFromPause = await L.measure(page, { video: '#experiences-video', btn: 'section.section-experiences-intro .play-pause-button' });
      await page.click('section.section-experiences-intro .play-pause-button').catch(() => {});
      await page.waitForTimeout(1000);
      r.afterResume = await L.measure(page, { video: '#experiences-video', btn: 'section.section-experiences-intro .play-pause-button' });
      // video end behaviour: wait past duration
      await page.waitForTimeout(9000);
      r.afterFullCycle = await L.measure(page, { video: '#experiences-video', btn: 'section.section-experiences-intro .play-pause-button' });
      return r;
    },
  },
  history: {
    url: 'https://www.apple.com/ca/apple-watch-ultra-4/', root: 'section.section-product-viewer',
    keys: { root: 'section.section-product-viewer', header: 'section.section-product-viewer h2', component: 'section.section-product-viewer .product-viewer-component', landing: 'section.section-product-viewer .product-viewer-landing-fallback img', controls: 'section.section-product-viewer .controls', items: 'section.section-product-viewer li.control-item', itemBg: 'section.section-product-viewer li.control-item .control-item-bg', itemLabel: 'section.section-product-viewer li.control-item .control-item-label', colornav: 'section.section-product-viewer .colornav-item' },
    traceRange: { before: 1.0, after: 0.2 },
    trace: { header: 'section.section-product-viewer h2', component: 'section.section-product-viewer .product-viewer-component', controls: 'section.section-product-viewer .controls' },
    interact: async (page, ctx) => {
      const S = 'section.section-product-viewer';
      const r = { states: [] };
      await L.progressiveScrollTo(page, ctx.secTop); await page.waitForTimeout(600);
      const n = await page.$$eval(`${S} li.control-item`, e => e.length); r.itemCount = n;
      for (let i = 0; i < n; i++) {
        const btn = (await page.$$(`${S} button.control-item-open`))[i];
        const t0 = Date.now();
        await btn.click({ timeout: 5000 }).catch(e => r['clickErr' + i] = e.message);
        await page.waitForTimeout(250);
        const mid = await L.measure(page, { item: `${S} li.control-item:nth-child(${i + 1})`, bg: `${S} li.control-item:nth-child(${i + 1}) .control-item-bg` });
        await page.waitForTimeout(1400);
        const m = await L.measure(page, {
          items: `${S} li.control-item`, openItemBg: `${S} li.control-item:nth-child(${i + 1}) .control-item-bg`, openContent: `${S} li.control-item:nth-child(${i + 1}) .control-item-content-inner`, openBody: `${S} li.control-item:nth-child(${i + 1}) p`,
          visibleMedia: `${S} .product-viewer-media:not([style*="display: none"])`, mediaImg: `${S} .product-viewer-media img`, mediaVideo: `${S} .product-viewer-media video`, mediaUiBtn: `${S} .product-viewer-media .play-pause-button`,
          paddlePrev: `${S} li.control-item:nth-child(${i + 1}) .paddlenav-prev, ${S} .paddlenav-container .paddlenav-prev`, paddleNext: `${S} li.control-item:nth-child(${i + 1}) .paddlenav-next, ${S} .paddlenav-container .paddlenav-next`, close: `${S} .close-button`, colornav: `${S} .colornav-item`,
        });
        r.states.push({ index: i, at250ms: mid, settled: m, ms: Date.now() - t0 });
        await L.shot(page, `${ctx.shots}/${ctx.vp}-chapter-${i + 1}.jpg`);
      }
      // paddle next from last / prev behaviour
      const nextBtn = await page.$(`${S} .paddlenav-next`);
      if (nextBtn) { await nextBtn.click({ timeout: 3000 }).catch(e => r.nextErr = e.message); await page.waitForTimeout(1200); r.afterNextFromLast = await L.measure(page, { items: `${S} li.control-item`, paddle: `${S} .paddlenav-button` }); }
      const close = await page.$(`${S} .close-button`);
      if (close) { await close.click({ timeout: 3000 }).catch(e => r.closeErr = e.message); await page.waitForTimeout(1500); r.afterClose = await L.measure(page, { items: `${S} li.control-item`, close: `${S} .close-button` }); await L.shot(page, `${ctx.shots}/${ctx.vp}-after-close.jpg`); }
      // keyboard: focus first button + Enter
      await page.focus(`${S} button.control-item-open`).catch(() => {});
      await page.keyboard.press('Enter'); await page.waitForTimeout(1200);
      r.keyboardEnter = await L.measure(page, { items: `${S} li.control-item`, active: ':focus' });
      await page.keyboard.press('Escape'); await page.waitForTimeout(1200);
      r.afterEscape = await L.measure(page, { items: `${S} li.control-item`, active: ':focus' });
      return r;
    },
  },
  projects: {
    url: 'https://www.apple.com/ca/ipad-pro/', root: 'section.subsection-chip',
    keys: { root: 'section.subsection-chip', themes: 'section.section-themes', themeSubsections: 'section.section-themes > section, section.section-themes > div', headlineLarge: 'section.subsection-chip .chip-copy h3', headlineSmall: 'section.subsection-chip > div > h3.small-show', hero: 'section.subsection-chip .chip-hero', video: '#chip-video', copy: 'section.subsection-chip .subsection-copy p', touts: 'section.subsection-chip .subsection-touts > div', stat: 'section.subsection-chip figure.stat strong', aapContainer: 'section.subsection-chip .all-access-pass__container', aap: '#aap-chip', aapBtn: '#aap-chip button', aapText: '#aap-chip .aap-base__text', aapIcon: '#aap-chip .aap-base__icon' },
    trace: { hero: 'section.subsection-chip .chip-hero', video: '#chip-video', headline: 'section.subsection-chip .chip-copy h3', aap: '#aap-chip', copy: 'section.subsection-chip .subsection-copy' },
    traceRange: { before: 1.0, after: 0.3 },
    interact: async (page, ctx) => {
      const r = {};
      await L.progressiveScrollTo(page, ctx.secTop + 200); await page.waitForTimeout(800);
      const before = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed').length);
      await page.click('#aap-chip button', { timeout: 5000 }).catch(e => r.clickErr = e.message);
      const t = [];
      for (let i = 0; i < 8; i++) { await page.waitForTimeout(150); t.push(await page.evaluate(() => { const d = document.querySelector('[role=dialog], .modal-overlay, .modal'); if (!d) return null; const r = d.getBoundingClientRect(); const cs = getComputedStyle(d); return { cls: d.className, t: Math.round(r.top), h: Math.round(r.height), op: cs.opacity, tf: cs.transform }; })); if (i === 1) await L.shot(page, `${ctx.shots}/${ctx.vp}-modal-opening.jpg`); }
      r.openTimeline = t;
      await page.waitForTimeout(800);
      r.modal = await page.evaluate(() => {
        const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
        const cands = [...document.querySelectorAll('[role=dialog], [aria-modal=true], .modal, [class*="modal"], [class*="overlay"]')].filter(vis);
        const desc = cands.slice(0, 8).map(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { tag: e.tagName, id: e.id, cls: typeof e.className === 'string' ? e.className.slice(0, 160) : '', role: e.getAttribute('role'), aria: e.getAttribute('aria-label'), rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], pos: cs.position, bg: cs.backgroundColor, radius: cs.borderRadius, overflowY: cs.overflowY, scrollH: e.scrollHeight, clientH: e.clientHeight, z: cs.zIndex }; });
        const heads = [...document.querySelectorAll('[role=dialog] h1, [role=dialog] h2, [role=dialog] h3, [role=dialog] h4, [aria-modal=true] h2, [aria-modal=true] h3, .modal h2, .modal h3')].filter(vis).slice(0, 40).map(h => { const r = h.getBoundingClientRect(); const cs = getComputedStyle(h); return { tag: h.tagName, text: h.innerText.trim().replace(/\s+/g, ' ').slice(0, 120), x: Math.round(r.x), w: Math.round(r.width), fs: cs.fontSize, fw: cs.fontWeight, lh: cs.lineHeight, color: cs.color }; });
        const closeBtns = [...document.querySelectorAll('button')].filter(b => vis(b) && /close/i.test((b.getAttribute('aria-label') || '') + b.className)).map(b => { const r = b.getBoundingClientRect(); const cs = getComputedStyle(b); return { aria: b.getAttribute('aria-label'), cls: b.className, rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], pos: cs.position, bg: cs.backgroundColor, radius: cs.borderRadius }; });
        const media = [...document.querySelectorAll('[role=dialog] img, [role=dialog] video, .modal img, .modal video')].filter(vis).slice(0, 30).map(m => { const r = m.getBoundingClientRect(); return { tag: m.tagName, src: (m.currentSrc || '').split('/').pop(), rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], radius: getComputedStyle(m.parentElement).borderRadius }; });
        const paras = [...document.querySelectorAll('[role=dialog] p, .modal p')].filter(vis).slice(0, 6).map(p => { const r = p.getBoundingClientRect(); const cs = getComputedStyle(p); return { text: p.innerText.slice(0, 100), x: Math.round(r.x), w: Math.round(r.width), fs: cs.fontSize, lh: cs.lineHeight, color: cs.color, fw: cs.fontWeight }; });
        return { cands: desc, heads, closeBtns, media, paras, bodyOverflow: getComputedStyle(document.body).overflow, htmlOverflow: getComputedStyle(document.documentElement).overflow, scrollY };
      });
      r.fixedBefore = before;
      await L.shot(page, `${ctx.shots}/${ctx.vp}-modal-top.jpg`);
      // scroll the modal's scroll container
      const scroller = await page.evaluateHandle(() => { const all = [...document.querySelectorAll('[role=dialog] *, [role=dialog], .modal, .modal *')]; return all.find(e => { const cs = getComputedStyle(e); return /(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 50; }) || null; });
      const has = await page.evaluate(s => !!s, scroller);
      r.modalScroll = [];
      if (has) {
        r.scrollerInfo = await page.evaluate(s => ({ cls: s.className, sh: s.scrollHeight, ch: s.clientHeight }), scroller);
        const sh = r.scrollerInfo.sh; const steps = 8;
        for (let i = 1; i <= steps; i++) { await page.evaluate(([s, y]) => s.scrollTo(0, y), [scroller, Math.round(sh * i / steps)]); await page.waitForTimeout(700); r.modalScroll.push(await page.evaluate(s => ({ st: s.scrollTop, pageScrollY: scrollY }), scroller)); await L.shot(page, `${ctx.shots}/${ctx.vp}-modal-scroll-${i}.jpg`); }
      }
      await page.keyboard.press('Escape'); await page.waitForTimeout(1200);
      r.afterEscape = await page.evaluate(() => ({ dialogs: [...document.querySelectorAll('[role=dialog], [aria-modal=true]')].filter(e => e.getBoundingClientRect().height > 0 && getComputedStyle(e).display !== 'none').length, scrollY, focus: document.activeElement && (document.activeElement.getAttribute('aria-label') || document.activeElement.className) }));
      await L.shot(page, `${ctx.shots}/${ctx.vp}-modal-closed.jpg`);
      return r;
    },
  },
  sidequests: {
    url: 'https://www.apple.com/ca/macbook-neo/', root: 'section.section-highlights',
    keys: { root: 'section.section-highlights', header: 'section.section-highlights h2', gallery: 'section.section-highlights .media-gallery', cards: 'section.section-highlights li.card-container', tile: 'section.section-highlights li.card-container .card', caption: 'section.section-highlights li.card-container p.caption', aap: '#aap-media-card-gallery', dotnavPill: '#aap-media-card-gallery .aap-media-card-gallery__timed-dotnav .all-access-pass__background', playPill: '#aap-media-card-gallery .play-pause-button-wrapper .all-access-pass__background', playBtn: '#aap-media-card-gallery .play-pause-button', dots: '#aap-media-card-gallery li.dotnav-item', dotLinks: '#aap-media-card-gallery a.dotnav-link' },
    trace: { header: 'section.section-highlights h2', gallery: 'section.section-highlights .media-gallery', card1: '#media-card-gallery-item-1', aap: '#aap-media-card-gallery', dot1: '#aap-media-card-gallery li.dotnav-item' },
    traceRange: { before: 1.0, after: 0.6 },
    interact: async (page, ctx) => {
      const S = 'section.section-highlights';
      const r = { autoplay: [] };
      await L.progressiveScrollTo(page, ctx.secTop); await page.waitForTimeout(300);
      const sample = () => page.evaluate((S) => {
        const g = document.querySelector(`${S} .media-gallery`); const dots = [...document.querySelectorAll('#aap-media-card-gallery li.dotnav-item')];
        const cur = dots.findIndex(d => d.classList.contains('current'));
        const curDot = dots[cur]; const fill = curDot ? [...curDot.querySelectorAll('*')].map(e => { const cs = getComputedStyle(e); return { w: Math.round(e.getBoundingClientRect().width * 10) / 10, tf: cs.transform !== 'none' ? cs.transform : '', bg: cs.backgroundColor }; }) : null;
        const vids = [...document.querySelectorAll(`${S} video`)].map(v => ({ ct: Math.round(v.currentTime * 10) / 10, p: v.paused }));
        const cards = [...document.querySelectorAll(`${S} li.card-container`)].map(c => { const cs = getComputedStyle(c); return { x: Math.round(c.getBoundingClientRect().x), op: +(+cs.opacity).toFixed(2) }; });
        return { t: Date.now(), cur, sl: g ? Math.round(g.scrollLeft) : null, curDotW: curDot ? Math.round(curDot.getBoundingClientRect().width) : null, fill, vids, cards, aapCls: document.querySelector('#aap-media-card-gallery').className, btn: document.querySelector('#aap-media-card-gallery .play-pause-button').getAttribute('aria-label') };
      }, S);
      for (let i = 0; i < 90; i++) { r.autoplay.push(await sample()); if (i % 10 === 0) await L.shot(page, `${ctx.shots}/${ctx.vp}-autoplay-${String(i).padStart(2, '0')}.jpg`); await page.waitForTimeout(500); }
      // pause
      await page.click('#aap-media-card-gallery .play-pause-button').catch(e => r.pauseErr = e.message);
      await page.waitForTimeout(300); r.paused = [await sample()]; await page.waitForTimeout(3000); r.paused.push(await sample());
      await L.shot(page, `${ctx.shots}/${ctx.vp}-paused.jpg`);
      // click dot 3
      const dots = await page.$$('#aap-media-card-gallery a.dotnav-link');
      if (dots[2]) { await dots[2].click().catch(e => r.dotErr = e.message); const seq = []; for (let i = 0; i < 6; i++) { await page.waitForTimeout(250); seq.push(await sample()); } r.afterDot3 = seq; await L.shot(page, `${ctx.shots}/${ctx.vp}-dot3.jpg`); }
      // try native horizontal scroll by user (touch/wheel)
      await page.mouse.move(ctx.vpW / 2, 400); await page.mouse.wheel(600, 0); await page.waitForTimeout(1200); r.afterWheelX = await sample();
      // resume and follow to the end of sequence
      await page.click('#aap-media-card-gallery .play-pause-button').catch(() => {}); r.end = [];
      for (let i = 0; i < 70; i++) { await page.waitForTimeout(1000); r.end.push(await sample()); }
      await L.shot(page, `${ctx.shots}/${ctx.vp}-end.jpg`);
      // scroll the AAP out of view: is it sticky within section?
      return r;
    },
  },
  book: {
    url: 'https://www.apple.com/ca/iphone-duo/', root: 'section#versatility',
    keys: { root: 'section#versatility', layout: 'section#versatility > .media-type-layout, section#versatility .media-type-layout', eyebrow: 'section#versatility .ric-type-lockup-eyebrow', headline: 'section#versatility .ric-type-lockup-headline', mediaWrap: 'section#versatility .versatility-hero-video', video: '#versatility-hero-video', startframe: 'section#versatility .versatility-hero-video picture.start-frame img', playBtn: 'section#versatility .versatility-hero-video .play-pause-button', copy: 'section#versatility .type-lockup-bottom p' },
    trace: { headline: 'section#versatility .ric-type-lockup-headline', media: 'section#versatility .versatility-hero-video', video: '#versatility-hero-video', playBtn: 'section#versatility .versatility-hero-video .inline-media-ui', copy: 'section#versatility .type-lockup-bottom .ric-type-lockup-copy' },
    traceRange: { before: 1.0, after: -0.3, of: 'section#versatility .media-type-layout' },
    interact: async (page, ctx) => {
      const r = {};
      const lay = await L.docTop(page, 'section#versatility .media-type-layout');
      // approach slowly from above and record when playback starts
      await L.progressiveScrollTo(page, lay.top - ctx.vpH * 1.5);
      await page.evaluate(() => { const v = document.querySelector('#versatility-hero-video'); if (v) { v.pause(); } });
      r.approach = [];
      for (let y = lay.top - ctx.vpH * 1.2; y <= lay.top + 200; y += 40) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(150); r.approach.push(await L.probe(page, { media: 'section#versatility .versatility-hero-video', video: '#versatility-hero-video' })); }
      // hold still and sample playback time: is it time-driven?
      r.hold = []; for (let i = 0; i < 12; i++) { await page.waitForTimeout(400); r.hold.push(await L.probe(page, { video: '#versatility-hero-video', ui: 'section#versatility .versatility-hero-video .play-pause-button' })); if (i % 3 === 0) await L.shot(page, `${ctx.shots}/${ctx.vp}-hold-${i}.jpg`, { clip: await ctx.clipOf('section#versatility .media-type-layout') }); }
      // reverse scroll: does currentTime decrease?
      r.reverse = await L.scrollTrace(page, lay.top + 200, lay.top + 201, 1, { video: '#versatility-hero-video' });
      for (let y = lay.top + 200; y >= lay.top - ctx.vpH; y -= 60) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(120); r.reverse.push(await L.probe(page, { video: '#versatility-hero-video' })); }
      r.btn = await L.measure(page, { btn: 'section#versatility .versatility-hero-video .play-pause-button', ui: 'section#versatility .versatility-hero-video .inline-media-ui' });
      // re-entry: does it replay?
      await L.progressiveScrollTo(page, lay.top - ctx.vpH * 2.5); await page.waitForTimeout(800);
      await L.progressiveScrollTo(page, lay.top); r.reentry = []; for (let i = 0; i < 8; i++) { await page.waitForTimeout(400); r.reentry.push(await L.probe(page, { video: '#versatility-hero-video', ui: 'section#versatility .versatility-hero-video .play-pause-button' })); }
      // replay button click after end
      await page.waitForTimeout(3000);
      r.endBtn = await L.measure(page, { btn: 'section#versatility .versatility-hero-video .play-pause-button' });
      await page.click('section#versatility .versatility-hero-video .play-pause-button').catch(e => r.clickErr = e.message);
      r.afterClick = []; for (let i = 0; i < 6; i++) { await page.waitForTimeout(400); r.afterClick.push(await L.probe(page, { video: '#versatility-hero-video' })); }
      return r;
    },
  },
  leadership: {
    url: 'https://www.apple.com/ca/iphone-duo/', root: '#versatility-gallery',
    keys: { block: 'section#versatility .margin-block-start-144-large', header: 'section#versatility .section-header h2', gallery: '#versatility-gallery', scroller: '#versatility-gallery .scroll-container', itemContainer: '#versatility-gallery .item-container', cards: '#versatility-gallery li.card-container', tiles: '#versatility-gallery li.card-container .card', images: '#versatility-gallery li.card-container img', caption: '#versatility-gallery li.card-container .caption-primary', captionHead: '#versatility-gallery li.card-container h3.caption-heading', captionBody: '#versatility-gallery li.card-container .caption-primary p', paddlenav: '#versatility-gallery .paddlenav', prev: '#versatility-gallery .paddlenav-arrow-previous', next: '#versatility-gallery .paddlenav-arrow-next' },
    trace: { header: 'section#versatility .section-header h2', gallery: '#versatility-gallery', card1: '#versatility-gallery-item-1', card2: '#versatility-gallery-item-2', paddle: '#versatility-gallery .paddlenav' },
    traceRange: { before: 1.0, after: 0.2 },
    interact: async (page, ctx) => {
      const r = { clicks: [] };
      const g = await L.docTop(page, '#versatility-gallery');
      await L.progressiveScrollTo(page, g.top - 200); await page.waitForTimeout(1000);
      const state = () => page.evaluate(() => { const s = document.querySelector('#versatility-gallery .scroll-container'); const p = document.querySelector('#versatility-gallery .paddlenav-arrow-previous'); const n = document.querySelector('#versatility-gallery .paddlenav-arrow-next'); const cards = [...document.querySelectorAll('#versatility-gallery li.card-container')].map(c => { const r = c.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width), cur: c.classList.contains('current'), op: getComputedStyle(c).opacity }; }); return { sl: Math.round(s.scrollLeft), sw: s.scrollWidth, cw: s.clientWidth, prevDisabled: p.disabled, prevOp: getComputedStyle(p).opacity, nextDisabled: n.disabled, nextOp: getComputedStyle(n).opacity, cards }; });
      r.initial = await state();
      for (let i = 0; i < 5; i++) {
        await page.click('#versatility-gallery .paddlenav-arrow-next', { timeout: 3000 }).catch(e => r['nextErr' + i] = e.message);
        const seq = []; for (let k = 0; k < 6; k++) { await page.waitForTimeout(150); seq.push((await state()).sl); }
        await page.waitForTimeout(400); const st = await state(); st.slSequence = seq; r.clicks.push(st);
        await L.shot(page, `${ctx.shots}/${ctx.vp}-next-${i + 1}.jpg`);
      }
      r.back = []; for (let i = 0; i < 5; i++) { await page.click('#versatility-gallery .paddlenav-arrow-previous', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1200); r.back.push(await state()); }
      // rapid repeated input
      for (let i = 0; i < 4; i++) { await page.click('#versatility-gallery .paddlenav-arrow-next', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(60); }
      await page.waitForTimeout(1500); r.rapid = await state();
      // native horizontal wheel/touch scroll
      await page.evaluate(() => document.querySelector('#versatility-gallery .scroll-container').scrollTo({ left: 0 }));
      await page.waitForTimeout(800);
      const box = await page.$eval('#versatility-gallery .scroll-container', e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      await page.mouse.move(box.x, box.y); await page.mouse.wheel(250, 0); await page.waitForTimeout(1500); r.afterWheel250 = await state();
      // keyboard focus order
      await page.focus('#versatility-gallery .paddlenav-arrow-next').catch(() => {}); await page.keyboard.press('Enter'); await page.waitForTimeout(1200); r.afterKeyEnter = await state();
      return r;
    },
  },
};

(async () => {
  const [key, ...vpNames] = process.argv.slice(2);
  const cfg = SECTIONS[key]; if (!cfg) throw new Error('unknown section ' + key);
  const { data, shots } = L.outDirs(key);
  const vps = L.VIEWPORTS.filter(v => !vpNames.length || vpNames.includes(v.name));
  const browser = await chromium.launch();
  for (const vp of vps) {
    const t0 = Date.now();
    const ctxt = await browser.newContext(L.contextOptions(vp)); const page = await ctxt.newPage();
    const result = { section: key, url: cfg.url, viewport: vp, capturedAt: new Date().toISOString(), browser: `Chromium ${browser.version()} (Playwright, headless)`, zoom: '100%', dpr: 1 };
    try {
      await L.load(page, cfg.url);
      const sec = await L.docTop(page, cfg.root);
      if (!sec) { result.error = 'root not found'; L.save(data, `${vp.name}.json`, result); await ctxt.close(); continue; }
      await L.progressiveScrollTo(page, sec.top - vp.height * 0.5);
      await L.progressiveScrollTo(page, sec.top); await page.waitForTimeout(1500);
      const s2 = await L.docTop(page, cfg.root); result.sectionRect = s2;
      result.measureAtTop = await L.measure(page, cfg.keys);
      await L.shot(page, `${shots}/${vp.name}-01-top.jpg`);
      // screenshots stepping through the section height
      const n = Math.min(10, Math.ceil(s2.height / vp.height) + 1);
      for (let i = 1; i < n; i++) { await page.evaluate(y => scrollTo(0, y), s2.top + i * vp.height * 0.75); await page.waitForTimeout(900); await L.shot(page, `${shots}/${vp.name}-${String(i + 1).padStart(2, '0')}-step.jpg`); }
      // full-section image at desktop+mobile primary sizes
      if (['1440x900', '390x844'].includes(vp.name)) {
        await page.evaluate(y => scrollTo(0, y), s2.top); await page.waitForTimeout(800);
        const el = await page.$(cfg.root); if (el) await el.screenshot({ path: `${shots}/${vp.name}-00-element.jpg`, type: 'jpeg', quality: 70 }).catch(() => {});
      }
      if (TRACE_VPS.includes(vp.name) && cfg.trace) {
        const tr = cfg.traceRange || { before: 1, after: 0.3 };
        const base = tr.of ? await L.docTop(page, tr.of) : s2;
        await L.progressiveScrollTo(page, Math.max(0, base.top - vp.height * tr.before - 400));
        result.scrollTrace = { step: 40, from: Math.round(base.top - vp.height * tr.before), to: Math.round(base.bottom + vp.height * tr.after), sectionTop: Math.round(base.top), sectionBottom: Math.round(base.bottom), rows: await L.scrollTrace(page, Math.round(base.top - vp.height * tr.before), Math.round(base.bottom + vp.height * tr.after), 40, cfg.trace) };
      }
      if (INTERACT_VPS.includes(vp.name) && cfg.interact) {
        const clipOf = async (sel) => { const b = await page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: Math.max(0, r.x), y: Math.max(0, r.y), width: Math.min(innerWidth, r.width), height: Math.min(innerHeight - Math.max(0, r.y), r.height) }; }).catch(() => null); return b && b.height > 10 ? b : undefined; };
        result.interaction = await cfg.interact(page, { secTop: s2.top, shots, vp: vp.name, vpH: vp.height, vpW: vp.width, clipOf }).catch(e => ({ error: e.message }));
      }
    } catch (e) { result.error = e.message; }
    L.save(data, `${vp.name}.json`, result);
    console.log(key, vp.name, 'done', Math.round((Date.now() - t0) / 1000) + 's', result.error || '');
    await ctxt.close();
  }
  await browser.close();
})();
