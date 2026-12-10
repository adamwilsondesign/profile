// Stage 12 — Side Quests acceptance tests. Usage: NODE_PATH=$(npm root -g) node qa/sidequests.js
const { chromium, open, save, shotPath } = require('./lib');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = { generated: new Date().toISOString(), geometry: {}, timeline: {}, checks: [] };
const check = (name, pass, value) => { out.checks.push({ name, pass: !!pass, value }); if (!pass) console.log('FAIL', name, JSON.stringify(value)); };
const REF = { // docs/references/sidequests/MEASUREMENTS.md (section top at viewport top)
  '1920x1080': { header: [330, 144], card: [330, 240, 1260, 680], caption: [668, 288, 584], section: 1166, dotsTop: 992 },
  '1440x900': { header: [90, 144], card: [90, 240, 1260, 680], caption: [428, 288, 584], section: 1166, dotsTop: 812 },
  '1024x768': { header: [64, 120], card: [64, 202, 896, 628], caption: [234.5, 246, 555], section: 1066, dotsTop: 680 },
  '768x1024': { header: [48, 120], card: [48, 202, 672, 628], caption: [106.5, 246, 555], section: 1066, dotsTop: 910 },
  '390x844': { header: [24.4, 112], card: [24.4, 178, 321.3, 480], caption: [56.4, 210, 257.3], section: 884, dotsTop: 728 },
  '375x667': { header: [23.4, 112], card: [23.4, 178, 308.1, 480], caption: [55.4, 210, 244.1], section: 884, dotsTop: 591 },
};
const S = page => page.evaluate(() => { const g = document.querySelector('.sq__gallery'); return { state: window.__sq.state, index: window.__sq.index, elapsed: Math.round(window.__sq.elapsed), manual: window.__sq.manual, sl: Math.round(g.scrollLeft),
  label: document.querySelector('.sq__play').getAttribute('aria-label'), playing: [...document.querySelectorAll('.sq__card')].map(c => { const v = c.querySelector('video'); return !!v && !v.paused; }),
  sel: [...document.querySelectorAll('.sq__dot')].findIndex(d => d.getAttribute('aria-selected') === 'true') }; });
const toSection = page => page.evaluate(() => scrollTo(0, document.querySelector('#side-quests').offsetTop));
const away = page => page.evaluate(() => scrollTo(0, 0));
const near = (a, b, tol = 1.5) => Math.abs(a - b) <= tol;

async function geometry(b, vpn) {
  const { ctx, page } = await open(b, vpn); await toSection(page); await sleep(900);
  // measure settled controls: the pass spring can still read scale 1.00x at 900 ms (D-043)
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.sq__play')).scale === '1', null, { timeout: 3000 }).catch(() => {});
  const g = await page.evaluate(() => { const R = s => { const r = document.querySelector(s).getBoundingClientRect(); return [+r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)]; };
    return { header: R('.sq__title'), card: R('.sq__card'), caption: R('.sq__caption'), dots: R('.sq__dots'), play: R('.sq__play'), dot: R('.sq__dot'), section: document.querySelector('#side-quests').offsetHeight,
      cards: document.querySelectorAll('.sq__card').length, dotCount: document.querySelectorAll('.sq__dot').length, pageOverflow: document.documentElement.scrollWidth - innerWidth }; });
  out.geometry[vpn] = g; const r0 = REF[vpn];
  // D-045: section headers are set larger (88/80, 64/58, 44/40); everything below moves down by the header's extra
  // line height, measured against the referenced header line (52 / 44 / 36). Horizontal geometry is unchanged.
  const lh = ({ 1920: 52, 1440: 52, 1024: 44, 768: 44, 390: 36, 375: 36 })[parseInt(vpn)]; const d = g.header[3] - lh;
  const r = { ...r0, card: [r0.card[0], r0.card[1] + d, ...r0.card.slice(2)], caption: [r0.caption[0], r0.caption[1] + d, r0.caption[2]], section: r0.section + d };
  check(`${vpn} exactly five cards and dots`, g.cards === 5 && g.dotCount === 5, [g.cards, g.dotCount]);
  check(`${vpn} header position`, near(g.header[0], r.header[0]) && near(g.header[1], r.header[1]), { ours: g.header.slice(0, 2), ref: r.header });
  check(`${vpn} card rect`, r.card.every((v, i) => near(g.card[i], v)), { ours: g.card, ref: r.card });
  check(`${vpn} caption x/y/w`, r.caption.every((v, i) => near(g.caption[i], v, 2)), { ours: g.caption.slice(0, 3), ref: r.caption });
  check(`${vpn} section height`, near(g.section, r.section, 1), { ours: g.section, ref: r.section });
  check(`${vpn} control group top (vt)`, near(g.dots[1], r.dotsTop), { ours: g.dots[1], ref: r.dotsTop });
  check(`${vpn} control sizes (pill h56, play 56, 16 apart, active dot)`, g.dots[3] === 56 && g.play[2] === 56 && near(g.play[0] - (g.dots[0] + g.dots[2]), 16) && g.dot[2] === (vpn.startsWith('3') ? 32 : 48), { dots: g.dots, play: g.play, dot: g.dot });
  check(`${vpn} no page horizontal overflow`, g.pageOverflow <= 0, g.pageOverflow);
  await page.screenshot({ path: shotPath(`side-quests/${vpn}-card-1.jpg`), quality: 80 });
  await ctx.close();
}

async function timeline(b) {
  const { ctx, page } = await open(b, '1440x900'); await toSection(page);
  const t0 = Date.now(); const samples = []; let s;
  do { s = await S(page); samples.push({ t: Date.now() - t0, ...s }); if (s.playing.some((p, i) => p && i !== s.index)) (check.hidden = check.hidden || []).push({ t: Date.now() - t0, ...s }); await sleep(100); } while (s.state !== 'ended' && Date.now() - t0 < 45000);
  // card change times (index increments) and transition duration from scrollLeft movement
  const changes = []; samples.forEach((x, i) => { if (i && x.index !== samples[i - 1].index) changes.push(x.t); });
  const dwell = changes.slice(1).map((t, i) => t - changes[i]);
  const moves = []; let start = null; samples.forEach((x, i) => { if (!i) return; const m = x.sl !== samples[i - 1].sl; if (m && start === null) start = samples[i - 1].t; if (!m && start !== null) { moves.push(x.t - start); start = null; } });
  out.timeline = { changes, dwellBetweenChanges: dwell, transitionsMs: moves, endedAt: samples[samples.length - 1].t, finalLabel: s.label, samples: samples.filter((_, i) => i % 5 === 0) };
  check('autoplay starts in view, advances through all five', changes.length === 4 && s.index === 4, changes);
  check('dwell 6.6 s ± 10 %', dwell.length === 3 && dwell.every(d => d >= 5940 && d <= 7260), dwell);
  check('first card dwell ≈ 6.6 s', changes[0] >= 5900 && changes[0] <= 7400, changes[0]);
  check('transition ≈ 1 s', moves.length >= 4 && moves.every(m => m >= 700 && m <= 1400), moves);
  check('ends on card 5 with Replay (no loop)', s.state === 'ended' && /^Replay/.test(s.label) && s.index === 4, s);
  check('no non-current video ever playing', !check.hidden, check.hidden && check.hidden.slice(0, 3));
  await page.screenshot({ path: shotPath('side-quests/1440x900-ended.jpg'), quality: 80 });
  await sleep(3000); const s2 = await S(page); check('stays ended (no loop) after 3 s', s2.state === 'ended' && s2.index === 4, s2);
  // Replay
  await page.click('.sq__play'); await sleep(1300); const r = await S(page);
  check('Replay restarts at card 1, playing', r.index === 0 && r.state === 'playing' && r.sl === 0 && /^Pause/.test(r.label), r);
  // Pause holds; video frozen
  await sleep(1500); await page.click('.sq__play'); const p1 = await S(page); const ct1 = await page.evaluate(() => document.querySelector('#sq-card-variable video').currentTime);
  await sleep(8000); const p2 = await S(page); const ct2 = await page.evaluate(() => document.querySelector('#sq-card-variable video').currentTime);
  check('pause holds 8 s: no advance, no progress, video frozen', p2.state === 'paused' && p2.index === p1.index && Math.abs(p2.elapsed - p1.elapsed) < 50 && ct1 === ct2 && /^Play/.test(p2.label), { p1, p2, ct1, ct2 });
  // Manual pause persists across leave / return
  await away(page); await sleep(800); await toSection(page); await sleep(1500); const p3 = await S(page);
  check('manual pause preserved across leave/return', p3.state === 'paused' && p3.manual, p3);
  // Play, then leave: auto-pause; return: auto-resume
  await page.click('.sq__play'); await sleep(1200); await away(page); await sleep(600); const a1 = await S(page); await sleep(2000); const a2 = await S(page);
  check('leaving auto-pauses (progress frozen, videos paused)', a1.elapsed === a2.elapsed && a2.playing.every(p => !p), { a1: a1.elapsed, a2: a2.elapsed });
  await toSection(page); await sleep(1500); const a3 = await S(page);
  check('returning auto-resumes', a3.state === 'playing' && a3.elapsed > a2.elapsed, a3);
  // Dot jumps from playing / paused / ended
  await page.click('.sq__dot:nth-child(4)'); await sleep(1100); const d1 = await S(page);
  check('dot jump while playing → card 4, continues', d1.index === 3 && d1.sel === 3 && d1.state === 'playing', d1);
  await page.click('.sq__play'); await page.click('.sq__dot:nth-child(2)'); await sleep(1100); const d2 = await S(page);
  check('dot jump while paused → card 2, stays paused', d2.index === 1 && d2.state === 'paused', d2);
  await page.click('.sq__dot:nth-child(5)'); await sleep(900); await page.click('.sq__play'); await sleep(7600); const e1 = await S(page);
  await page.click('.sq__dot:nth-child(3)'); await sleep(1100); const d3 = await S(page);
  check('dot jump from ended → card 3, playing', e1.state === 'ended' && d3.index === 2 && d3.state === 'playing', { e1, d3 });
  // Keyboard: arrows move along the tablist
  await page.focus('.sq__dot:nth-child(3)'); await page.keyboard.press('ArrowRight'); await sleep(1000); const k = await S(page);
  check('ArrowRight in tablist selects next card; focus stays on dots', k.index === 3 && await page.evaluate(() => document.activeElement.classList.contains('sq__dot')), k);
  // Screenshots per card
  await toSection(page);
  for (let i = 0; i < 5; i++) { await page.evaluate(i => document.querySelectorAll('.sq__dot')[i].click(), i); await sleep(1600);
    if ((await S(page)).state === 'playing') await page.evaluate(() => document.querySelector('.sq__play').click()); await sleep(300); await page.screenshot({ path: shotPath(`side-quests/1440x900-card-${i + 1}.jpg`), quality: 80 }); }
  await ctx.close();
}

async function cardsAt(b, vpn) {
  const { ctx, page } = await open(b, vpn); await toSection(page); await sleep(800);
  for (let i = 0; i < 5; i++) { await page.evaluate(i => document.querySelectorAll('.sq__dot')[i].click(), i); await sleep(900);
    if ((await S(page)).state === 'playing') await page.evaluate(() => document.querySelector('.sq__play').click()); await sleep(400);
    await page.screenshot({ path: shotPath(`side-quests/${vpn}-card-${i + 1}.jpg`), quality: 80 }); }
  await ctx.close();
}

async function swipe(b) {
  const { ctx, page } = await open(b, '390x844'); await toSection(page); await sleep(1200);
  const cdp = await ctx.newCDPSession(page); const T = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 450 }] });
  const s0 = await S(page); await T('touchStart', 330); for (let x = 320; x >= 90; x -= 10) { await T('touchMove', x); await sleep(10); } await T('touchEnd'); await sleep(1500);
  const s1 = await S(page); const y = await page.evaluate(() => scrollY);
  check('390 touch swipe moves to next card and pauses autoplay', s0.state === 'playing' && s1.index === 1 && s1.state === 'paused' && s1.sl > 300, { s0, s1 });
  check('390 swipe did not scroll the page vertically', y === await page.evaluate(() => document.querySelector('#side-quests').offsetTop), y);
  await ctx.close();
}

async function reduced(b) {
  const { ctx, page } = await open(b, '1440x900', { reducedMotion: 'reduce' }); await toSection(page); await sleep(8000);
  const s = await S(page); check('reduced motion: starts paused, no auto-advance in 8 s, no video playing', s.state === 'paused' && s.index === 0 && s.playing.every(p => !p), s);
  await page.click('.sq__dot:nth-child(2)'); await sleep(200); const s2 = await S(page);
  check('reduced motion: dot jump is instant', s2.index === 1 && Math.abs(s2.sl - 1280) <= 1, s2);
  await page.screenshot({ path: shotPath('side-quests/1440x900-reduced-motion.jpg'), quality: 80 });
  await ctx.close();
}

async function failed(b) {
  const { ctx, page } = await open(b, '1440x900', {});
  await page.route('**/*.mp4', r => r.abort()); await page.reload({ waitUntil: 'networkidle' }); await toSection(page); await sleep(7800);
  const s = await S(page); const f = await page.evaluate(() => document.querySelector('#sq-card-variable').dataset.mediaFailed);
  check('blocked video: card flagged, poster shown, gallery still advances', f === 'true' && s.index >= 1, { f, s });
  await page.evaluate(() => document.querySelector('.sq__dot').click()); await sleep(900); await page.evaluate(() => document.querySelector('.sq__play').click());
  await page.screenshot({ path: shotPath('side-quests/1440x900-failed-video.jpg'), quality: 80 });
  await ctx.close();
}

async function ctaPreview(b) {
  const { ctx, page } = await open(b, '1440x900', { query: '?sq-cta-preview' }); await toSection(page); await sleep(800);
  await page.evaluate(() => document.querySelector('.sq__play').click());
  const has = await page.evaluate(() => !!document.querySelector('#sq-card-variable .sq__cta')); check('optional CTA renders when configured (preview hook)', has, has);
  await page.screenshot({ path: shotPath('side-quests/1440x900-cta-preview.jpg'), quality: 80 });
  const none = await (async () => { const { ctx: c2, page: p2 } = await open(b, '1440x900'); const n = await p2.evaluate(() => document.querySelectorAll('.sq__cta').length); await c2.close(); return n; })();
  check('no CTA without a configured destination', none === 0, none);
  await ctx.close();
}

(async () => {
  const b = await chromium.launch();
  for (const v of Object.keys(REF)) await geometry(b, v);
  await timeline(b); await cardsAt(b, '1024x768'); await cardsAt(b, '390x844');
  await swipe(b); await reduced(b); await failed(b); await ctaPreview(b);
  await b.close();
  out.summary = { passed: out.checks.filter(c => c.pass).length, failed: out.checks.filter(c => !c.pass).length };
  save('side-quests/qa.json', out); console.log(out.summary);
})();
