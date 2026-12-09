// Logo grid QA (D-041): 18 static marks, 3 rows × 6 (phones 6 × 3), no animation, no hover state.
const { chromium, open, save, shotPath } = require('./lib');
(async () => {
  const b = await chromium.launch(); const out = {}; let fail = 0;
  const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  — ' + d : ''}`); if (!ok) fail++; };
  for (const name of ['1920x1080', '1440x900', '1024x768', '768x1024', '390x844', '375x667']) {
    const { ctx, page } = await open(b, name); await page.waitForTimeout(600);
    await page.evaluate(() => document.getElementById('logos').scrollIntoView({ block: 'center' })); await page.waitForTimeout(600);
    const m = await page.evaluate(() => {
      const el = document.getElementById('logos'); const items = [...el.querySelectorAll('.logo-strip__grid > li')];
      const rects = items.map(li => li.getBoundingClientRect());
      const rows = [...new Set(rects.map(r => Math.round(r.top)))].length, cols = [...new Set(rects.map(r => Math.round(r.left)))].length;
      const anims = el.getAnimations({ subtree: true }).length;
      const marks = items.map(li => li.firstElementChild.getBoundingClientRect());
      return { count: items.length, rows, cols, anims, interactive: el.querySelectorAll('a, button, [tabindex]').length,
        overflowX: document.documentElement.scrollWidth - innerWidth, sectionH: Math.round(el.getBoundingClientRect().height),
        marksInsideCells: marks.every((r, i) => r.left >= rects[i].left - 1 && r.right <= rects[i].right + 1) };
    });
    // hover: computed style of a mark must not change
    const style = () => page.evaluate(() => { const s = getComputedStyle(document.querySelector('.logo-strip__grid > li > *')); return [s.color, s.opacity, s.transform, s.filter].join('|'); });
    const before = await style(); const box = await page.locator('.logo-strip__grid > li').first().boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(400); m.hoverUnchanged = before === await style();
    const phone = +name.split('x')[0] <= 734;
    check(`${name}: 18 marks`, m.count === 18, m.count);
    check(`${name}: grid ${phone ? '6 rows × 3' : '3 rows × 6'}`, phone ? m.rows === 6 && m.cols === 3 : m.rows === 3 && m.cols === 6, `${m.rows}×${m.cols}`);
    check(`${name}: not animated, not interactive`, m.anims === 0 && m.interactive === 0, `${m.anims} / ${m.interactive}`);
    check(`${name}: no hover state`, m.hoverUnchanged);
    check(`${name}: marks fit their cells, no overflow`, m.marksInsideCells && m.overflowX === 0, m.overflowX);
    await page.screenshot({ path: shotPath(`logo-strip/${name}.jpg`), type: 'jpeg', quality: 82 });
    out[name] = m; await ctx.close();
  }
  save('logo-strip/qa.json', out); console.log(`\n${fail ? fail + ' FAILED' : 'all passed'}`); await b.close(); process.exitCode = fail ? 1 : 0;
})();
