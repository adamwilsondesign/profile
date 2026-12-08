# QA standards

Applies to every section. Derived from MASTER-SPEC §12–15 and §17. Section specs add section-specific tests; they do
not relax these.

## 1. Test matrix

| Class | Viewports (CSS px) | Mode |
|---|---|---|
| Desktop | 1920×1080, 1440×900, 1280×800 | Chromium, pointer, DPR 1 for measurement, DPR 2 for review screenshots |
| Small desktop / tablet landscape | 1024×768 | Chromium, pointer |
| Tablet portrait | 768×1024 | Chromium emulation, touch, iPadOS UA |
| Phone | 430×932, 390×844, 375×667 | Chromium emulation, touch, iOS UA |

These are the same viewports used for the reference captures, so comparisons are like-for-like.
**Limitation:** no real iOS Safari or physical devices are available to the agent (see `docs/CAPABILITIES.md`).
Every mobile result must be labelled "Chromium emulation". A real-device pass by the user is required before any
section reaches **Approved**.

## 2. Visual comparison procedure
1. Capture the reference (`tools/reference-capture`) and the implementation at the same viewport, scroll position
   (section top aligned to viewport top, plus each documented intermediate state) and DPR.
2. Produce side-by-side images and, where geometry should match, a 50 % overlay.
3. Compare: dimensions, proportions, alignment, typography (size / line height / weight / tracking), whitespace,
   media crop, control geometry, interaction states, transition behaviour, responsive composition (MASTER-SPEC §13).
4. Tolerances (provisional engineering default, adjust only with a logged decision):
   - Layout boxes: ±2 px position, ±2 px size against measured reference, unless the section spec documents an
     approved override.
   - Typography: exact font size and line height; tracking within ±0.1 px; substitute-font metric differences logged.
   - Timing: ±10 % of measured duration where the reference timing was measured.
5. Replacement imagery is compared on geometry and visual balance, not pixels.
6. Record results in `docs/references/<section>/QA.md` (created at implementation time) with image paths.
   Implementation screenshots of our own site may be committed; reference screenshots may not (public repo).

## 3. Interaction checklist (every defining interaction)
Initial state · intermediate states · final state · reverse direction · rapid repeated input · interrupted transition ·
slow interaction · keyboard (Tab order, Enter/Space, Escape, arrow keys where applicable) · touch (tap, swipe,
momentum) · viewport resize across a breakpoint mid-interaction · `prefers-reduced-motion: reduce` · media load
failure (block the media request and confirm a composed fallback renders) · leaving and returning to the section.

## 4. Accessibility baseline
- WCAG 2.2 AA contrast for text (overlay text on video must meet AA against the poster frame).
- All controls are real `<button>`/`<a>` elements with accessible names; visible focus indicators.
- Every autoplaying medium has a pause control (WCAG 2.2.2) and respects reduced motion.
- Modal: focus trap, Escape closes, focus returns to trigger, background inert, scroll locked.
- Horizontal galleries: operable by buttons and keyboard; no content reachable only by swipe.
- Media have text alternatives; decorative media hidden from assistive tech.

## 5. Performance baseline (evidence-based)
- Measure before optimising. Headless Chromium here uses software WebGL, so frame-rate numbers from this container are
  indicative only.
- No layout-thrashing scroll handlers; scroll-linked effects use transforms/opacity only.
- Offscreen media paused; distant media not loaded before first interaction with nearby sections.
- Lighthouse/Web Vitals recorded per stage once the homepage foundation exists.

## 6. Completion states (MASTER-SPEC §17)
`Not started` → `Reference verified` → `Specification ready` → `Media ready` → `Implemented` → `Visual QA passed` →
`Interaction QA passed` → `Approved`. Only the user can grant **Approved**. Temporary-asset status is tracked
separately from interaction status.
