const { chromium } = require('playwright'); const L = require('./lib'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const vpn of ['1440x900', '1920x1080', '1024x768', '390x844']) {
    const vp = L.VIEWPORTS.find(v => v.name === vpn);
    const ctx = await b.newContext(L.contextOptions(vp)); const p = await ctx.newPage();
    await L.load(p, 'https://www.apple.com/apple-vision-pro/');
    const sec = await L.docTop(p, '.subsection-entertainment'); await L.progressiveScrollTo(p, sec.top - 300);
    const r = {};
    // 1) CSS rules touching portal geometry
    if (vpn === '1440x900') r.rules = await p.evaluate(() => {
      const keys = /portal|subsection-entertainment|headline-lockup|scroll-container|sticky-element|video-container|type-portal|section-experiences|video-wrapper|inline-media-ui|video-attribution|headline-wrapper/;
      const outR = []; const walk = (rules, media) => { for (const ru of rules) { try { if (ru.cssRules && ru.media) walk(ru.cssRules, ru.media.mediaText); else if (ru.cssRules && ru.conditionText) walk(ru.cssRules, ru.conditionText); else if (ru.selectorText && keys.test(ru.selectorText) && !/drawer|gallery|card/.test(ru.selectorText)) outR.push((media ? '@' + media + ' ' : '') + ru.cssText.slice(0, 600)); } catch (e) {} } };
      for (const ss of document.styleSheets) { try { walk(ss.cssRules, ''); } catch (e) {} } return outR; });
    // 2) data-anim attributes inside subsection
    r.anim = await p.evaluate(() => [...document.querySelectorAll('.subsection-entertainment *, .subsection-entertainment')].flatMap(e => [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => `${e.tagName.toLowerCase()}.${(typeof e.className === 'string' ? e.className : '').split(' ').slice(0, 2).join('.')} ${a.name}=${a.value.slice(0, 400)}`)).filter(s => !/data-src|data-analytics|data-lazy/.test(s)).slice(0, 60));
    // 3) layout offsets, pseudo elements, through scroll
    const probe = () => p.evaluate(() => {
      const q = s => document.querySelector('.subsection-entertainment ' + s);
      const els = { sub: document.querySelector('.subsection-entertainment'), lockup: q('.headline-lockup'), sc: q('.scroll-container'), st: q('.sticky-element'), vc: q('.sticky-element .video-container'), vw: q('.sticky-element .video-wrapper'), video: q('#entertainment-video'), ui: q('.sticky-element .inline-media-ui'), attr: q('.video-attribution-wrapper'), pc: q('.portal-content') };
      const o = { sy: Math.round(scrollY) };
      for (const [k, e] of Object.entries(els)) { if (!e) continue; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); const a = getComputedStyle(e, '::after'); const bf = getComputedStyle(e, '::before');
        o[k] = { vt: Math.round(r.top), h: Math.round(r.height), op: cs.opacity, tf: cs.transform === 'none' ? '' : cs.transform, filter: cs.filter === 'none' ? '' : cs.filter, bg: cs.backgroundImage !== 'none' ? cs.backgroundImage.slice(0, 120) : (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : ''), mt: cs.marginTop, pt: cs.paddingTop, pb: cs.paddingBottom, cssH: cs.height,
          after: (a.content !== 'none' && a.content !== 'normal') ? { content: a.content, bg: a.backgroundImage.slice(0, 160) + ' ' + a.backgroundColor, op: a.opacity, pos: a.position, h: a.height, top: a.top, bottom: a.bottom, z: a.zIndex } : null,
          before: (bf.content !== 'none' && bf.content !== 'normal') ? { content: bf.content, bg: bf.backgroundImage.slice(0, 160) + ' ' + bf.backgroundColor, op: bf.opacity, h: bf.height } : null }; }
      return o; });
    r.trace = [];
    const top = sec.top; for (let y = top - vp.height * 1.3; y <= top + vp.height * 1.2; y += 30) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(90); r.trace.push(await probe()); }
    // 4) fine screenshots for the sequence (1440 + 390): every 80px
    if (['1440x900', '390x844'].includes(vpn)) { const { shots } = L.outDirs('hero'); let i = 0; for (let y = top - vp.height * 1.1; y <= top + vp.height * 0.9; y += 80) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(250); await p.screenshot({ path: `${shots}/seq-${vpn}-${String(i++).padStart(3, '0')}_rel${Math.round(y - top)}.jpg`, type: 'jpeg', quality: 70 }); } }
    out[vpn] = r; await ctx.close();
  }
  L.save(L.outDirs('hero').data, 'deep.json', out); await b.close(); console.log('ok');
})();
