# Reference dossier — 06 Side Quests

| | |
|---|---|
| Reference | https://www.apple.com/ca/macbook-neo/ |
| Exact section | "Get the highlights." `section.section-highlights` (≈ docY 1004 at 1440×900), height 1166 px |
| Captured | 2026-12-08, all 8 viewports; 45 s autoplay timeline + 70 s end sequence at 1440/1024/390; pause / leave / return follow-up (`data/followup-pause.json`) |
| Data folder | `data/` (this folder) · screenshots `_captures/sidequests/` (`-autoplay-NN.jpg`, `-paused.jpg`, `-dot3.jpg`, `-end.jpg`) |
| Recording | None supplied |

## 1. Visual hierarchy (observed)
White surface. (1) Left-aligned section header → (2) a horizontal gallery of large rounded media cards, one card
centred in the content column with the next card peeking at the right edge → each card has (3) a short centred
caption at its top (light cards: near-black text) over full-card media (video or still) → (4) a floating control
centred near the viewport bottom: a pill of 7 dots (active dot elongated with a progress fill) + a separate circular
play/pause button.

## 2. Measurements (verified)

| Element | 1920 | 1440 | 1024 | 768 (touch) | 390 | 375 |
|---|---|---|---|---|---|---|
| Header | x330 | 48/52 w600, x90 | 40/44, x64 | 40/44, x48 | 32/36, x24.4 | 32/36 |
| Card | 1260×680 | **1260×680**, x90 | 896×628, x64 | 672×628, x48 | **321×480**, x24.4 | 308×480 |
| Card gap | 20 px | 20 px (1280 pitch) | 20 | 20 | ≈ 20 (341 pitch) | 20 |
| Card radius | 28 px | 28 | 28 | 28 | 28 | 28 |
| Caption | — | 584 px centred, 28/32 w600 `rgba(0,0,0,.88)`, 48 px from card top | 555 px, 24/28 | 24/28 | 257 px, 17/21 | 244 px, 17/21 |
| Dot pill | | 240×56, radius 28 | same | same | 224×56 | same |
| Play button | | 56×56, 16 px right of dot pill | same | same | 56×56 | same |
| Control group | | 312×56 centred, sticky **32 px above viewport bottom** (vt 812) | vt 680 (32 px) | vt 910 (58 px) | vt 728 (60 px) | vt 591 (20 px) |
| Dots | | 7 × 8 px, active **48 px** | same | same | active **32 px** | same |

## 3. Animation and playback behaviour (verified at 1440 and 390)
- **Autoplay starts when the section is in view**, card 1 first.
- Dwell per card ≈ **6.6 s** (measured cadence 6.6–7.0 s for cards 2–7), then the gallery scrolls horizontally to the
  next card in ≈ **1.0 s** (ease-out; intermediate scrollLeft 1825 → 2559 → 2560 at 1440).
- Video cards: the card's video plays from 0 when it becomes current, pauses when it is no longer current. Still cards
  hold for the same dwell.
- Active dot widens 8 → 48 px (32 px on small) and shows a progress fill over the dwell (visible in screenshots; fill
  is a pseudo-element — not measured).
- **End of sequence: stops on the last card; button becomes "Replay highlight gallery"** (no loop). Replay restarts at
  card 1.
- Pause: button toggles "Pause/Play highlight gallery"; while paused nothing advances (10 s verified) and the current
  video stays paused at its frame. Resume continues the sequence.
- Leaving the section auto-pauses (label "Play"); returning auto-resumes (label "Pause"). Manual-pause persistence
  across leave/return **not tested** (we resumed before leaving).
- Clicking a dot jumps to that card (≈ 0.75 s scroll) and autoplay continues from there.

## 4. Scroll geometry
- No vertical pin of the section. Only the control group is sticky: pinned for **640 px** of scroll at 1440
  (rel −460..+180), i.e. it rides along the bottom of the viewport while the gallery is visible, then scrolls away
  with the section.
- The gallery itself is a **native horizontal scroller**: `overflow-x: scroll`, `scroll-snap-type: x mandatory`,
  `touch-action: auto` (Apple hides scrollbars). Programmatic advance uses smooth scrolling of that scroller.
  Horizontal mouse-wheel in headless Chromium did not move it (possible wheel handling — unverified).

## 5. Interaction state diagram
```
[offscreen] --enters--> [PLAYING card i: dwell 6.6s, dot i fills] --dwell ends--> [TRANSITION ~1s] --> [PLAYING card i+1]
[PLAYING card 7] --dwell ends--> [ENDED: button = Replay]  --Replay--> [PLAYING card 1]
[PLAYING] <--button--> [PAUSED (user)]
[any] --dot j--> [TRANSITION] --> [PLAYING card j]
[PLAYING] --leaves viewport--> [auto-paused] --returns--> [PLAYING]
```

## 6. Responsive differences
- Card aspect changes: 1260×680 (≈1.85:1) desktop → 896×628 / 672×628 medium → 321×480 portrait (≈0.67:1) small.
  Small cards use dedicated portrait media and captions sit at the top of the card.
- Control group bottom offset grows on touch devices (58–60 px; 20 px on the short 375×667).

## 7. Technical observations
- Each card: caption container + media block (`video-element-stack` with start/end frames, or a single `<picture>`),
  card themes (`theme-light` / `theme-dark`) set caption colour per card.
- 7 Apple cards mixing media types: items 1, 3, 4 are videos; items 2, 5, 6 are stills; item 7 not inspected.

## 8. User-approved adaptations
**Exactly five** independently art-directed multimedia side projects (reference has 7) · static or animated media ·
optional copy · optional CTA (reference cards have **no CTA** — placement must be designed) · the reference's floating
progress navigation and playback controls.

## 9. Unverified
- Progress-fill rendering (pseudo-element), exact easing curves.
- Manual pause persistence across leave/return.
- Swipe on real touch devices; whether a user swipe pauses autoplay.
- Reduced-motion behaviour.

## 10. Discrepancies
None against a recording (none supplied).
