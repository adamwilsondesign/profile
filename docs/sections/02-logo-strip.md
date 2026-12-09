# 02 — Logo strip · canonical specification

> **Amended by D-041 (user, 2026-12-09):** the marquee is replaced by a static grid of 18 marks, 3 rows of 6
> (6 rows of 3 on phones), not animated, with no hover state. Motion requirements below are superseded.

Status: **Specification ready** (content required) · Reference: none (custom) · `references/logo-strip/DOSSIER.md`

## 1. Objective
A quiet proof-of-pedigree band directly after the Hero: company logos drifting in a continuous, seamless line, never
competing with the Hero or the Information headline.

## 2. User-approved adaptations
Understated, seamless company-logo marquee **immediately after the Hero**. It is a **separate section** — not part of
the Hero component, not inside the Hero's sticky wrapper.

## 3. Verified reference composition
None (custom). Continuity constraints from neighbours: Hero releases onto a white surface (desktop) / light-grey band
(small); content column 87.5 vw max 1260 px.

## 4. Measured responsive geometry
No reference measurements. Design-system defaults (provisional, to be validated visually in the foundation stage):
- Full-bleed track; logos optically normalised to a common cap height (≈ 24–28 px desktop, 20 px small) rather than a
  common box.
- Edge fades over 8–10 % of the width on each side (mask, not overlay gradient colour).
- Vertical padding comparable to section spacing "small" in DESIGN-SYSTEM. Implemented: 96 px top / 64 px bottom (≥ 735), 64 / 44 px (small) — Stage 16, D-032 (was 64 / 64 and 44 / 44).

## 5. Content architecture
`logos: [{ name, svg, url?, widthOverride? }]`, ordered list, 8–16 entries recommended. Names are used as accessible
labels. Monochrome rendering via `currentColor` (secondary text colour) unless the user requires brand colours.

## 6. Media requirements
SVG logos supplied by the user (third-party marks — need confirmation they may be displayed). No raster placeholders.
Until supplied: the section renders the company **names** set in the display face as wordmarks (credible, replaceable),
logged in ASSET-MANIFEST as temporary.

## 7. Observable interaction behaviour
- Continuous horizontal drift at a slow constant speed (provisional 30–40 px/s), seamless loop (duplicated set).
- Pauses on hover and on keyboard focus within the strip; pauses when offscreen.
- No click-through unless URLs supplied.

## 8. Technical implementation approach
CSS-only: one track containing the logo set twice, animated with `transform: translateX(-50%)` keyframes; duration
derived from measured track width; `animation-play-state` toggled for hover/focus/offscreen. No JS animation library.

## 9. Section-specific accessibility
`role="list"` of logos with names; duplicated set `aria-hidden="true"` and non-focusable. Motion > 5 s requires a
pause mechanism (WCAG 2.2.2): hover/focus pause plus a visually discreet pause toggle, or static layout under
reduced motion. Reduced motion: static, centred, wrapped rows.

## 10. Acceptance criteria
Seamless loop (no jump at the wrap point at any viewport); constant speed independent of logo count; zero layout
shift when logos load; static under reduced motion; pause works by pointer and keyboard.

## 11. Required QA evidence
Screen recordings (Playwright video) at 1440 and 390 covering a full loop wrap; reduced-motion screenshot;
keyboard-focus screenshot.

## 12. Unresolved assumptions
Company list and logo files; permission to display marks; monochrome vs colour; whether logos link anywhere; speed
and size to be tuned visually against the Hero.


## Stage 21 amendment (D-037, user-directed)
Phones: 24 px cap height and 56 px gap (was 21 / 52), so the marks keep their optical presence at 375–430.
