// Stage 15 — provisional Final CTA + Footer, and whole-homepage verification.
// Usage: NODE_PATH=$(npm root -g) node tools/qa/homepage.js   → docs/qa/homepage/{qa.json, screenshots}
const { chromium, open, save, shotPath, VIEWPORTS } = require('./lib');
const { execFileSync } = require('child_process');
const ORDER = ['hero', 'logos', 'information', 'history', 'projects', 'side-quests', 'my-book', 'leadership', 'contact'];
const out = { generated: new Date().toISOString(), pages: {}, anchors: {}, transition: {}, checks: [] };
const check = (name, ok, detail) => { out.checks.push({ name, ok: !!ok, detail }); if (!ok) console.log('FAIL', name, detail ?? ''); };

async function structure(b, vpn) {
  const { ctx, page } = await open(b, vpn);
  const s = await page.evaluate(() => {
    const main = document.querySelector('main');
    const ids = [...main.children].map(e => e.id || e.tagName.toLowerCase());
    const foot = document.querySelector('body > footer');
    const links = [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
    const contact = document.getElementById('contact');
    return {
      ids, mainLast: main.lastElementChild?.id, footerAfterMain: !!foot && foot.previousElementSibling === main,
      footerRole: foot ? (foot.closest('main, article, section') ? 'nested' : 'contentinfo') : null,
      footerText: foot?.innerText, footerLinks: foot ? foot.querySelectorAll('a').length : -1,
      footerLinkList: foot ? [...foot.querySelectorAll('a')].map(a => a.textContent + a.getAttribute('href')).join(',') : '',
      contactHeading: contact?.querySelector('h2')?.innerText, contactFields: contact ? [...contact.querySelectorAll('input, textarea')].map(e => e.name + (e.required ? '*' : '')).join(',') : '',
      contactSubmit: !!contact?.querySelector('button[type=submit]'), contactAction: contact?.querySelector('form')?.getAttribute('action'),
      awards: [...document.querySelectorAll('#information .award .visually-hidden')].map(c => c.innerText.replace(/\s+/g, ' ')).join(' | '),
      awardsSplit: (() => { const c = document.querySelector('.information__split .information__copy')?.getBoundingClientRect(), a = document.querySelector('.information__split .awards')?.getBoundingClientRect(); return !!c && !!a && (a.left >= c.right - 1 || a.top >= c.bottom - 1); })(),
      sig: !!document.querySelector('.hero__logo svg path') && !!document.querySelector('.nav__logo svg path'),
      folios: document.querySelectorAll('.folio').length,
      banners: [...document.querySelectorAll('header, [role=banner], [role=navigation], nav')].filter(e => !e.closest('footer')).length,
      navLinks: [...document.querySelectorAll('.nav__links a')].map(a => a.textContent + a.getAttribute('href')).join(','),
      navLogo: !!document.querySelector('.nav__inner > .nav__logo'),
      navFixed: (n => !!n && getComputedStyle(n).position === 'fixed' && n.getBoundingClientRect().top === 0)(document.querySelector('header.nav')),
      fixedTop: [...document.querySelectorAll('body *')].filter(e => { const c = getComputedStyle(e); return c.position === 'fixed' && e.offsetParent !== null && e.getBoundingClientRect().top < 80 && e.tagName !== 'DIALOG'; }).length,
      links, mailOrTel: links.filter(h => /^(mailto|tel):/i.test(h)).length,
      ariaHiddenRunout: [...main.children].filter(e => e.getAttribute('aria-hidden') === 'true' && !e.id).length,
      docH: document.documentElement.scrollHeight, footBottom: foot ? Math.round(foot.getBoundingClientRect().bottom + scrollY) : null,
      h1: document.querySelectorAll('h1').length, h2: [...document.querySelectorAll('main h2')].length,
      year: new Date().getFullYear(),
    };
  });
  out.pages[vpn] = s;
  check(`${vpn}: homepage order`, JSON.stringify(s.ids) === JSON.stringify(ORDER), s.ids.join(' → '));
  check(`${vpn}: no dev run-out (main ends with #contact)`, s.mainLast === 'contact' && s.ariaHiddenRunout === 0);
  check(`${vpn}: footer follows <main> as contentinfo`, s.footerAfterMain && s.footerRole === 'contentinfo');
  check(`${vpn}: footer bottom is the page end`, Math.abs(s.docH - s.footBottom) <= 1, `${s.footBottom} / ${s.docH}`);
  check(`${vpn}: footer identity + copyright year`, /Adam Wilson/i.test(s.footerText) && s.footerText.includes(`© ${s.year}`));
  check(`${vpn}: footer links are the user's nav, nothing invented`, s.footerLinkList === 'Intro#information,History#history,Projects#projects,Writing#my-book,Leadership#leadership,Contact#contact', s.footerLinkList);
  check(`${vpn}: three awards beside/below the Information copy (D-042)`, /EMMY AWARD, DIGITAL INNOVATION \| GOOGLE PLAY AWARD, SOCIAL IMPACT \| CANNES LIONS, TITANIUM GRAND PRIX/i.test(s.awards) && s.awardsSplit, s.awards);
  check(`${vpn}: signature logo in hero and nav; 7 folios`, s.sig && s.folios === 7, `${s.sig} / ${s.folios}`);
  check(`${vpn}: contact form (name, email, message required; submit; no external action)`, !!s.contactHeading && s.contactFields === 'name*,email*,message*' && s.contactSubmit && !s.contactAction, s.contactFields);
  // D-040: the user-specified nav bar (supersedes the deferred-menu check): one header + nav, the only fixed element at the top
  check(`${vpn}: nav bar is Intro, History, Projects | logo | Writing, Leadership, Contact (D-040)`, s.banners === 2 && s.navFixed && s.navLogo &&
    s.navLinks === 'Intro#information,History#history,Projects#projects,Writing#my-book,Leadership#leadership,Contact#contact', `${s.banners} / ${s.fixedTop} / ${s.navLinks}`);
  check(`${vpn}: no mailto/tel links anywhere`, s.mailOrTel === 0);
  await ctx.close();
}

async function anchors(b, vpn) {
  for (const id of ORDER) {
    const { ctx, page } = await open(b, vpn, { query: '#' + id });
    await page.waitForTimeout(400);
    // D-040: anchors land just under the fixed nav bar (scroll-padding-top = --nav-height)
    const top = await page.evaluate(id => Math.round(document.getElementById(id).getBoundingClientRect().top - document.querySelector('.nav').offsetHeight), id);
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY);
    out.anchors[`${vpn} #${id}`] = top;
    // at the page end the browser cannot scroll further: the section is then fully below the top, with no scroll left
    const atPageTop = await page.evaluate(id => scrollY === 0 && document.getElementById(id).getBoundingClientRect().top + scrollY < 1, id);   // #hero: nothing above to scroll
    check(`${vpn}: anchor #${id} lands on its section`, Math.abs(top) <= 1 || (top > 0 && max <= 1) || atPageTop, `top ${top}`);
    await ctx.close();
  }
}

async function shots(b, vpn) {
  const { ctx, page } = await open(b, vpn);
  // transition: Leadership paddles → Speaking → Contact → footer
  const t = await page.evaluate(() => {
    const pad = document.querySelector('.lead__paddles').getBoundingClientRect(), ch = document.querySelector('.contact__header').getBoundingClientRect();
    const form = document.querySelector('.contact__form').getBoundingClientRect(), f = document.querySelector('body > footer').getBoundingClientRect();
    return { paddlesToContact: Math.round(ch.top - pad.bottom), formToFooter: Math.round(f.top - form.bottom),
      contactFont: parseFloat(getComputedStyle(document.querySelector('.contact__header')).fontSize), footerH: Math.round(f.height) };
  });
  out.transition[vpn] = t;
  const w = vpn.split('x')[0];
  await page.evaluate(() => scrollTo(0, document.getElementById('contact').offsetTop - innerHeight * .55)); await page.waitForTimeout(700);
  await page.screenshot({ path: shotPath(`homepage/${vpn}-transition.jpg`), type: 'jpeg', quality: 80 });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(700);
  await page.screenshot({ path: shotPath(`homepage/${vpn}-closing.jpg`), type: 'jpeg', quality: 80 });
  // overview: walk the page so lazy media loads, then capture the whole document and shrink it
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 600) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(120); }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(800);
  const full = shotPath(`homepage/_full-${vpn}.png`);
  await page.screenshot({ path: full, fullPage: true });
  execFileSync('python3', ['-c', `from PIL import Image; import os
im=Image.open('${full}').convert('RGB'); W=${w <= 430 ? 390 : 480}; im=im.resize((W, round(im.height*W/im.width)), Image.LANCZOS)
im.save('${shotPath(`homepage/${vpn}-overview.jpg`)}', quality=78); os.remove('${full}')`]);
  await ctx.close();
}

(async () => {
  const b = await chromium.launch();
  for (const v of VIEWPORTS) await structure(b, v.name);
  for (const v of ['1440x900', '390x844']) await anchors(b, v);
  for (const v of ['1440x900', '390x844']) await shots(b, v);
  await b.close();
  out.summary = { passed: out.checks.filter(c => c.ok).length, failed: out.checks.filter(c => !c.ok).length };
  save('homepage/qa.json', out); console.log(out.summary, JSON.stringify(out.transition));
})();
