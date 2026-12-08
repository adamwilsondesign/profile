// Stage 16 — full-page creative-direction walkthrough.
// Scrolls the real page one viewport at a time (so sticky / pinned sections are captured in their live state),
// saves each frame, stitches a "scroll strip" homepage image, and records per-section geometry + surfaces.
// Usage: NODE_PATH=$(npm root -g) node tools/qa/creative.js <label> [viewport ...]
//   → docs/qa/creative/<label>/<vp>/{f00.jpg…, strip.jpg, sections.json}
const { chromium, open, shotPath, save } = require('./lib');
const { execFileSync } = require('child_process');
const path = require('path'); const fs = require('fs');
const label = process.argv[2] || 'before';
const vps = process.argv.slice(3).length ? process.argv.slice(3) : ['1440x900', '390x844'];

(async () => {
  const b = await chromium.launch();
  for (const vpn of vps) {
    const { ctx, page } = await open(b, vpn);
    const H = page.viewportSize().height;
    // Geometry of every top-level block, plus headline metrics.
    const sections = await page.evaluate(() => [...document.querySelectorAll('main > section, body > footer')].map(s => {
      const r = s.getBoundingClientRect(); const cs = getComputedStyle(s);
      const h = s.querySelector('h1, h2'); const hc = h && getComputedStyle(h); const hr = h && h.getBoundingClientRect();
      return { id: s.id || s.tagName.toLowerCase(), top: Math.round(r.top + scrollY), height: Math.round(r.height),
        bg: cs.backgroundColor, padTop: cs.paddingTop, padBottom: cs.paddingBottom,
        heading: h ? { text: h.innerText.replace(/\n/g, ' / '), size: hc.fontSize, lh: hc.lineHeight, weight: hc.fontWeight,
          align: hc.textAlign, left: Math.round(hr.left), topInSection: Math.round(hr.top - r.top) } : null };
    }));
    const docH = await page.evaluate(() => document.documentElement.scrollHeight);
    const dir = shotPath(`creative/${label}/${vpn}/x`).replace(/x$/, '');
    fs.readdirSync(dir).filter(f => /^f\d+\.jpg$/.test(f)).forEach(f => fs.unlinkSync(path.join(dir, f)));
    const frames = [];
    for (let y = 0, i = 0; y < docH; y += H, i++) {
      // Progressive scroll so scroll-linked sections (hero scrim, book frames) update as a user would see them.
      await page.evaluate(async (target) => {
        const step = 120; while (Math.abs(scrollY - target) > 1) { scrollTo(0, scrollY + Math.sign(target - scrollY) * Math.min(step, Math.abs(target - scrollY)));
          await new Promise(r => requestAnimationFrame(r)); if (scrollY >= document.documentElement.scrollHeight - innerHeight) break; } }, y);
      await page.waitForTimeout(700);
      const actual = await page.evaluate(() => scrollY);
      const f = path.join(dir, `f${String(i).padStart(2, '0')}.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 72 });
      frames.push({ f, y, actual });
    }
    // Stitch: crop the overlap of the last frame (page end) so the strip equals the document height.
    const last = frames[frames.length - 1];
    const overlap = last.y - last.actual;
    const args = [];
    frames.forEach((fr, idx) => { if (idx === frames.length - 1 && overlap > 0) args.push('(', fr.f, '-crop', `x${H - overlap}+0+${overlap}`, ')'); else args.push(fr.f); });
    const strip = path.join(dir, 'strip.jpg');
    const width = page.viewportSize().width;
    execFileSync('convert', [...args, '-append', '-resize', `${Math.min(width, 480)}x`, '-quality', '70', strip]);
    save(`creative/${label}/${vpn}/sections.json`, { generated: new Date().toISOString(), docH, viewport: page.viewportSize(), sections,
      frames: frames.map(fr => ({ file: path.basename(fr.f), y: fr.y, actual: fr.actual })) });
    console.log(vpn, 'docH', docH, 'frames', frames.length);
    await ctx.close();
  }
  await b.close();
})();
