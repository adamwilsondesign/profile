// Reference capture harness — shared helpers.
// Research tooling only: captures Apple reference pages for private measurement.
// Screenshots are written to docs/references/_captures (gitignored, never committed or deployed).
const fs = require('fs');
const path = require('path');

const VIEWPORTS = [
  { name: '1920x1080', width: 1920, height: 1080, mobile: false },
  { name: '1440x900', width: 1440, height: 900, mobile: false },
  { name: '1280x800', width: 1280, height: 800, mobile: false },
  { name: '1024x768', width: 1024, height: 768, mobile: false },
  { name: '768x1024', width: 768, height: 1024, mobile: true },
  { name: '430x932', width: 430, height: 932, mobile: true },
  { name: '390x844', width: 390, height: 844, mobile: true },
  { name: '375x667', width: 375, height: 667, mobile: true },
];

const IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const IPAD_UA = 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

function contextOptions(vp) {
  const o = { viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 };
  if (vp.mobile) { o.isMobile = true; o.hasTouch = true; o.userAgent = vp.width >= 768 ? IPAD_UA : IOS_UA; }
  return o;
}

const ROOT = path.resolve(__dirname, '../../docs/references');
function outDirs(section) {
  const data = path.join(ROOT, section, 'data');
  const shots = path.join(ROOT, '_captures', section);
  fs.mkdirSync(data, { recursive: true }); fs.mkdirSync(shots, { recursive: true });
  return { data, shots };
}

async function load(page, url) {
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(800);
}

// Scroll progressively so lazy loaders / scroll observers fire as they would for a user.
async function progressiveScrollTo(page, y) {
  const vh = await page.evaluate(() => innerHeight);
  const cur = await page.evaluate(() => scrollY);
  const step = Math.max(200, vh * 0.6) * (y >= cur ? 1 : -1);
  for (let s = cur; y >= cur ? s < y : s > y; s += step) { await page.evaluate(v => scrollTo(0, v), s); await page.waitForTimeout(90); }
  await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(400);
}

async function docTop(page, sel) {
  return page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { top: r.top + scrollY, height: r.height, bottom: r.bottom + scrollY }; }, sel);
}

// Measure named selectors: rect (viewport + document), computed styles. Text styles only for text-bearing nodes.
async function measure(page, keys) {
  return page.evaluate((keys) => {
    const STY = ['display', 'position', 'top', 'zIndex', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color', 'textAlign', 'backgroundColor', 'borderRadius', 'overflow', 'overflowX', 'scrollSnapType', 'scrollSnapAlign', 'objectFit', 'objectPosition', 'opacity', 'transform', 'clipPath', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'marginTop', 'marginBottom', 'gap', 'columnGap', 'width', 'height', 'maxWidth', 'backdropFilter', 'boxShadow', 'transition'];
    const out = {};
    for (const [name, sel] of Object.entries(keys)) {
      const els = [...document.querySelectorAll(sel)];
      out[name] = els.slice(0, 12).map(e => {
        const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); const st = {};
        for (const k of STY) { const v = cs[k]; if (v !== undefined && v !== '' && v !== 'none' && v !== 'normal' && v !== 'auto' && v !== '0px' && !(k === 'opacity' && v === '1')) st[k] = v; }
        const m = { rect: { x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, docY: Math.round(r.y + scrollY) }, style: st };
        const t = e.innerText ? e.innerText.trim().replace(/\s+/g, ' ') : '';
        if (t && t.length < 400) m.text = t;
        if (e.tagName === 'VIDEO') m.video = { src: (e.currentSrc || '').replace(/^.*\/(v|images)\//, ''), duration: e.duration, currentTime: Math.round(e.currentTime * 100) / 100, paused: e.paused, loop: e.loop, muted: e.muted, autoplay: e.autoplay, videoWidth: e.videoWidth, videoHeight: e.videoHeight };
        if (e.tagName === 'IMG') m.img = { src: (e.currentSrc || '').split('/').pop(), naturalWidth: e.naturalWidth, naturalHeight: e.naturalHeight };
        const aria = e.getAttribute('aria-label'); if (aria) m.aria = aria;
        const cls = typeof e.className === 'string' ? e.className : ''; if (cls) m.class = cls;
        if (e.disabled !== undefined) m.disabled = e.disabled;
        if (e.scrollWidth > e.clientWidth + 2) m.scroll = { scrollLeft: e.scrollLeft, scrollWidth: e.scrollWidth, clientWidth: e.clientWidth };
        return m;
      });
    }
    out._page = { scrollY, innerWidth, innerHeight, dpr: devicePixelRatio, bodyBg: getComputedStyle(document.body).backgroundColor, docHeight: document.documentElement.scrollHeight };
    return out;
  }, keys);
}

// Lightweight per-frame probe for scroll traces.
async function probe(page, keys) {
  return page.evaluate((keys) => {
    const o = { sy: Math.round(scrollY) };
    for (const [name, sel] of Object.entries(keys)) {
      const e = document.querySelector(sel); if (!e) { o[name] = null; continue; }
      const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
      const v = { t: Math.round(r.top), x: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height) };
      if (cs.opacity !== '1') v.op = +(+cs.opacity).toFixed(3);
      if (cs.transform !== 'none') v.tf = cs.transform.replace(/matrix\((.*)\)/, '$1').split(',').map(n => +(+n).toFixed(3)).join(',');
      if (cs.clipPath && cs.clipPath !== 'none') v.clip = cs.clipPath;
      if (e.tagName === 'VIDEO') { v.ct = Math.round(e.currentTime * 100) / 100; v.paused = e.paused; }
      if (e.scrollWidth > e.clientWidth + 2) v.sl = Math.round(e.scrollLeft);
      o[name] = v;
    }
    return o;
  }, keys);
}

async function scrollTrace(page, from, to, step, keys, wait = 120) {
  const rows = [];
  for (let y = from; y <= to; y += step) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(wait); rows.push(await probe(page, keys)); }
  return rows;
}

async function shot(page, file, opts = {}) {
  await page.screenshot({ path: file, type: 'jpeg', quality: 72, ...opts }).catch(e => console.error('shot fail', file, e.message));
}

function save(dir, name, obj) { fs.writeFileSync(path.join(dir, name), JSON.stringify(obj, null, 1)); }

module.exports = { VIEWPORTS, contextOptions, outDirs, load, progressiveScrollTo, docTop, measure, probe, scrollTrace, shot, save };
