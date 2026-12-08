# Stage 14 — Leadership · QA evidence

Status: **Interaction QA passed — awaiting user approval.** Reference: iPhone Duo "Whatever shape your day takes."
(`docs/references/leadership/DOSSIER.md`, `MEASUREMENTS.md`). Spec: `docs/sections/08-leadership.md`. Decision: D-030.

## What was built
- **Section** (`src/sections/leadership/leadership.{ts,css}`, content in `src/content/site.ts → leadership`):
  - Header "Leadership and partners." on the content column.
  - A native horizontal snap scroller with four configurable partner showcases. Each has:
    - a rounded tile with a photograph
    - a caption made of an inline bold lead-in (partner name) and a description
    - a small legal line that marks the photograph as temporary
  - Two circular paddles beneath the gallery, right-aligned to the content column.
  - The card widths follow the reference's three-column grid: wide is two columns, narrow is half a column (card 2
    is narrow on desktop and tablet). On phones every card is 91.2 % of the column with a 1.25 tall tile, as in the
    reference.
- **Behaviour:**
  - The track is a native horizontal scroller (trackpad, touch, shift-wheel, keyboard), with `scroll-snap` to each
    card's start.
  - Paddles move one stop at a time with an eased 750 ms animation; snap is suspended while animating. The stops
    are each card's left edge on the content column, and the last stop is the maximum scroll.
  - It is **finite**: Previous is disabled at the start, Next at the end. There is no loop, no autoplay, no
    indicators, no modal, no extra CTA and no vertical pin.
  - Rapid clicks advance from the pending target, so they never skip a stop or overshoot the ends.
  - ArrowLeft and ArrowRight on the focused track navigate without scrolling the page.
  - Reduced motion makes paddle moves instant.
  - Phones keep the horizontal gallery.
- **Spacing:**
  - 144 / 120 / 112 px above the header, matching the measured gap between the reference blocks. The My Book
    section's bottom padding is now 0, so this is the only gap between them.
  - The bottom padding of 160 px is provisional (designed): the reference block continues into unrelated content.

## Temporary media (LEAD-01…04)
- **Documentary photographs from NASA's public-domain image library:**
  - p1: clean room
  - p2: empty control room
  - p3: lab integration
  - p4: aircraft fuselage work
- They are chosen because they show real people doing technical work, without named teams or brands.
- Each caption carries a visible legal line: "Temporary photograph: … (public domain), shown for layout only. No
  connection to this placeholder is implied."
- **Insignia avoided:**
  - p4 is cropped to exclude a NASA logo on the fuselage, and a small shoulder patch is softened.
  - One candidate (MSFC-201900630) was rejected because it shows named teams and brands.
- Partner names are literally "Partner organisation one", "Partner two" and so on. **No participation, affiliation
  or result is claimed.**
- Files: large crops 1666×1224 (wide) / 1240×1224 (narrow); small crops 622×780. Cards 3–4 load lazily.

## Geometry vs reference (`qa.json → geometry`; header 144 px below the previous block)
| Viewport | Header x / size | Card widths | Tile h | Caption w | Paddles x | Track scrollWidth | Gap above |
|---|---|---|---|---|---|---|---|
| 1920 ref → ours | 330 / 48 → same | 833.3 · 620 · 833.3 · 833.3 → same | 612 → 612 | 620 → 620 | 1500 / 1554 → same | 3840 → 3840 | 144 → 144 |
| 1440 | 90 / 48 → same | same | 612 → 612 | 620 → 620 | 1260 / 1314 → same | 3360 → 3360 | 144 → 144 |
| 1024 | 64 / 40 → same | 590.7 · 438 · … → same | 485.1 → 485.1 | 438 → 438 | 870 / 924 → same | 2398 → 2398 | 120 → 120 |
| 768 touch | 48 / 40 → same | 441.3 · 326 · … → same | 363.9 → 363.8 | 326 → 326 | 630 / 684 → same | 1806 → 1806 | 120 → 120 |
| 390 touch | 24.4 / 32 → same | 311.1 ×4 → 311.2 | 390 → 390.1 | 311.1 → 311.2 | 275.6 / 329.6 → same | 1353 → 1354 | 112 → 112 |
| 375 touch | 23.4 / 32 → same | 299.1 ×4 → 299.3 | 375 → 375.1 | 299.1 → 299.3 | 261.6 / 315.6 → same | 1303 → 1304 | 112 → 112 |

Tile radius is 28 px at every size. Captions are 17 / 14 px with 32 / 29 px top padding (measured).

## Acceptance tests: 75 / 75 passed (`qa.json → checks`)
- [x] Geometry at 6 viewports (above, ±2 px) and no page overflow.
- [x] Stops at 1440 / 1024 / 390:
  - forward: 0 → 853 → 1493 → 1920 / 0 → 611 → 1069 → 1374 / 0 → 331 → 662 → 964
  - back: the same in reverse
  - Previous is disabled only at 0 and Next only at the maximum
  - extra clicks at the ends do nothing (finite, no wrap)
- [x] Step timing: eased, settling between 550 and 950 ms (`qa.json → timing`; about 720 ms to within 1 px at 1440).
- [x] Rapid triple click advances exactly three stops, with no overshoot.
- [x] Keyboard:
  - Enter and Space on the paddles each advance one stop
  - ArrowLeft and ArrowRight on the track navigate, and the page does not scroll
- [x] No autoplay: the track does not move in 5 s idle.
- [x] Touch swipe at 390 (CDP touch events) settles on a snap stop, and the paddle states follow.
- [x] Reduced motion: paddle moves are instant.
- [x] Content and accessibility:
  - 4 cards, each with a bold lead-in, a description and a legal line
  - `role=region` with a label
  - paddle labels "Previous partner" / "Next partner"
  - alt text on every image
  - cards 3–4 lazy
  - no links, CTAs, indicators or dialogs inside the section

Page overflow (`docs/qa/overflow.json`): re-run, 0 unclipped at all 8 viewports. Book QA re-run after its padding
change: 60 / 60.

## Evidence
- Screenshots (`docs/qa/leadership/`):
  - `{1440x900,1024x768,390x844}-stop-{0..3}.jpg`, one at each stop
  - `390x844-end.jpg`
- Recordings:
  - `docs/qa/recordings/leadership-1440-paddles.mp4`: Next ×3 to the end, then Previous ×3 back to the start.
  - `leadership-390-swipe-paddles.mp4`: two swipes, then the paddles.
- Reference comparisons: `docs/qa/_compare/leadership-{1440,390}.jpg`. They contain Apple captures, so they are
  gitignored (D-021).

## Deviations / open items
1. **Lead-in weight is 600.** The reference's computed weight is 400, but its system font renders the lead-in
   visibly heavier (spec 08 §12, unverified). It is recorded in D-030 and easy to revert.
2. **The bottom padding of 160 px is designed**, because the reference has no following block. It was checked
   against the provisional closing in Stage 15: 172 / 156 px from the paddles to the closing statement
   (`docs/qa/homepage/REPORT.md`).
3. **Step duration is 750 ms**, inside the reference's measured 600–900 ms range. The easing curve is cubic-out
   (estimated, not measured).
4. **Photographs, names and descriptions are temporary.** Replacement requires:
   - the real partner list (name and description)
   - photography the user has rights to (`leadership.partners[i].image.base` with `-large` / `-small` variants)
   - whether each card is wide or narrow
