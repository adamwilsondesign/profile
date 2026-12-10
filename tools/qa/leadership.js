// Stage 14 — Leadership acceptance tests. Usage: NODE_PATH=$(npm root -g) node qa/leadership.js
const { chromium, open, save, shotPath } = require('./lib');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = { generated: new Date().toISOString(), geometry: {}, stops: {}, timing: {}, checks: [] };
const check = (name, pass, value) => { out.checks.push({ name, pass: !!pass, value }); if (!pass) console.log('FAIL', name, JSON.stringify(value)); };
const near = (a, b, tol = 1.5) => Math.abs(a - b) <= tol;

// docs/references/leadership/MEASUREMENTS.md. gap = last Book element bottom → header top (derived from both captures).
const REF = {
  '1920x1080': { headerX: 330, font: 48, cardGap: 48, widths: [833.3, 620, 833.3, 833.3], tile: 612, capW: 620, prev: 1500, next: 1554, sw: 3840, gap: 144, capFont: 17 },
  '1440x900': { headerX: 90, font: 48, cardGap: 48, widths: [833.3, 620, 833.3, 833.3], tile: 612, capW: 620, prev: 1260, next: 1314, sw: 3360, gap: 144, capFont: 17 },
  '1024x768': { headerX: 64, font: 40, cardGap: 40, widths: [590.7, 438, 590.7, 590.7], tile: 485.1, capW: 438, prev: 870, next: 924, sw: 2398, gap: 120, capFont: 17 },
  '768x1024': { headerX: 48, font: 40, cardGap: 40, widths: [441.3, 326, 441.3, 441.3], tile: 363.9, capW: 326, prev: 630, next: 684, sw: 1806, gap: 120, capFont: 17 },
  '390x844': { headerX: 24.4, font: 32, cardGap: 32, widths: [311.1, 311.1, 311.1, 311.1], tile: 390, capW: 311.1, prev: 275.6, next: 329.6, sw: 1353, gap: 112, capFont: 14 },
  '375x667': { headerX: 23.4, font: 32, cardGap: 32, widths: [299.1, 299.1, 299.1, 299.1], tile: 375, capW: 299.1, prev: 261.6, next: 315.6, sw: 1303, gap: 112, capFont: 14 },
};
const toSection = page => page.evaluate(() => scrollTo(0, document.querySelector('#leadership').offsetTop + 80));
const SL = page => page.evaluate(() => Math.round(document.querySelector('.lead__track').scrollLeft));
const btns = page => page.evaluate(() => [...document.querySelectorAll('.lead__paddle')].map(b => b.disabled));
const click = (page, i) => page.evaluate(i => document.querySelectorAll('.lead__paddle')[i].click(), i);
const settle = async page => { let last = -1; for (let k = 0; k < 40; k++) { const v = await SL(page); if (v === last) return v; last = v; await sleep(80); } return last; };

async function geometry(b, vpn) {
  const { ctx, page } = await open(b, vpn); await toSection(page); await sleep(500);
  // measure the settled layout: wait for the header entrance (reveal-up) to finish, not a fixed delay (D-043)
  await page.waitForFunction(() => { const c = getComputedStyle(document.querySelector('.lead__header')); return c.transform === 'none' && c.opacity === '1'; }, null, { timeout: 4000 }).catch(() => {});
  const g = await page.evaluate(() => {
    const q = s => document.querySelector(s), R = e => { const r = e.getBoundingClientRect(); return [+r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)]; };
    const h = q('.lead__header'), cards = [...document.querySelectorAll('.lead__card')], t = q('.lead__track');
    const prevEl = q('.book__actions'); const hr = h.getBoundingClientRect(), br = prevEl.getBoundingClientRect();
    const rg = document.createRange(); rg.selectNodeContents(h); const tr = rg.getBoundingClientRect();
    return { header: [+tr.x.toFixed(1), +hr.y.toFixed(1), +tr.width.toFixed(1), +hr.height.toFixed(1)], font: parseFloat(getComputedStyle(h).fontSize), cards: cards.map(R), tiles: [...document.querySelectorAll('.lead__tile')].map(R),
      caps: [...document.querySelectorAll('.lead__caption')].map(c => [...R(c), parseFloat(getComputedStyle(c).paddingTop), parseFloat(getComputedStyle(c).paddingLeft), parseFloat(getComputedStyle(c).fontSize)]),
      paddles: [...document.querySelectorAll('.lead__paddle')].map(R), sw: t.scrollWidth, gap: +(hr.top - br.bottom).toFixed(1),
      overflow: document.documentElement.scrollWidth - innerWidth, radius: getComputedStyle(q('.lead__tile')).borderRadius };
  });
  out.geometry[vpn] = g; const r = REF[vpn]; const c0 = g.cards[0];
  check(`${vpn} header x / size`, near(g.header[0], r.headerX) && g.font === ({ 48: 88, 40: 64, 32: 44 })[r.font], [g.header[0], g.font]);   // D-045: section headers set at 88/80, 64/58, 44/40
  check(`${vpn} header → first card`, near(c0[1] - (g.header[1] + g.header[3]), r.cardGap), c0[1] - (g.header[1] + g.header[3]));
  check(`${vpn} card x = content column, widths, 20 px gaps`, near(c0[0], r.headerX) && g.cards.every((c, i) => near(c[2], r.widths[i])) && g.cards.slice(1).every((c, i) => near(c[0] - (g.cards[i][0] + g.cards[i][2]), 20)), g.cards.map(c => c[2]));
  check(`${vpn} tile height + square corners (D-041)`, g.tiles.every(t => near(t[3], r.tile)) && g.radius === '0px', [g.tiles[0][3], g.radius]);
  check(`${vpn} caption width, 32/29 top, 16 inset, size`, g.caps.every((c, i) => near(c[2], Math.min(r.capW, g.cards[i][2])) && c[5] === 16 && c[6] === r.capFont) && near(g.caps[0][4], r.capFont === 14 ? 29 : 32, .1), g.caps.map(c => [c[2], c[4], c[5], c[6]]));
  const cardsBottom = Math.max(...g.cards.map(c => c[1] + c[3]));
  check(`${vpn} paddles 36 px at reference x, 22 px below the cards`, near(g.paddles[0][0], r.prev) && near(g.paddles[1][0], r.next) && g.paddles.every(p => p[2] === 36 && near(p[1], cardsBottom + 22)), g.paddles);
  check(`${vpn} scrollWidth = reference (same card widths)`, near(g.sw, r.sw, 2), [g.sw, r.sw]);
  check(`${vpn} gap after the Book block`, near(g.gap, r.gap), [g.gap, r.gap]);
  check(`${vpn} no page horizontal overflow`, g.overflow <= 0, g.overflow);
  await ctx.close();
}

async function stops(b, vpn, expect) {
  const { ctx, page } = await open(b, vpn); await toSection(page); await sleep(500);
  // measure the settled layout: wait for the header entrance (reveal-up) to finish, not a fixed delay (D-043)
  await page.waitForFunction(() => { const c = getComputedStyle(document.querySelector('.lead__header')); return c.transform === 'none' && c.opacity === '1'; }, null, { timeout: 4000 }).catch(() => {});
  const seq = [await SL(page)], states = [await btns(page)];
  await page.screenshot({ path: shotPath(`leadership/${vpn}-stop-0.jpg`), quality: 80 });
  for (let i = 1; i <= 4; i++) {
    await click(page, 1); const t0 = Date.now(); const samples = [];
    while (Date.now() - t0 < 1400) { samples.push([Date.now() - t0, await SL(page)]); await sleep(40); }
    seq.push(await settle(page)); states.push(await btns(page));
    if (i === 1) out.timing[vpn] = samples;
    if (i <= 3) await page.screenshot({ path: shotPath(`leadership/${vpn}-stop-${i}.jpg`), quality: 80 });
  }
  const back = []; for (let i = 0; i < 4; i++) { await click(page, 0); await sleep(1000); back.push(await settle(page)); }
  out.stops[vpn] = { forward: seq, back, states };
  if (expect) check(`${vpn} stop sequence ${expect.join(' → ')}`, JSON.stringify(seq.slice(0, expect.length)) === JSON.stringify(expect), seq);
  check(`${vpn} finite: Prev disabled at start, Next disabled at end, extra Next does nothing`, states[0][0] && !states[0][1] && states[3][1] && !states[3][0] && seq[4] === seq[3], { states, seq });
  check(`${vpn} backward mirrors forward stops, Prev disabled again at 0`, JSON.stringify(back) === JSON.stringify(seq.slice(0, 3).reverse().concat([seq[0]])) && (await btns(page))[0], { back, seq });
  const s = out.timing[vpn]; const done = s.find(([, v]) => v === seq[1]);
  check(`${vpn} step animation 600–900 ms, eased`, done && done[0] >= 550 && done[0] <= 950, done);
  await ctx.close();
}

async function rapid(b) {
  const { ctx, page } = await open(b, '1440x900'); await toSection(page); await sleep(500);
  for (let i = 0; i < 4; i++) { await click(page, 1); await sleep(60); }
  const end = await settle(page); const st = await page.evaluate(() => window.__lead.stops());
  check('rapid input (4 clicks / 60 ms): lands exactly on a stop, never past the end', st.includes(end) && end <= st[st.length - 1], { end, st });
  for (let i = 0; i < 8; i++) { await click(page, 0); await sleep(30); }
  const start = await settle(page); check('rapid Prev ×8 lands exactly at 0 (no overshoot)', start === 0, start);
  await ctx.close();
}

async function keyboard(b) {
  const { ctx, page } = await open(b, '1440x900'); await toSection(page); await sleep(500);
  await page.focus('.lead__paddle[data-dir="1"]'); await page.keyboard.press('Enter'); const a = await settle(page);
  await page.keyboard.press('Space'); const c = await settle(page);
  await page.focus('.lead__track'); await page.keyboard.press('ArrowLeft'); const d = await settle(page);
  const y0 = await page.evaluate(() => scrollY);
  check('keyboard: Enter / Space on Next advance one stop each; ArrowLeft on the gallery goes back one', a === 853 && c === 1493 && d === 853, [a, c, d]);
  check('keyboard navigation does not scroll the page', y0 === await page.evaluate(() => scrollY), y0);
  // no autoplay
  const s0 = await SL(page); await sleep(5000); check('no autoplay: position unchanged after 5 s', s0 === await SL(page), s0);
  await ctx.close();
}

async function swipe(b) {
  const { ctx, page } = await open(b, '390x844'); await toSection(page); await sleep(500);
  const y = await page.evaluate(() => document.querySelector('.lead__tile').getBoundingClientRect().top + 150);
  const cdp = await ctx.newCDPSession(page); const T = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await T('touchStart', 330); for (let x = 320; x >= 120; x -= 10) { await T('touchMove', x); await sleep(10); } await T('touchEnd'); await sleep(1200);
  const s1 = await settle(page), st = await page.evaluate(() => window.__lead.stops()), bs = await btns(page);
  check('390 native swipe snaps to a stop and enables Prev', st.some(v => near(v, s1)) && s1 > 0 && !bs[0], { s1, st, bs });
  for (let k = 0; k < 4; k++) { await T('touchStart', 340); for (let x = 330; x >= 40; x -= 15) { await T('touchMove', x); await sleep(8); } await T('touchEnd'); await sleep(900); }
  const s2 = await settle(page), b2 = await btns(page);
  check('390 swiping to the end disables Next (finite, no wrap)', near(s2, st[st.length - 1]) && b2[1], { s2, b2 });
  await page.screenshot({ path: shotPath('leadership/390x844-end.jpg'), quality: 80 });
  await ctx.close();
}

async function reduced(b) {
  const { ctx, page } = await open(b, '1440x900', { reducedMotion: 'reduce' }); await toSection(page); await sleep(400);
  await click(page, 1); await sleep(50); const v = await SL(page);
  check('reduced motion: paddle jumps instantly to the next stop', v === 853, v);
  await ctx.close();
}

async function content(b) {
  const { ctx, page } = await open(b, '1440x900');
  const r = await page.evaluate(() => ({ n: document.querySelectorAll('.lead__card').length, legal: [...document.querySelectorAll('.lead__legal')].map(l => /Temporary photograph/.test(l.textContent)),
    lazy: [...document.querySelectorAll('.lead__tile img')].map(i => i.loading), alts: [...document.querySelectorAll('.lead__tile img')].every(i => i.alt.length > 10),
    region: document.querySelector('.lead__gallery').getAttribute('role'), labels: [...document.querySelectorAll('.lead__paddle')].map(b => b.getAttribute('aria-label')),
    figures: document.querySelectorAll('.lead__card figure figcaption').length }));
  check('four partner showcases, no on-page temporary-photograph line (D-035)', r.n === 4 && r.legal.length === 0, r);
  check('accessibility: labelled region, figures with captions, alt text, named paddles', r.region === 'region' && r.figures === 4 && r.alts && r.labels.join() === 'Previous partner,Next partner', r);
  check('images beyond the first two cards are lazy', r.lazy.join() === 'auto,auto,lazy,lazy', r.lazy);
  await ctx.close();
}

(async () => {
  const b = await chromium.launch();
  for (const v of Object.keys(REF)) await geometry(b, v);
  await stops(b, '1440x900', [0, 853, 1493, 1920]); await stops(b, '1024x768'); await stops(b, '390x844');
  await rapid(b); await keyboard(b); await swipe(b); await reduced(b); await content(b);
  await b.close();
  out.summary = { passed: out.checks.filter(c => c.pass).length, failed: out.checks.filter(c => !c.pass).length };
  save('leadership/qa.json', out); console.log(out.summary);
})();
