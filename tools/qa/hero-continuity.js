const { chromium, open } = require('./lib');
(async () => { const b = await chromium.launch(); const { page } = await open(b, '1440x900'); await page.waitForTimeout(1500); const seq = [];
 for (let i = 0; i < 37; i++) { await page.mouse.wheel(0, 40); await page.waitForTimeout(50); seq.push(await page.evaluate(() => [Math.round(scrollY), +document.querySelector('video').currentTime.toFixed(2)])); }
 require('fs').writeFileSync(require('path').join(__dirname, '../../docs/qa/hero/continuity.json'), JSON.stringify({ note: 'scrollY vs video.currentTime, wheel 40px/50ms at 1440x900 through pin and release', seq })); await b.close(); })();
