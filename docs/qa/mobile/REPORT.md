# Stage 21 — Mobile and tablet art direction (QA report)

_2026-12-08. Decision record: DECISION-LOG D-037. Gate: **mobile approval**._

## 1. Method, and what was not tested

**All testing was done in Chromium (Playwright) device emulation.** No physical iPhone, iPad or Android device, and
no real iOS Safari or Android Chrome, was available in this environment. Emulation used `isMobile`, `hasTouch`, iOS
and iPadOS user agents, and Chrome DevTools Protocol touch events (`Input.dispatchTouchEvent`). These are real touch
events, but they go through Chromium's input pipeline, not WebKit's.

| Viewport | Device class emulated | Notes |
|---|---|---|
| 375 × 667 | small phone (iPhone SE class) | DPR 2 |
| 390 × 844 | phone (iPhone 12–16 class) | DPR 3; main viewport for technical checks and recordings |
| 430 × 932 | large phone (Pro Max class) | DPR 3 |
| 768 × 1024 | portrait tablet (iPad mini/9.7" class) | iPad UA, touch, `hover: none` |
| 1024 × 768 | landscape tablet | iPad UA, touch, `hover: none` |

Tools: `tools/qa/mobile.js` (audit and screenshots), `tools/qa/mobile-tech.js` (touch and technical checks),
`tools/qa/mobile-record.js` (recordings). Re-run them against the preview server (`npx vite build && npx vite preview`):

```
cd tools/qa && NODE_PATH=$(npm root -g) node mobile.js && node mobile-tech.js && node mobile-record.js
```

### Physical-device limitations that remain
- **Dynamic browser chrome.** On mobile the hero tile is sized in `svh`, which on iOS Safari and Android Chrome is the
  toolbar-expanded height and does not change when the toolbar collapses, so the tile should not jump. Chromium
  emulation has no collapsing toolbar, so this was **not observed**. The `chromeResize` entry in `tech.json` shows only
  that, under emulation, `svh` follows a resized viewport (820 → 740 px).
- **Safe areas.** `viewport-fit=cover` and `env(safe-area-inset-bottom)` are in place on the bottom-pinned controls
  (case-study close, project pass, Side Quests controls). Emulation reports zero insets, so the notch and home
  indicator offsets are **unverified**.
- **Performance.** Frame timing on real mobile GPUs, video decode of the 900 px Information loop, and the My Book frame
  sequence were not measured. Headless frame numbers from software GL are not representative.
- **Momentum scrolling and scroll snap.** WebKit rubber-banding, `overflow` momentum and snap feel on the horizontal
  galleries need a hand check on an iPhone.
- **Autoplay policy.** Low Power Mode on iOS blocks inline autoplay. The fallback is the poster image; not tested.

## 2. Results

| Check | Result |
|---|---|
| Horizontal overflow (document width = viewport), 5 viewports | 0 overflow at all five (`audit.json`) |
| Touch targets under 44 × 44 px (including `::before` hit areas) | 0 at all five (`audit.json`) |
| Technical touch checks (`tech.json`) | **18 / 18 passed** |

Technical checks at 390 × 844 unless noted: hero portrait film in use, pinned (sticky) while the lockup scrolls;
horizontal swipe isolation on Side Quests, Leadership and the History chapter row (page does not scroll); a vertical
swipe over a gallery scrolls the page; History tap opens the card carousel and close resets it; the project pass never
overlaps the artwork (Halcyon, Northline); the case-study close stays fixed during touch scrolling; document width;
rotate to 844 × 390 and back without overflow and with the portrait film restored; reduced motion pauses the hero and
stops Side Quests autoplay; at 768 portrait the hero, Halcyon, Field Notes and History use portrait art.

Headline wrapping after the changes (`audit.json`): the hero is 2 lines at every viewport (40 px phones, 64 px
tablets); project tile headlines are 2 lines at 375–430 (36/40) and at 768/1024; section titles are 1 line.

## 3. Defects found and corrected

Found in the before-audit (`<vp>/page-before.jpg`), corrected, and shown in `compare/` (before | after).

| # | Section | Defect (before) | Correction |
|---|---|---|---|
| 1 | Hero | The film was a small landscape strip (1.603 aspect, ≈ 213 px tall at 390) above a stacked headline. Not cinematic. | Phones and touch tablets in portrait get a pinned **portrait tile** at `100svh`, with a new portrait cut of the same NASA shot (HERO-VID-02). The headline sits on the film at 17 % height, 40/44 on phones and 64/68 on tablets, with the scrim fade from desktop. Overrides H-1's stacked default (user brief). |
| 2 | Information | The 632 px landscape crop was cut at both ends on phones; the subjects were small. | New **square Blender render** (INFO-VID-02, 900 × 900) with a longer lens and the three objects arranged in depth. Shown edge to edge (`min(100vw, 520px)`). |
| 3 | History | At 768 portrait the landscape medium still showed 36–38 % of the frame. | Portrait tablets use the small (portrait) art: `srcset` and `<picture>` source queries include `(max-width: 1068px) and (orientation: portrait)`. |
| 4 | Projects | At 768 portrait the full tiles cropped Halcyon to ≈ 37 %. | Portrait tablets get portrait art and a 3:4 full-tile media box. Field Notes half tile uses its portrait art up to 1068 px. |
| 5 | Projects | At 390 the sticky pass rode over the Northline sign artwork. | On phones the pass rail starts below the media (`top: var(--media-h)`), so the pass only rides over the copy, never the artwork. |
| 6 | Projects | Tile headlines wrapped to 4 lines at 390; at 1024 half tiles they wrapped to 3. | Phones 36/40; medium half tiles 40/44 with a 17/25 lead. |
| 7 | Projects | At 375 the pass label was truncated. | If the label does not fit, it shows "Learn more" and keeps the full label as `aria-label`. |
| 8 | Global | The media toggles were 38 px, the Leadership paddles 36 px. | `::before` hit-area expanders: 56 px on the toggles, 44 px on the paddles. Visual size unchanged. |
| 9 | Global | No safe-area handling. | `viewport-fit=cover`; bottom-pinned controls add `env(safe-area-inset-bottom)`. |
| 10 | My Book | The cover rendered at ≈ 170 px wide on phones. | The render bleeds to `min(118vw, 520px)`, centred, with `overflow-x: clip` on the section (the frames have white margins, so nothing visible is cut). |
| 11 | Logo strip | Marks were small at 21 px cap height. | 24 px cap, 56 px gap on phones. |
| 12 | History + Projects | Different dark backgrounds (user request). | Shared token `--surface-dark-band: #161617`; Projects header spacing reduced so the band reads as one section. |

### Reviewed, no change needed
- **Side Quests:** the five canvases already have portrait art. The next card shows at the edge; dots and the optional
  CTAs sit below the imagery and do not cover it. One design note: at 390 the "Variable" specimen breaks as
  "Vari / able" by design of the weight-axis artwork.
- **Leadership:** large photographs at 87.5vw, captions 14/20 below the image, paddles aligned to the content edge.
- **Case-study modal:** all four studies reviewed at 390 from top to bottom. Inset rounded images, readable copy,
  close control fixed at the bottom (safe-area aware), touch scroll locked to the panel, and the homepage scroll
  position restored on close (covered by `modal.js`).
- **1024 × 768 touch landscape:** the pinned landscape film; the lockup sits at 34 % height.

### Known and accepted
- The pass rides over the copy text while scrolling, as on Apple's product pages.
- The 768 portrait hero upscales the 540 px wide portrait cut, so it is soft at DPR 2.
- The small My Book frames (682 px) are upscaled about 1.5× at 390 with DPR 3.
- My Book scroll distance at 390 is 439 px (0.52 of the viewport) against 615 px (0.68) at 1440, so it is proportionate to a phone gesture (measured by `book.js`).

## 4. Unresolved media production requirements
1. **Hero:** a native portrait master (at least 1080 × 1920) of the final film. The current portrait cut is a crop
   of a 1080 p landscape source.
2. **My Book:** a higher-resolution small frame sequence (at least 1100 px) to stop the upscale on phones.
3. **History:** the portrait chapter films are the existing small encodes. Final chapter media needs portrait masters.
4. **Projects and case studies:** final project imagery needs both portrait (3:4 or 4:5) and landscape art. The
   temporary renders carry both.
5. **Baked-in text** ("temporary demo" and similar) in some rendered images is still waiting on the user's decision
   (Stage 19 open item).

## 5. Evidence index
- Full-page contact sheets: `<vp>/page.jpg` (after), `<vp>/page-before.jpg` (before) for all five viewports.
- Section captures: `<vp>/sections/*.jpg`.
- Before | after comparisons: `compare/<vp>-<section>.jpg` (375, 390, 768: hero, logos, information, history,
  projects a/b, my book).
- Measurements: `audit.json` (headlines, touch targets, media shown, overflow), `tech.json` (touch checks).
- Recordings (390 × 844, CDP touch): `../recordings/mobile-hero-to-information.mp4`, `mobile-history.mp4`,
  `mobile-project-modal.mp4`, `mobile-side-quests.mp4`, `mobile-book-leadership.mp4`.

## 6. Regression re-run (after the changes)
homepage 90/90 · case-study modal 171/171 · Side Quests 68/68 · Leadership 75/75 · My Book 60/60 (the phone media
expectation was updated to the D-037 bleed) · motion polish 22/22 · mobile technical checks 18/18 · after D-038 (play/pause restored): Side Quests 71/71, motion polish 22/22, mobile technical checks 18/18, audit 0 overflow / 0 small targets (the audit now measures layout size and skips controls with `pointer-events: none` while scaled out of view) · overflow clean at
every viewport. Hero, logo strip, Information, History and Projects are measurement suites; they ran without errors
and their measurement files were refreshed.
