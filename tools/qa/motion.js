// Stage 17 — motion & interaction precision audit. Traces every section engine frame-by-frame in a real browser
// (requestAnimationFrame sampling inside the page, so timings are the page's own clock) and writes the raw
// measurements + pass/fail findings.
// Usage: NODE_PATH=$(npm root -g) node tools/qa/motion.js <label> [test ...]   → docs/qa/motion/<label>.json
// Tests: hero logos information history modal sidequests book leadership reduced
const { chromium, open, save } = require('./lib');
const label = process.argv[2] || 'before';
const only = process.argv.slice(3);
const R = {}; const want = t => !only.length || only.includes(t);
const r2 = x => Math.round(x * 100) / 100;

// In-page sampler: runs fn every animation frame for ms, returns [{t, ...fn()}].
const SAMPLER = `window.__sample = (fn, ms) => new Promise(res => { const out = [], t0 = performance.now();
  const f = t => { out.push({ t: Math.round(t - t0), ...fn() }); if (t - t0 < ms) requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); });`;
const prep = async page => { await page.addScriptTag({ content: SAMPLER }); };
const scrollToEl = (page, sel, offset = 0) => page.evaluate(([s, o]) => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().top + scrollY + o); }, [sel, offset]);

(async () => {
  const b = await chromium.launch();

  // ───────────────────────── Hero: pin, 1:1 travel, scrim, release, reverse determinism
  if (want('hero')) for (const vpn of ['1440x900', '390x844']) {
    const { ctx, page } = await open(b, vpn);
    const probe = () => page.evaluate(() => { const q = s => document.querySelector(s).getBoundingClientRect();
      const r2 = x => Math.round(x * 100) / 100; return { y: Math.round(scrollY), media: r2(q('.hero__sticky').top), lockup: r2(q('.hero__lockup').top), scrim: +getComputedStyle(document.querySelector('.hero__scrim')).opacity }; });
    const geo = await page.evaluate(() => { const t = document.querySelector('.hero__track'), s = document.querySelector('.hero__sticky');
      return { trackTop: Math.round(t.getBoundingClientRect().top + scrollY), trackH: t.offsetHeight, mediaH: s.offsetHeight, pinTravel: t.offsetHeight - s.offsetHeight }; });
    const down = [], up = [];
    for (let y = 0; y <= geo.pinTravel + 300; y += 15) { await page.evaluate(y => scrollTo(0, y), y); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); down.push(await probe()); }
    for (let i = down.length - 1; i >= 0; i--) { await page.evaluate(y => scrollTo(0, y), down[i].y); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); up.push(await probe()); }
    up.reverse();
    const pinned = down.filter(s => s.y <= geo.pinTravel);
    const mediaDrift = Math.max(...pinned.map(s => Math.abs(s.media - pinned[0].media)));
    let travelErr = 0; for (let i = 1; i < down.length; i++) travelErr = Math.max(travelErr, Math.abs((down[i - 1].lockup - down[i].lockup) - (down[i].y - down[i - 1].y)));
    const released = down.filter(s => s.y > geo.pinTravel);
    const releaseErr = Math.max(0, ...released.map(s => Math.abs(s.media - (pinned[0].media - (s.y - geo.pinTravel)))));
    const revDiff = Math.max(...down.map((s, i) => Math.max(Math.abs(s.media - up[i].media), Math.abs(s.lockup - up[i].lockup), Math.abs(s.scrim - up[i].scrim))));
    let scrimMonotonic = true; for (let i = 1; i < down.length; i++) if (down[i].scrim > down[i - 1].scrim + 1e-4) scrimMonotonic = false;
    let scrimMaxStep = 0; for (let i = 1; i < down.length; i++) scrimMaxStep = Math.max(scrimMaxStep, Math.abs(down[i].scrim - down[i - 1].scrim));
    const clearAt = (down.find(s => s.scrim === 0) || {}).y;
    R[`hero-${vpn}`] = { geo, mediaDriftWhilePinnedPx: r2(mediaDrift), lockupTravelErrPx: r2(travelErr), releaseErrPx: r2(releaseErr),
      reverseMaxDiff: r2(revDiff), scrimMonotonic, scrimMaxStepPer15px: r2(scrimMaxStep), scrimClearAtY: clearAt,
      unobstructedPinnedPx: clearAt != null ? geo.pinTravel - clearAt : null, trace: down.filter((_, i) => i % 4 === 0) };
    await ctx.close();
  }

  // ───────────────────────── Logo strip: velocity, wrap continuity, re-layout jump, offscreen suspension
  if (want('logos')) for (const vpn of ['1440x900', '390x844']) {
    const { ctx, page } = await open(b, vpn); await prep(page);
    await scrollToEl(page, '#logos', -300); await page.waitForTimeout(400);
    const pos = `(() => { const t = document.querySelector('.logo-strip__track'); return { x: new DOMMatrix(getComputedStyle(t).transform).m41, loop: parseFloat(t.style.getPropertyValue('--loop')) }; })`;
    const s = await page.evaluate(`__sample(${pos}, 4000)`);
    const analyse = s => { const loop = Math.abs(s[0].loop); const v = [], jumps = [];
      for (let i = 1; i < s.length; i++) { let dx = s[i].x - s[i - 1].x; const dt = (s[i].t - s[i - 1].t) / 1000; if (!dt) continue;
        let wrapped = false; if (dx > loop / 2) { dx -= loop; wrapped = true; } const vel = -dx / dt; v.push(vel);
        if (wrapped) jumps.push({ t: s[i].t, wrapResidualPx: r2(Math.abs(dx) - 0) }); }
      const mean = v.reduce((a, b) => a + b, 0) / v.length; const dev = Math.max(...v.map(x => Math.abs(x - mean)));
      return { loopPx: r2(loop), meanSpeedPxS: r2(mean), maxFrameSpeedDeviationPxS: r2(dev), wraps: jumps.length }; };
    // Wrap continuity: unwrapped speed at the wrap frame must equal the mean (no visible reset).
    const a = analyse(s);
    // Loop boundary: seek the marquee to 0.4 s before its wrap and trace through it; the set pitch must equal the loop.
    const pitch = await page.evaluate(() => { const s = document.querySelectorAll('.logo-strip__set'); return s[1].getBoundingClientRect().left - s[0].getBoundingClientRect().left; });
    await page.evaluate(() => { const an = document.querySelector('.logo-strip__track').getAnimations()[0]; const d = an.effect.getComputedTiming().duration; an.currentTime = d - 400; });
    const ws = analyse(await page.evaluate(`__sample(${pos}, 900)`));
    a.loopBoundary = { setPitchPx: r2(pitch), pitchMinusLoopPx: r2(pitch - a.loopPx), wrapsObserved: ws.wraps, speedDeviationAcrossWrapPxS: ws.maxFrameSpeedDeviationPxS };
    // Re-layout while running (same width → no change expected; then a forced re-layout via resize of the viewport).
    const before = await page.evaluate(pos);
    const relayout = page.evaluate(`__sample(${pos}, 1500)`);
    await page.waitForTimeout(500); await page.setViewportSize({ width: page.viewportSize().width - 40, height: page.viewportSize().height });
    const rs = await relayout; let maxJump = 0;
    for (let i = 1; i < rs.length; i++) { const dt = (rs[i].t - rs[i - 1].t) / 1000; const expect = a.meanSpeedPxS * dt; let dx = rs[i - 1].x - rs[i].x; if (dx < -Math.abs(rs[i].loop) / 2) dx += Math.abs(rs[i].loop); maxJump = Math.max(maxJump, Math.abs(dx - expect)); }
    // Offscreen suspension
    await page.evaluate(() => scrollTo(0, document.querySelector('#history').offsetTop)); await page.waitForTimeout(400);
    const off = await page.evaluate(() => { const t = document.querySelector('.logo-strip__track'); return { state: getComputedStyle(t).animationPlayState, x1: new DOMMatrix(getComputedStyle(t).transform).m41 }; });
    await page.waitForTimeout(600); off.x2 = await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.logo-strip__track')).transform).m41);
    R[`logos-${vpn}`] = { ...a, resizeMaxJumpPx: r2(maxJump), offscreen: { playState: off.state, movedPx: r2(Math.abs(off.x2 - off.x1)) } };
    await ctx.close();
  }

  // ───────────────────────── Information: not pinned, playback independent of scroll, pause/resume
  if (want('information')) for (const vpn of ['1440x900', '390x844']) {
    const { ctx, page } = await open(b, vpn);
    const sec = '#information';
    const start = await page.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY - innerHeight, sec);
    let pinErr = 0, prev = null; const samples = [];
    for (let y = start; y < start + 1800; y += 60) {
      await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(120);
      const s = await page.evaluate(s => { const v = document.querySelector(`${s} video`); return { y: scrollY, top: document.querySelector(s).getBoundingClientRect().top, t: v.currentTime, paused: v.paused }; }, sec);
      if (prev) pinErr = Math.max(pinErr, Math.abs((prev.top - s.top) - (s.y - prev.y))); prev = s; samples.push(s);
    }
    // Playback independent of scroll: hold still in view, time must advance at ≈1×.
    await scrollToEl(page, `${sec} video`, -100); await page.waitForTimeout(1200);
    const t0 = await page.evaluate(s => [performance.now(), document.querySelector(`${s} video`).currentTime], sec);
    await page.waitForTimeout(2000);
    const t1 = await page.evaluate(s => [performance.now(), document.querySelector(`${s} video`).currentTime], sec);
    let rate = (t1[1] - t0[1]) / ((t1[0] - t0[0]) / 1000); if (rate < 0) rate = null; // loop wrapped
    const playingInView = await page.evaluate(s => !document.querySelector(`${s} video`).paused, sec);
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500);
    const pausedOut = await page.evaluate(s => document.querySelector(`${s} video`).paused, sec);
    R[`information-${vpn}`] = { sectionTravelErrPx: r2(pinErr), playbackRateWhileStill: rate && r2(rate), playingInView, pausedWhenOut: pausedOut,
      firstPlayingAtTop: (samples.find(s => !s.paused) || {}).top };
    await ctx.close();
  }

  // ───────────────────────── History: open choreography, rapid switching (figure coverage), close
  if (want('history')) {
    const { ctx, page } = await open(b, '1440x900'); await prep(page);
    await scrollToEl(page, '.history__stage', -100); await page.waitForTimeout(600);
    const probe = `(() => { const li = [...document.querySelectorAll('.history__item')]; const figs = [...document.querySelectorAll('.history__figure')];
      const op = e => +getComputedStyle(e).opacity; const open = li.findIndex(l => l.classList.contains('is-open'));
      const cover = 1 - figs.reduce((a, f) => a * (1 - op(f)), 1);
      return { w: Math.round(li[2].getBoundingClientRect().width), h: Math.round(li[2].getBoundingClientRect().height), card: r(op(li[2].querySelector('.history__card'))),
        pill: r(op(li[2].querySelector('.history__pill'))), fig: r(op(figs[3])), landing: r(op(figs[0])), cover: r(cover),
        listTop: Math.round(document.querySelector('.history__list').getBoundingClientRect().top), chev: r(op(document.querySelector('.history__chevrons'))) }; function r(x) { return Math.round(x * 100) / 100; } })`;
    const settle = (arr, key) => { const end = arr[arr.length - 1][key]; const last = [...arr].reverse().find(s => Math.abs(s[key] - end) > (key === 'w' || key === 'h' ? 0.5 : 0.01)); return last ? last.t : 0; };
    const startAt = (arr, key) => { const s0 = arr[0][key]; const f = arr.find(s => Math.abs(s[key] - s0) > (key === 'w' || key === 'h' ? 0.5 : 0.01)); return f ? f.t : null; };
    const opening = page.evaluate(`__sample(${probe}, 1400)`);
    await page.click('#history-pill-2'); const o = await opening;
    const timing = {}; for (const k of ['w', 'h', 'card', 'pill', 'fig', 'listTop', 'chev']) timing[k] = { startMs: startAt(o, k), settledMs: settle(o, k) };
    // Rapid switching via chevrons: 4 clicks 180 ms apart; min figure coverage (dip toward the black stage)
    const rapid = page.evaluate(`__sample(${probe}, 2600)`);
    for (let i = 0; i < 4; i++) { await page.click('.history__chev[data-dir="1"]'); await page.waitForTimeout(180); }
    const rs = await rapid; const minCover = Math.min(...rs.map(s => s.cover));
    const dips = rs.filter(s => s.cover < 0.97).map(s => s.t);
    // Repeated selection of the open chapter (no re-animation) and close
    await page.waitForTimeout(800);
    const openIdx = await page.evaluate(() => [...document.querySelectorAll('.history__item')].findIndex(l => l.classList.contains('is-open')));
    const rep = page.evaluate(`__sample(${probe}, 600)`); await page.evaluate(i => document.querySelector(`#history-pill-${i}`).click(), openIdx); const rp = await rep;
    const closing = page.evaluate(`__sample(${probe}, 1400)`); await page.click('.history__close'); const c = await closing;
    const ctiming = {}; for (const k of ['w', 'h', 'landing', 'cover', 'listTop']) ctiming[k] = { startMs: startAt(c, k), settledMs: settle(c, k) };
    R.history = { open: timing, rapid: { minCoverage: minCover, dipFramesMs: dips.slice(0, 20), dipCount: dips.length },
      repeatSelectionCoverMin: Math.min(...rp.map(s => s.cover)), close: ctiming, closeMinCoverage: Math.min(...c.map(s => s.cover)), openTrace: o.filter((_, i) => i % 3 === 0) };
    await ctx.close();
  }

  // ───────────────────────── Projects modal: open/close duration, scroll restore, layout shift, backdrop flash
  if (want('modal')) for (const vpn of ['1440x900', '390x844']) {
    const { ctx, page } = await open(b, vpn); await prep(page);
    const trig = await page.evaluate(() => { const c = document.querySelector('#projects [data-project], #projects button, #projects a'); return !!c; });
    await scrollToEl(page, '#projects', 400); await page.waitForTimeout(1800);   // let the CTA pass finish its ≈ 1.5 s entrance (D-034) before clicking
    const y0 = await page.evaluate(() => scrollY);
    const btn = await page.evaluate(() => { const b = [...document.querySelectorAll('#projects button:not([data-collapsed="true"])')].find(b => b.getBoundingClientRect().top > 0 && b.getBoundingClientRect().bottom < innerHeight); if (b) b.dataset.mtest = '1'; return !!b; });
    const probe = `(() => { const d = document.querySelector('dialog'); const a = document.getAnimations(); return { open: !!(d && d.open), anims: a.filter(x => x.playState === 'running' && x.effect && x.effect.target && x.effect.target.closest && x.effect.target.closest('dialog')).length, y: scrollY, w: document.querySelector('main').getBoundingClientRect().width, left: Math.round(document.querySelector('#projects').getBoundingClientRect().left*10)/10 }; })`;
    const o = page.evaluate(`__sample(${probe}, 1600)`); await page.click('[data-mtest]'); const os = await o;
    const lastRun = [...os].reverse().find(s => s.anims > 0);
    const openMs = lastRun ? lastRun.t : null;
    const shift = Math.max(...os.map(s => Math.abs(s.left - os[0].left)));
    // scroll inside the modal, then close
    await page.evaluate(() => { const d = document.querySelector('dialog[open]'); (d.querySelector('.cs__scroll') || d).scrollTop = 1500; }); await page.mouse.wheel(0, 600); await page.waitForTimeout(400);
    const yDuring = await page.evaluate(() => scrollY);
    const cl = page.evaluate(`__sample(${probe}, 1400)`); await page.keyboard.press('Escape'); const cs = await cl;
    const lastC = [...cs].reverse().find(s => s.anims > 0);
    await page.waitForTimeout(300);
    const y1 = await page.evaluate(() => scrollY);
    const cshift = Math.max(...cs.map(s => Math.abs(s.left - cs[0].left)));
    const yJumps = cs.filter((s, i) => i && s.y !== cs[i - 1].y).map(s => ({ t: s.t, y: s.y }));
    R[`modal-${vpn}`] = { trigger: btn, openSettleMs: openMs, closeSettleMs: lastC ? lastC.t : null, pageShiftDuringOpenPx: shift, pageShiftDuringClosePx: cshift,
      scrollBefore: y0, scrollWhileOpen: yDuring, scrollAfter: y1, restoredExactly: y0 === y1, scrollChangesDuringClose: yJumps };
    await ctx.close();
  }

  // ───────────────────────── Side Quests: advance timing vs video, duplicates, state after auto-advance, slow media
  if (want('sidequests')) for (const slow of [false, true]) {
    // slow-media: every Side Quests video response is held back 4 s (route installed before navigation)
    const ctx = await b.newContext(require('../reference-capture/lib').contextOptions(require('./lib').vp('1440x900')));
    if (slow) await ctx.route(/sidequests\/.*\.mp4$/, async r => { await new Promise(x => setTimeout(x, 4000)); r.continue(); });
    const page = await ctx.newPage(); await page.goto(process.env.QA_BASE || 'http://127.0.0.1:4173/', { waitUntil: 'load' }); await prep(page);
    await page.evaluate(() => { const v = [...document.querySelectorAll('.sq__video')]; window.__sqv = v; });
    const probe = `(() => { const s = window.__sq; const cards = [...document.querySelectorAll('.sq__card')]; const v = cards[s.index].querySelector('video');
      return { i: s.index, state: s.state, manual: s.manual, el: Math.round(s.elapsed), vt: v ? Math.round(v.currentTime * 100) / 100 : null, vd: v && v.duration ? Math.round(v.duration * 100) / 100 : null,
        vpaused: v ? v.paused : null, x: Math.round(document.querySelector('.sq__gallery').scrollLeft), p: +getComputedStyle(document.querySelectorAll('.sq__dot')[s.index]).getPropertyValue('--p') || 0 }; })`;
    await scrollToEl(page, '.sq__gallery', -150);
    const tr = await page.evaluate(`__sample(${probe}, 30000)`);
    const advances = []; for (let i = 1; i < tr.length; i++) if (tr[i].i !== tr[i - 1].i) advances.push({ t: tr[i].t, from: tr[i - 1].i, to: tr[i].i, prevVideoT: tr[i - 1].vt, prevVideoD: tr[i - 1].vd, prevElapsed: tr[i - 1].el, stateAfter: tr[i].state });
    const dupes = advances.filter(a => a.to !== a.from + 1);
    // was the video cut before its end, or left frozen at its end before advancing?
    const cut = advances.filter(a => a.prevVideoD && a.prevVideoT < a.prevVideoD - 0.15).map(a => ({ from: a.from, at: a.prevVideoT, of: a.prevVideoD }));
    const after = await page.evaluate(`(${probe})()`);
    // motion duration of each advance
    const moves = advances.map(a => { const k = tr.findIndex(s => s.t === a.t); const end = tr.slice(k).findIndex((s, j, arr) => j > 2 && s.x === arr[j - 1].x && s.x === arr[j - 2].x); return end > 0 ? tr[k + end - 2].t - a.t : null; });
    // progress indicator vs video time (desync while the video is stalled / buffering)
    const desync = tr.filter(s => s.vd && s.state === 'playing').map(s => Math.abs(s.p - Math.min(1, s.vt / s.vd)));
    R[`sidequests-${slow ? 'slow-media' : 'normal'}`] = { advances, duplicateAdvances: dupes.length, videosCutBeforeEnd: cut, advanceMotionMs: moves,
      maxProgressVsVideoDesync: desync.length ? r2(Math.max(...desync)) : null, endState: after };
    await ctx.close();
  }
  if (want('sidequests')) { // interruptions: wheel during auto-advance, pause/resume, leave/return, dot spam
    const { ctx, page } = await open(b, '1440x900'); await prep(page);
    await scrollToEl(page, '.sq__gallery', -150); await page.waitForTimeout(800);
    // dot spam
    for (const i of [3, 1, 4, 2]) { await page.click(`.sq__dot:nth-child(${i + 1})`); await page.waitForTimeout(90); }
    await page.waitForTimeout(1200);
    const afterSpam = await page.evaluate(() => { const g = document.querySelector('.sq__gallery'); const c = [...document.querySelectorAll('.sq__card')]; return { index: __sq.index, state: __sq.state, x: g.scrollLeft, expect: c[__sq.index].offsetLeft - c[0].offsetLeft }; });
    // pause, leave, return → must stay paused
    await page.click('.sq__play'); const p1 = await page.evaluate(() => __sq.state);
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500); await scrollToEl(page, '.sq__gallery', -150); await page.waitForTimeout(600);
    const p2 = await page.evaluate(() => __sq.state);
    await page.click('.sq__play'); await page.waitForTimeout(200);
    // wheel horizontally in the middle of a dot jump → does the engine fight the user?
    await page.click('.sq__dot:nth-child(1)'); await page.waitForTimeout(900);
    const box = await page.locator('.sq__gallery').boundingBox();
    await page.click('.sq__dot:nth-child(4)'); await page.waitForTimeout(200);
    const xMid = await page.evaluate(() => document.querySelector('.sq__gallery').scrollLeft);
    const box2 = await page.locator('.sq__gallery').boundingBox();   // the click may have scrolled the page
    { const vh = page.viewportSize().height; await page.mouse.move(box2.x + box2.width / 2, (Math.max(box2.y, 0) + Math.min(box2.y + box2.height, vh)) / 2); }
    const fight = page.evaluate(`__sample(() => ({ x: Math.round(document.querySelector('.sq__gallery').scrollLeft), i: __sq.index, s: __sq.state }), 1500)`);
    for (let k = 0; k < 6; k++) { await page.mouse.wheel(-120, 0); await page.waitForTimeout(30); }
    const f = await fight;
    let reversals = 0; for (let i = 2; i < f.length; i++) { const d1 = f[i - 1].x - f[i - 2].x, d2 = f[i].x - f[i - 1].x; if (d1 * d2 < 0 && Math.abs(d1) > 2 && Math.abs(d2) > 2) reversals++; }
    await page.waitForTimeout(600);
    const settled = await page.evaluate(() => { const g = document.querySelector('.sq__gallery'); const c = [...document.querySelectorAll('.sq__card')]; return { index: __sq.index, state: __sq.state, x: Math.round(g.scrollLeft), snapped: c.some(cc => Math.abs(cc.offsetLeft - c[0].offsetLeft - g.scrollLeft) < 2) }; });
    R['sidequests-interruptions'] = { dotSpam: afterSpam, pausedState: p1, afterLeaveReturn: p2, wheelDuringJump: { xMid, directionReversals: reversals, settled, trace: f.filter((_, i) => i % 3 === 0) } };
    await ctx.close();
  }

  // ───────────────────────── My Book: determinism across scroll paths, distance, frame pacing, release
  if (want('book')) for (const vpn of ['1440x900', '390x844']) {
    const { ctx, page } = await open(b, vpn);
    await scrollToEl(page, '#my-book', -900); await page.waitForTimeout(300);
    await scrollToEl(page, '#my-book', 0); await page.waitForTimeout(1500); // let frames load
    const span = await page.evaluate(() => { const m = document.querySelector('.book__media'); const r = m.getBoundingClientRect(); const top = r.top + scrollY, vh = innerHeight;
      const s = top - 0.72 * vh, e = top + r.height / 2 - 0.4 * vh; return { start: Math.round(s), end: Math.round(e), distance: Math.round(e - s), mediaH: Math.round(r.height) }; });
    const frameAt = async y => { await page.evaluate(y => scrollTo(0, y), y); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); return page.evaluate(() => __book.frame); };
    const ys = []; for (let y = span.start - 40; y <= span.end + 40; y += 5) ys.push(y);
    const pathA = {}; for (const y of ys) pathA[y] = await frameAt(y);
    const pathB = {}; for (const y of [...ys].reverse()) pathB[y] = await frameAt(y);
    const shuffled = [...ys].sort(() => Math.random() - .5); const pathC = {}; for (const y of shuffled) pathC[y] = await frameAt(y);
    const mismatches = ys.filter(y => pathA[y] !== pathB[y] || pathA[y] !== pathC[y]).length;
    // frames per px and how long (px) each open spread rests fully open
    const spreadOpen = { 1: [0, 6], 2: [22, 22], 3: [38, 38], 4: [54, 54], 5: [70, 71], cover: [109, 111] };
    const restPx = {}; for (const [k, [a, z]] of Object.entries(spreadOpen)) restPx[k] = ys.filter(y => pathA[y] >= a && pathA[y] <= z).length * 5;
    const maxStep = Math.max(...ys.slice(1).map((y, i) => Math.abs(pathA[y] - pathA[ys[i]])));
    R[`book-${vpn}`] = { span, deterministicMismatches: mismatches, restPxPerSpread: restPx, maxFramesPer5px: maxStep,
      firstFrameAt: ys.find(y => pathA[y] > 0) - span.start, lastFrameAt: ys.find(y => pathA[y] === 111) - span.start,
      map: ys.filter((_, i) => i % 4 === 0).map(y => [y - span.start, pathA[y]]) };
    await ctx.close();
  }

  // ───────────────────────── Leadership: increments, overshoot, rapid input, wheel during animation, boundaries
  if (want('leadership')) for (const vpn of ['1440x900', '390x844']) {
    const { ctx, page } = await open(b, vpn); await prep(page);
    await scrollToEl(page, '.lead__gallery', -200); await page.waitForTimeout(600);
    const probe = `(() => { const t = document.querySelector('.lead__track'); const [p, n] = document.querySelectorAll('.lead__paddle'); return { x: Math.round(t.scrollLeft*10)/10, pd: p.disabled, nd: n.disabled }; })`;
    const info = await page.evaluate(() => ({ stops: __lead.stops(), max: (t => t.scrollWidth - t.clientWidth)(document.querySelector('.lead__track')) }));
    const tap = async sel => { if (vpn === '390x844') await page.tap(sel).catch(() => page.click(sel)); else await page.click(sel); };
    // single step timing
    const s1 = page.evaluate(`__sample(${probe}, 1200)`); await page.click('.lead__paddle[data-dir="1"]'); const st = await s1;
    const startMove = st.find(s => s.x !== st[0].x); const endMove = [...st].reverse().find((s, i, a) => i && s.x !== a[i - 1].x);
    // rapid: 6 clicks 60 ms apart from the start
    await page.evaluate(() => { const t = document.querySelector('.lead__track'); t.scrollLeft = 0; }); await page.waitForTimeout(500);
    const s2 = page.evaluate(`__sample(${probe}, 2600)`);
    for (let i = 0; i < 6; i++) { await page.click('.lead__paddle[data-dir="1"]', { force: true }).catch(() => {}); await page.waitForTimeout(60); }
    const rp = await s2; const xs = rp.map(s => s.x); let backwards = 0; for (let i = 1; i < xs.length; i++) if (xs[i] < xs[i - 1] - 0.5) backwards++;
    const final = xs[xs.length - 1];
    // wheel during an animation
    await page.evaluate(() => { document.querySelector('.lead__track').scrollLeft = 0; }); await page.waitForTimeout(500);
    const box = await page.locator('.lead__track').boundingBox(); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3);
    const s3 = page.evaluate(`__sample(${probe}, 1800)`); await page.click('.lead__paddle[data-dir="1"]'); await page.waitForTimeout(120);
    const box2 = await page.locator('.lead__track').boundingBox();   // the click may have scrolled the page
    const vh = page.viewportSize().height; await page.mouse.move(box2.x + box2.width / 2, (Math.max(box2.y, 0) + Math.min(box2.y + box2.height * 0.6, vh)) / 2);
    for (let k = 0; k < 5; k++) { await page.mouse.wheel(-80, 0); await page.waitForTimeout(30); }
    const wt = await s3; let rev = 0; for (let i = 2; i < wt.length; i++) { const d1 = wt[i - 1].x - wt[i - 2].x, d2 = wt[i].x - wt[i - 1].x; if (d1 * d2 < 0 && Math.abs(d1) > 1.5 && Math.abs(d2) > 1.5) rev++; }
    await page.waitForTimeout(800);
    const wEnd = await page.evaluate(`(${probe})()`);
    R[`leadership-${vpn}`] = { ...info, stepMs: startMove && endMove ? endMove.t - startMove.t : null, stepLanded: st[st.length - 1].x,
      rapid: { final, backwardsFrames: backwards, maxX: Math.max(...xs), overshootPx: r2(Math.max(0, Math.max(...xs) - final)), atStop: info.stops.some(s => Math.abs(s - final) < 1), endDisabled: rp[rp.length - 1] },
      wheelDuringStep: { directionReversals: rev, end: wEnd, atStop: info.stops.some(s => Math.abs(s - wEnd.x) < 1.5), trace: wt.filter((_, i) => i % 3 === 0).map(s => [s.t, s.x]) } };
    await ctx.close();
  }

  // ───────────────────────── Reduced motion: nothing autoplays or scrubs
  if (want('reduced')) {
    const { ctx, page } = await open(b, '1440x900', { reducedMotion: 'reduce' });
    await page.waitForTimeout(800);
    const rm = await page.evaluate(async () => {
      const out = {}; out.logoStatic = document.querySelector('#logos').dataset.static === 'true';
      out.heroVideoPaused = document.querySelector('.hero__video').paused;
      document.querySelector('.sq__gallery').scrollIntoView(); await new Promise(r => setTimeout(r, 900)); out.sqState = __sq.state;
      document.querySelector('#my-book').scrollIntoView(); await new Promise(r => setTimeout(r, 400)); out.bookMode = __book.mode;
      document.querySelector('#information').scrollIntoView(); await new Promise(r => setTimeout(r, 600)); out.infoVideoPaused = document.querySelector('#information video').paused;
      return out; });
    R.reducedMotion = rm; await ctx.close();
  }

  await b.close();
  const file = `motion/${label}${only.length ? '-' + only.join('-') : ''}.json`;
  save(file, { generated: new Date().toISOString(), results: R });
  const brief = JSON.parse(JSON.stringify(R, (k, v) => (k === 'trace' || k === 'openTrace' || k === 'map') ? undefined : v));
  console.log(JSON.stringify(brief, null, 1));
})();
