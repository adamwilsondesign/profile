// Stage 21 — recordings of the major touch interactions at 390×844 (Chromium emulation, CDP touch input).
// Usage: NODE_PATH=$(npm root -g) node tools/qa/mobile-record.js → docs/qa/recordings/mobile-<name>.mp4
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs'); const { execFileSync } = require('child_process');
const BASE = process.env.QA_BASE || 'http://127.0.0.1:4173/';
const OUT = path.join(__dirname, '../../docs/qa/recordings'); const TMP = path.join(require('os').tmpdir(), 'mrec'); fs.mkdirSync(TMP, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const SCENES = {
  // hero pin → lockup scrolls off → body copy → logo strip → Information square loop
  'hero-to-information': async (p, drag) => { await sleep(1800); for (let i = 0; i < 9; i++) { await drag(200, 700, 200, 380, 18, 14); await sleep(700); } },
  // History: swipe the chapter row, tap a chapter, swipe the cards, close
  'history': async (p, drag, to) => { await to('.history__stage', -60); await sleep(1200);
    const y = await p.evaluate(() => { const r = document.querySelector('.history__row').getBoundingClientRect(); return r.top + r.height / 2; });
    await drag(330, y, 90, y); await sleep(900); await drag(90, y, 330, y); await sleep(900);
    await p.tap('.history__row-pill:nth-child(3)'); await sleep(1500);
    const cy = await p.evaluate(() => { const r = document.querySelector('.history__track').getBoundingClientRect(); return r.top + r.height / 2; });
    await drag(330, cy, 70, cy); await sleep(1200); await drag(330, cy, 70, cy); await sleep(1200); await p.tap('.history__close'); await sleep(1500); },
  // Projects: scroll a tile, pass enters over the copy, open the case study, touch-scroll it, close → exact restore
  'project-modal': async (p, drag, to) => { await to('#project-halcyon', -40); await sleep(1000); for (let i = 0; i < 3; i++) { await drag(200, 700, 200, 420, 18, 14); await sleep(900); }
    await p.tap('#project-halcyon .pcta'); await sleep(1600); for (let i = 0; i < 6; i++) { await drag(200, 700, 200, 250, 18, 12); await sleep(700); }
    await p.tap('.cs__close'); await sleep(1600); },
  // Side Quests: swipe through cards (pauses), tap a dot (resumes)
  'side-quests': async (p, drag, to) => { await to('.sq__gallery', -110); await sleep(2500); await drag(340, 420, 60, 422); await sleep(1300); await drag(340, 420, 60, 422); await sleep(1300);
    await p.tap('.sq__dot:nth-child(1)'); await sleep(3000); },
  // My Book: the scroll-driven spread → cover, then Leadership swipes
  'book-leadership': async (p, drag, to) => { await to('#my-book', 0); await sleep(1000); for (let i = 0; i < 4; i++) { await drag(200, 650, 200, 450, 18, 16); await sleep(700); }
    await to('.lead__track', -150); await sleep(1000); const y = await p.evaluate(() => { const r = document.querySelector('.lead__tile').getBoundingClientRect(); return r.top + r.height / 2; });
    await drag(340, y, 60, y); await sleep(1200); await drag(340, y, 60, y); await sleep(1200); },
};

(async () => {
  const b = await chromium.launch(); const only = process.argv.slice(2);
  for (const [name, run] of Object.entries(SCENES)) {
    if (only.length && !only.includes(name)) continue;
    const dir = path.join(TMP, name); fs.mkdirSync(dir, { recursive: true });
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: UA, recordVideo: { dir, size: { width: 390, height: 844 } } });
    const p = await ctx.newPage(); await p.goto(BASE, { waitUntil: 'networkidle' });
    const cdp = await ctx.newCDPSession(p);
    const drag = async (x0, y0, x1, y1, n = 16, dt = 12) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
      for (let i = 1; i <= n; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / n, y: y0 + (y1 - y0) * i / n }] }); await sleep(dt); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    const to = async (sel, off) => { const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 900) { await p.evaluate(y => scrollTo(0, y), y); await sleep(20); }
      await p.evaluate(([s, o]) => scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY + o), [sel, off]); };
    await run(p, drag, to); const v = p.video(); await ctx.close();
    const src = await v.path(); const dst = path.join(OUT, `mobile-${name}.mp4`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', 'fps=30', '-c:v', 'libx264', '-crf', '30', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', dst]);
    console.log(name, '→', path.relative(process.cwd(), dst), Math.round(fs.statSync(dst).size / 1024), 'KB');
  }
  await b.close();
})();
