# Stage 07 — Logo strip · QA evidence

Status: **Interaction QA passed — awaiting user approval.** No reference exists (spec 02); geometry is the
provisional design-system default and is evaluated visually against the Hero above it.

## Implementation
`src/sections/logo-strip/` — a separate `<section id="logos">` in normal document flow after the Hero (never inside
the Hero's sticky track). One `role="list"` set plus `aria-hidden` clones. Loop distance = the **rendered width of one
set including its trailing gap** (measured after fonts load; re-measured on resize); enough clones are added to cover
2 × the widest of viewport/screen. A single CSS linear animation moves the track by exactly that distance, so the
wrap frame equals the start frame. Speed 34 px/s (≥ 735) / 26 px/s (small) — configurable in `src/content/site.ts`.
Paused while offscreen (IntersectionObserver) and on hover. Reduced motion: stationary, manually scrollable row.

## Results (`docs/qa/logo-strip/qa.json`)
| Check | Result |
|---|---|
| Document horizontal overflow (1920 → 375) | 0 px at every viewport |
| Loop distance = rendered set width | 2086.7 px desktop / 1502.9 px small (`--loop` equals measured width) |
| Seamless wrap | frame at t = 0 and t = duration are **pixel-identical** at all 6 viewports |
| Constant speed | 34.0 px/s sampled every 0.5 s (26.0 small); no acceleration |
| Coverage | clones ≥ viewport width beyond the first set at all viewports |
| Offscreen | `animation-play-state: paused` when out of view (768/390: strip already visible at top — correctly running) |
| Reduced motion | `animation: none`, row scrollable by hand |
| Layout shift | none (fixed 48 px rows; fonts awaited before measuring) |

## Evidence
- Screenshots: `docs/qa/logo-strip/<vp>.jpg` (6 viewports), `1440x900-reduced-motion.jpg`,
  `1440x900-transition-{1100,1500,1800}.jpg`, `390x844-transition-{500,800}.jpg`.
- Recordings: `docs/qa/recordings/logo-strip-1440-two-loops.mp4` (≥ 2 loops, 125 s),
  `logo-strip-390-two-loops.mp4` (≥ 2 loops), `hero-to-logo-strip-1440.mp4` (hero release → strip, both directions).

## Discrepancies / open items
1. **Marks are fictional placeholders** (Northfold, LUMARIS, oxbow&pine, …) — no real company or affiliation is
   implied; replace with approved SVG marks (`logos[].svg`, optional `scale` for optical weight).
2. Hero → Logo strip → Information sequence can only be judged fully after Stage 08.
3. Hover pause is the WCAG 2.2.2 mechanism on pointer devices; touch devices rely on the short, slow, low-contrast
   motion plus the reduced-motion static layout. Confirm whether you also want a discreet pause control.
