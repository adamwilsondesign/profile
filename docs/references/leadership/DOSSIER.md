# Reference dossier — 08 Leadership

| | |
|---|---|
| Reference | https://www.apple.com/ca/iphone-duo/ |
| Exact section | "Whatever shape your day takes." Second block of `section#versatility` (`div.margin-block-start-144-large` → header + `#versatility-gallery`) |
| Captured | 2026-12-08, all 8 viewports; paddle navigation forward/back, rapid input, wheel, keyboard at 1440, 1024, 390 |
| Screenshots (local) | `_captures/leadership/<vp>-next-N.jpg`, `-01-top.jpg` |
| Recording | None supplied |

## 1. Visual hierarchy (observed)
White surface. (1) Left-aligned section header (144 px above, after the Book block) → (2) horizontally scrolling row
of large rounded photographs of **mixed widths**, first card aligned to the content column, following cards running
off the right edge → under each image (3) an inline caption: dark lead-in ("StandBy.") followed by grey body text,
sometimes a small legal line → (4) two small circular ‹ › paddle buttons, right-aligned to the content column below
the row.

## 2. Measurements (verified)

| Element | 1440×900 | 1024×768 | 390×844 |
|---|---|---|---|
| Header | 48/52 w600, x90 | 40/44, x64 | 32/36, x24.4 |
| Header → gallery | ≈ 48 px header bottom → card top (header was mid reveal-animation when measured; **unverified**) | | |
| Card widths | **833 / 620 / 833 / 833** px (classes `width-66`, `width-50`) | 591 / 438 / 591 / 591 | **311** (all equal) |
| Image height | **612** px | 485 | 390 |
| Card gap | 20 px | 20 | 20 |
| Radius | 28 px | 28 | 28 |
| Caption | starts 32 px below image, inset 16 px, max 620 px; lead-in 17/21 `#1d1d1f`, body 17/21 `#6e6e73` | 17/21 | 14/18, 269 px |
| Paddles | 36×36 circles, bg `rgba(210,210,215,.64)`, at x1260/x1314 (right-aligned to content edge 1350, 18 px gap) | x870 | x276 |
| Scroller | `overflow-x: scroll`, `scroll-snap-type: x mandatory`, scrollWidth 3360 / client 1440 | 2398 / 1024 | 1353 / 390 |

Caption lead-in weight: computed `h3.caption-heading` weight = 400, but it renders visually darker/heavier in
screenshots → emphasis likely via colour only or a child element. **Unverified.**

## 3. Navigation behaviour (verified)
- Snap stops (1440): scrollLeft **0 → 853 → 1493 → 1920 (end)**; i.e. each step aligns the next card's left edge to the
  content column (card x − 90). Final stop is the maximum scroll (scrollWidth − clientWidth), not a card edge.
- Step animation ≈ 600–900 ms, eased (sampled 175 → 629 → 846 → 853 at 150 ms intervals).
- **Finite**: Prev disabled (opacity 0.42) at start; Next disabled at the end; no wrap-around.
- Backward navigation mirrors forward stops exactly.
- Rapid input (4 clicks at 60 ms): advanced only 1–2 stops → clicks during an active scroll are partly ignored, not
  queued.
- Keyboard: focus + Enter on Next advances one stop.
- Horizontal mouse wheel in headless Chromium did not move the scroller at 1440/1024 but did at 390 (touch emulation,
  331 px = one stop). Real trackpad/touch swipe behaviour **unverified** but the native snap scroller implies it.
- First click occasionally ignored right after the gallery scrolls into view (observed twice: smoke test at 1440 and at
  1024) — likely an activation/reveal state. Unverified cause.
- Cards fade/translate in on first reveal (`op0 tf` before reveal).

## 4. Scroll geometry
No vertical pin; the gallery scrolls 1:1 vertically. Horizontal movement only by native scroll or paddles.

## 5. Interaction state diagram
```
[START: prev disabled] --next--> [STOP 2] --next--> ... --next--> [END: next disabled]
[END] --prev--> ... --prev--> [START]
native swipe/scroll --> nearest snap stop (mandatory)
```

## 6. Responsive differences
Desktop/medium: mixed-width editorial rhythm (66 % / 50 % of content width, landscape images ≈ 1.36:1 and 1.01:1).
Small: uniform portrait-ish cards 311×390 (≈ 0.8:1), captions 14 px.

## 7. User-approved adaptations
Horizontally scrolling **editorial photography** gallery featuring **individual partner organisations** · inline
captions · **finite directional navigation**. All match the reference mechanism.

## 8. Unverified
- Caption lead-in emphasis mechanism.
- Real touch/trackpad behaviour; momentum; first-click activation glitch.
- Number of cards is content-driven (Apple: 4); homepage count is TBD by partner list.

## 9. Discrepancies
None against a recording (none supplied).
