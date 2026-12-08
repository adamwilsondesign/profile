// QA helpers for our own site (same viewport matrix + DPR rules as the reference harness).
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const R = require('../reference-capture/lib');
const BASE = process.env.QA_BASE || 'http://127.0.0.1:4173/';
const OUT = path.join(__dirname, '../../docs/qa');           // committed measurements + our own screenshots
const vp = n => R.VIEWPORTS.find(v => v.name === n);
async function open(b, name, extra = {}) {
  const ctx = await b.newContext({ ...R.contextOptions(vp(name)), ...extra });
  const page = await ctx.newPage(); await page.goto(BASE + (extra.query || ''), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready); return { ctx, page };
}
const save = (rel, data) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof data === 'string' ? data : JSON.stringify(data, null, 1)); };
const shotPath = rel => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); return f; };
module.exports = { chromium, open, save, shotPath, vp, VIEWPORTS: R.VIEWPORTS, OUT };
