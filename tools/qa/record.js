// Records a wheel-driven scroll plan. Usage: node record.js <name> <viewport> '<plan json>' [query]
// plan: [[deltaY, steps, waitMs], ["click", selector], ["wait", ms], ["scrollTo", y]]
const { chromium, vp, shotPath } = require('./lib'); const R = require('../reference-capture/lib'); const fs = require('fs'); const path = require('path');
(async () => {
  const [name, vpn, planJson, query = ''] = process.argv.slice(2); const v = vp(vpn); const plan = JSON.parse(planJson);
  const dir = path.dirname(shotPath(`recordings/${name}.tmp`)); const tmp = path.join(dir, '_tmp-' + name); fs.mkdirSync(tmp, { recursive: true });
  const b = await chromium.launch(); const scale = v.width > 1000 ? 0.6667 : 1;
  const ctx = await b.newContext({ ...R.contextOptions(v), recordVideo: { dir: tmp, size: { width: Math.round(v.width * scale), height: Math.round(v.height * scale) } } });
  const p = await ctx.newPage(); await p.goto((process.env.QA_BASE || 'http://127.0.0.1:4173/') + query, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  const touch = v.mobile;
  for (const s of plan) {
    if (s[0] === 'click') { await p.click(s[1]); continue; }
    if (s[0] === 'wait') { await p.waitForTimeout(s[1]); continue; }
    if (s[0] === 'scrollTo') { await p.evaluate(y => scrollTo(0, y), s[1]); continue; }
    if (s[0] === 'eval') { await p.evaluate(s[1]); continue; }
    const [dy, steps, wait] = s;
    for (let i = 0; i < steps; i++) { if (touch) await p.evaluate(d => scrollBy(0, d), dy); else await p.mouse.wheel(0, dy); await p.waitForTimeout(wait); }
  }
  await p.waitForTimeout(500); const vid = await p.video().path(); await ctx.close(); await b.close();
  const out = shotPath(`recordings/${name}.mp4`);
  require('child_process').execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', vid, '-c:v', 'libx264', '-crf', '30', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  fs.rmSync(tmp, { recursive: true }); console.log('saved', out);
})();
