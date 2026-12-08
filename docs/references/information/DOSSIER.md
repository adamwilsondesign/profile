# Reference dossier — 03 Information

| | |
|---|---|
| Reference | https://www.apple.com/apple-homeview/ |
| Exact section | "Delights up the house." `section.section-experiences.section-experiences-intro.no-pad-top` (≈ docY 2922 at 1440×900), height 1042 px at 1440 |
| Captured | 2026-12-08, all 8 viewports; playback timeline + pause/leave/return test at 1440, 1024, 390 |
| Data / screenshots | `data/*.json`, `MEASUREMENTS.md`; `_captures/information/<vp>-playback-NN.jpg` (frames every 1 s), `-paused.jpg` |
| Recording | None supplied |

## 1. Visual hierarchy (observed)
(1) Large centred dark headline → 50 px gap → (2) one full-bleed animated composition: three product subjects in a
row, the centre subject frontal and largest, the flanking subjects angled toward the centre, all rotating positions as a
carousel; screen content of each subject changes → (3) small circular pause button right-aligned below the media →
(4) narrow centred paragraph, secondary grey with darker emphasised phrases. White surface throughout. No eyebrow.

## 2. Measurements (verified)

| Element | 1920 | 1440 | 1024 | 768 (touch) | 390 | 375 |
|---|---|---|---|---|---|---|
| Headline | 80/84 w600 −1.2 px `#1d1d1f`, 757 px, 1 line | same | 64/68 −0.576, 614 px | 64/68 | **48/52** −0.144, 239 px, 2 lines | same |
| Gap headline→media | 50 px | 50 | 50 | 50 | 40 | 40 |
| Media block | 1920×598 (video 1440×605 centred, not stretched) | 1440×598 full-bleed | 1024×425 | 768×318 | 390×278, video **632×285 overflowing, centred** (crop) | 375×278 (632 px video) |
| Video source | 1440×598, 8.0 s, loop | same | 1066×442 | 1066×442 | 632×278 | same |
| Pause button | 36×36 circle in a 56×56 hit area, bg `rgba(210,210,215,.64)`, right edge 20 px inside the video's right edge (x1624 @1920: video spans 240–1680), 20 px below media | x1384 y752 (right edge 1420 = 20 px inset) | x968 | x712 | x334 | x319 |
| Gap media→copy | 30 px (button row overlaps) | 30 | 30 | 30 | 50 | 50 |
| Paragraph | 840 px (8 of 12 cols) centred, 21/29 w600 +0.231 px `#6e6e73`, 4 lines | x300 w840 | 597 px | 448 px | 341 px (full content width), 10 lines | 328 px |

At 1920 the media does **not** grow beyond the 1440 px video asset — the block is full-bleed but the video is
centred at its native 1440 px width on white.

## 3. Animation behaviour (verified)
- Single `<video>` (muted, inline, `loop=true`), duration 8.0 s, plays on its own clock **independently of
  scrolling** (no pin; trace shows every element scrolling 1:1).
- Starts when ≈ 100 px of the section is above the fold (1440: rel −100); stops/pauses when off-screen.
- Sequence (frames at 1 s intervals, 1440): three subjects rotate positions continuously — left subject moves to centre,
  centre subject swings to the right and angles away, right subject moves around; screen content changes per
  subject (call → music → photo → recipe). The loop point is seamless (ct 7.32 → 0.39 with no visible jump).
- Pause control: "Pause the carousel…" ↔ "Play the carousel…". **Manual pause persists after scrolling 2500 px
  away and returning** (ct unchanged, still paused). Resume continues from the paused frame.

## 4. Interaction state diagram
```
[offscreen, idle] --section ~100px into view--> [PLAYING loop 8s] <--button--> [PAUSED (user)]
[PLAYING] --leaves viewport--> [suspended] --returns--> [PLAYING]
[PAUSED (user)] --leaves/returns--> [PAUSED (user)]   (preference preserved)
```

## 5. Responsive differences
- Medium/large: composition scales to full-bleed width; all three subjects fully visible.
- Small: composition is **cropped, not scaled down** — the 632 px-wide asset is centred in a 375–430 px frame so the
  flanking subjects are cut by the viewport edges and the centre subject reads large. Dedicated small asset.
- Headline: 80 → 64 → 48 px; small breaks onto two lines.

## 6. Technical observations
- Video + start/end-frame `<picture>` fallbacks and an end-frame `fallback-container` (used for reduced motion /
  failure; not exercised). Breakpoint-specific sources.
- Copy enters with a fade/translate on first reveal (`op0 tf` before entering; "staggered" classes). Exact timing not
  measured.

## 7. User-approved adaptations
Large centred headline · one coordinated animated composition containing three prominent visual subjects · small
playback control · narrow centred editorial paragraph · animation independent of vertical scrolling. All five match
the reference mechanism. **Final content and subject matter: TBD by user** (MASTER-SPEC §2).

## 8. Unverified
- Text reveal animation timing/easing. Reduced-motion behaviour (end-frame presumably shown).
- Whether playback waits for the whole media to be visible on real devices.
- Real-device mobile cropping (emulation only).

## 9. Discrepancies
None against a recording (none supplied).
