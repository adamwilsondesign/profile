# 09 — Final CTA · canonical specification

Status: **Provisional — implemented, awaiting approval** (`docs/qa/homepage/REPORT.md`, D-031) — creative direction to be supplied by the user (MASTER-SPEC §2). No reference.

1. **Objective** — close the homepage with a single, confident invitation to get in touch.
2. **User-approved adaptations** — none yet. Section exists in the permanent order.
3. **Verified reference composition** — none.
4. **Measured responsive geometry** — none; uses DESIGN-SYSTEM defaults only.
5. **Content architecture** — `cta: { headline, body?, primary: { label, href }, secondary? }`.
6. **Media requirements** — none for v1 (typographic). Any media requires user direction.
7. **Observable interaction behaviour** — static; standard link/button states.
8. **Technical implementation approach** — plain semantic section; no engine.
9. **Accessibility** — descriptive link text; AA contrast.
10. **Acceptance criteria** — present, clearly marked provisional in IMPLEMENTATION-STATUS; no invented contact data.
11. **QA evidence** — screenshots at 1440/390.
12. **Unresolved** — everything creative: message, destination (email, booking link), visual treatment.

**Motion (D-034):** the statement, body and actions use the shared header entrance (`reveal()`). Blue buttons change instantly on hover, as Apple's do.
