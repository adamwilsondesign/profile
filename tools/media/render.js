// Deterministic renderer for designed compositions (our own art direction; temporary media).
// still: node render.js still <url> <out.jpg|png> <w> <h> [dpr] [t]
// video: node render.js video <url> <out.mp4> <w> <h> <seconds> [fps]
// Animations are paused and stepped via the Web Animations API, so every frame is exact and loops are seamless.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
(async () => {
  const [mode, url, out, w, h, a5, a6] = process.argv.slice(2);
  const b = await chromium.launch(); const dpr = mode === 'still' ? +(a5 || 2) : 1;
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: dpr });
  await p.goto(url, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const seek = t => p.evaluate(t => { document.getAnimations().forEach(a => { a.pause(); a.currentTime = t * 1000; }); window.__seek && window.__seek(t); }, t);
  if (mode === 'still') { await seek(+(a6 || 0)); await p.waitForTimeout(100); await p.screenshot({ path: out, type: out.endsWith('png') ? 'png' : 'jpeg', quality: out.endsWith('png') ? undefined : 90 }); }
  else {
    const secs = +a5, fps = +(a6 || 30), dir = out + '.frames'; fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < secs * fps; i++) { await seek(i / fps); await p.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 94 }); }
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(dir, 'f%04d.jpg'), '-c:v', 'libx264', '-crf', '22', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out]);
    fs.rmSync(dir, { recursive: true });
  }
  await b.close(); console.log('rendered', out);
})();
