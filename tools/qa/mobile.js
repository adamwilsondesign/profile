// Stage 21 — mobile & tablet art-direction audit (browser emulation; see docs/qa/mobile/REPORT.md for limits).
// Usage: NODE_PATH=$(npm root -g) node tools/qa/mobile.js [viewport ...]
// Writes: docs/qa/mobile/<vp>/page.jpg (contact sheet of viewport-height frames, top → bottom), sections/*.jpg,
//         docs/qa/mobile/audit.json (per-viewport metrics: overflow, headline wrapping, touch targets, media crops).
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs'); const { execFileSync } = require('child_process');
const BASE = process.env.QA_BASE || 'http://127.0.0.1:4173/';
const OUT = path.join(__dirname, '../../docs/qa/mobile');
const TMP = process.env.TMPDIR_FRAMES || path.join(require('os').tmpdir(), 'mobile-frames');
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const VPS = {
  '375x667': { width: 375, height: 667, ua: IOS }, '390x844': { width: 390, height: 844, ua: IOS }, '430x932': { width: 430, height: 932, ua: IOS },
  '768x1024': { width: 768, height: 1024, ua: IPAD }, '1024x768': { width: 1024, height: 768, ua: IPAD },
};
const SECTIONS = ['#hero', '#logos', '#information', '#history', '#projects', '#side-quests', '#my-book', '#leadership', '#speaking', '#contact'];
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VPS);

(async () => {
  const b = await chromium.launch(); const audit = fs.existsSync(path.join(OUT, 'audit.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'audit.json'))) : {};
  for (const name of want) {
    const v = VPS[name]; const dir = path.join(OUT, name); fs.mkdirSync(path.join(dir, 'sections'), { recursive: true });
    const fdir = path.join(TMP, name); fs.rmSync(fdir, { recursive: true, force: true }); fs.mkdirSync(fdir, { recursive: true });
    const ctx = await b.newContext({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: v.ua });
    const p = await ctx.newPage(); await p.goto(BASE, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200);
    // pass 1: walk the page so lazy media load, then measure
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += Math.round(v.height * .5)) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(60); }
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600);
    const m = await p.evaluate((SECTIONS) => {
      const R = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; };
      const vis = e => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0 && r.width > 0 && r.height > 0; };
      const lines = e => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight));
      const heads = [...document.querySelectorAll('h1, h2:not(.visually-hidden), h3, .information__headline, .contact__header')].filter(vis).map(e => ({ sel: (e.className || e.tagName).toString().split(' ')[0], text: e.textContent.trim().slice(0, 40), size: parseFloat(getComputedStyle(e).fontSize), lines: lines(e), ...R(e) }));
      // touch targets: visible interactive elements; hit area includes ::before insets when present
      const targets = [...document.querySelectorAll('button, a[href], [role=tab], input, summary')].filter(vis).filter(e => getComputedStyle(e).pointerEvents !== 'none').map(e => {
        // layout size, not the transformed box: floating controls scale to 0.01 while out of view (D-034 pass)
        const r = e.getBoundingClientRect(); const b = getComputedStyle(e, '::before'); let w = e.offsetWidth || r.width, h = e.offsetHeight || r.height;
        if (b.content !== 'none' && b.position === 'absolute') { const i = parseFloat(b.top) || 0; if (i < 0) { w -= 2 * i; h -= 2 * i; } }
        return { sel: (e.className || e.tagName).toString().split(' ')[0], label: (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30), w: Math.round(w), h: Math.round(h), x: Math.round(r.x), y: Math.round(r.y + scrollY) };
      });
      const small = targets.filter(t => t.w < 44 || t.h < 44);
      // media crop: visible fraction of the source frame inside its box (object-fit: cover)
      const media = [...document.querySelectorAll('img, video, canvas')].filter(vis).filter(e => e.getBoundingClientRect().width > 150).map(e => {
        const r = e.getBoundingClientRect(); const nw = e.naturalWidth || e.videoWidth || e.width, nh = e.naturalHeight || e.videoHeight || e.height; const fit = getComputedStyle(e).objectFit;
        let shown = 1; if (nw && nh && fit === 'cover') { const s = Math.max(r.width / nw, r.height / nh); shown = +((r.width * r.height) / (nw * s * nh * s)).toFixed(2); }
        return { src: (e.currentSrc || e.getAttribute('aria-label') || e.tagName).split('/').pop().slice(0, 40), box: [Math.round(r.width), Math.round(r.height)], natural: [nw, nh], fit, shownFraction: shown };
      });
      const sections = Object.fromEntries(SECTIONS.map(s => { const e = document.querySelector(s); return [s, e ? R(e) : null]; }));
      const sa = getComputedStyle(document.documentElement).getPropertyValue('--safe-bottom');
      return { doc: { scrollWidth: document.documentElement.scrollWidth, innerWidth, scrollHeight: document.documentElement.scrollHeight }, heads, small, targetCount: targets.length, media, sections,
        viewportMeta: document.querySelector('meta[name=viewport]')?.content, safeAreaVarUsed: !!sa };
    }, SECTIONS);
    audit[name] = m;
    // pass 2: contact sheet, one frame per viewport height
    const frames = []; const H2 = m.doc.scrollHeight;
    for (let y = 0, i = 0; y < H2; y += v.height, i++) {
      await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(450);
      const f = path.join(fdir, `f${String(i).padStart(3, '0')}.jpg`); await p.screenshot({ path: f, quality: 55 }); frames.push(f);
    }
    const cols = v.width >= 768 ? 6 : 8;
    execFileSync('montage', [...frames, '-tile', `${cols}x`, '-geometry', `${Math.round(v.width / 2)}x+4+4`, '-background', '#888', '-quality', '62', path.join(dir, 'page.jpg')]);
    // per-section frames (section top at viewport top, then one viewport in)
    for (const s of SECTIONS) {
      const r = m.sections[s]; if (!r) continue;
      for (const [k, off] of [['a', 0], ['b', Math.min(v.height, Math.max(0, r.h - v.height))]]) {
        if (k === 'b' && off === 0) continue;
        await p.evaluate(y => scrollTo(0, y), r.y + off); await p.waitForTimeout(900);
        await p.screenshot({ path: path.join(dir, 'sections', `${s.slice(1)}-${k}.jpg`), quality: 62 });
      }
    }
    await ctx.close(); console.log(name, 'frames', frames.length, 'overflow', m.doc.scrollWidth - m.doc.innerWidth, 'small targets', m.small.length);
  }
  fs.writeFileSync(path.join(OUT, 'audit.json'), JSON.stringify(audit, null, 1));
  await b.close();
})();
