# 09 — Contact · canonical specification

Status: **Provisional — implemented, awaiting approval** (D-041). Replaces the "More to come." Final CTA (D-031).
Design to be supplied by the user. No reference.

1. **Objective** — a call to action to contact Adam, with a contact form.
2. **User-approved adaptations** — D-041: "below that, there needs to be a call to action to contact me in a contact
   form". The nav "Contact" link targets `#contact`.
3. **Verified reference composition** — none.
4. **Geometry (provisional, designed)** — 840 px column (content width on small screens); headline 80 / 64 / 40;
   body 21 / 19; name + email side by side above the message (stacked on phones); 48 px square fields; charcoal
   rectangular submit (full width on phones); 200 / 160 / 120 px bottom padding.
5. **Content architecture** — `content/site.ts → contact: { header, body, endpoint, submit, pending }`.
6. **Media** — none.
7. **Behaviour** — native validation (`required`, `type=email`) checked on submit with a live-region message and
   focus on the first invalid field. **No endpoint is configured:** with `endpoint` empty the form sends nothing and
   says "The form isn't connected yet, so nothing was sent." With an endpoint it POSTs `FormData` and reports success
   or failure. *Open decision:* which form service or backend receives messages.
8. **Implementation** — `src/sections/contact/`; no engine; no ghost bleed-through behind it (paper sheet B ends at
   Leadership).
9. **Accessibility** — visible labels wrap inputs; `role=status` live region; 48 px targets; AA contrast.
10. **Acceptance** — form present with name, email, message required and a submit button; no external action
    attribute; nothing invented (no address, phone or email shown).
