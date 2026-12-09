import './contact.css';
import { contact as content } from '../../content/site';
import { reveal } from '../../lib/reveal';

/**
 * 09 Contact — PROVISIONAL (D-041; replaces the "More to come." close). Name, email, message, submit.
 * No backend exists yet: with no `endpoint` the form validates, sends nothing and says so in a live region.
 * With an endpoint it POSTs FormData and reports success or failure; the service choice is open.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export function mountContact(root: HTMLElement) {
  const el = document.createElement('section');
  el.id = 'contact'; el.className = 'contact'; el.setAttribute('aria-labelledby', 'contact-title');
  el.innerHTML = `
    <div class="contact__inner">
      <h2 class="contact__header" id="contact-title">${esc(content.header)}</h2>
      <p class="contact__body">${esc(content.body)}</p>
      <form class="contact__form" novalidate>
        <div class="contact__row">
          <label class="contact__field"><span>Name</span><input name="name" type="text" autocomplete="name" required></label>
          <label class="contact__field"><span>Email</span><input name="email" type="email" autocomplete="email" required></label>
        </div>
        <label class="contact__field"><span>Message</span><textarea name="message" rows="6" required></textarea></label>
        <div class="contact__actions">
          <button class="contact__submit" type="submit">${esc(content.submit)}</button>
          <p class="contact__status" role="status" aria-live="polite"></p>
        </div>
      </form>
    </div>`;
  root.append(el);
  const form = el.querySelector('form')!, status = el.querySelector<HTMLElement>('.contact__status')!;
  const btn = el.querySelector<HTMLButtonElement>('.contact__submit')!;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.checkValidity()) {
      const bad = form.querySelector<HTMLInputElement>(':invalid')!;
      status.textContent = 'Please fill in your name, a valid email and a message.'; status.dataset.tone = 'error';
      bad.focus(); return;
    }
    if (!content.endpoint) { status.textContent = content.pending; status.dataset.tone = 'info'; return; }
    btn.disabled = true; status.textContent = 'Sending…'; status.dataset.tone = 'info';
    try {
      const r = await fetch(content.endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(String(r.status));
      form.reset(); status.textContent = 'Thanks. Your message was sent.'; status.dataset.tone = 'ok';
    } catch { status.textContent = 'Something went wrong. Please try again.'; status.dataset.tone = 'error'; }
    finally { btn.disabled = false; }
  });
  reveal([...el.querySelectorAll<HTMLElement>('.contact__header, .contact__body, .contact__form')]);
}
