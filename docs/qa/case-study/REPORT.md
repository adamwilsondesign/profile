# Stage 11 — Shared case-study modal · QA evidence

Status: **Interaction QA passed — awaiting user approval.** Reference: the iPad Pro "Learn more" expanded experience
(`docs/references/projects/DOSSIER.md` §B, `data/followup-modal.json`). No recording supplied (D-002); behaviour is
from the measured reference data plus local captures (`_captures/projects/*-modal-*.jpg`). Decision: D-027.

## Implementation
- **One component** (`src/sections/case-study/case-study.{ts,css}`), mounted once. It listens to
  `casestudy:open` from the gallery and renders the requested project from `src/content/projects.ts`. The four
  projects share the same template; only content and imagery differ.
- **Native `<dialog>` with `showModal()`.** The page becomes inert (keyboard and pointer). The dialog itself is the
  scroll container (`overscroll-behavior: contain`). The page is locked with `html { overflow: hidden }` (as in the
  reference) plus scrollbar compensation. The homepage is never unmounted, navigated or scrolled. `scrollY` is
  saved on open and re-asserted on close.
- **Choreography:**
  - Open (≈1 s): the transparent scrim fades its `blur(20px)` in, and the black panel rises min(40 vh, 360 px) to
    its resting top. Opacity completes in the first 35 %.
  - At the same time, the trigger pill **morphs into the 56 px close circle** at the bottom centre (FLIP from the
    pill's rect). The pill is hidden while the modal is open.
  - Close (≈0.8 s) is the reverse. Closing during the opening reverses the running animations from their current
    point.
  - Reduced motion: a 200 ms fade only, and comparison bars are drawn without growth.
- **Dismissal:** the close button (mouse, touch or keyboard) or Escape. The browser's own close (close-watcher
  rules on repeated Escape) runs the same clean-up. Focus moves to the dialog on open and returns to the trigger
  on close.
- **Suspension** (`src/lib/page-suspend.ts`) while the modal is open:
  - Inline videos pause only if they are playing, and resume from the same frame on close. A play-once video that
    has ended stays on its end frame.
  - The Tidewater canvas pauses and resumes.
  - The logo-strip marquee pauses through `html.is-suspended`.
- **Editorial template:** blocks are rendered in the reference's sequence:
  1. Demo eyebrow, centred title (left on small), and a full-panel-width hero.
  2. Heading, small centred visual, lead in the 653 px column.
  3. Comparison: bars in the column with large figures beside them, plus a **demonstration-data note**.
  4. Asymmetric text (327 px) with the image bleeding to the right edge.
  5. The mirror of block 4: the image bleeds to the left edge.
  6. Large central showcase (930 px) with a lead.
  7. Two side-by-side images flush to both panel edges, each with its own text.
  8. 200 px of closing whitespace.
  - No Challenge / Process / Results headings (asserted).
- **Media on demand:** the case content is built on open. Images below the hero are `loading="lazy"` inside the
  dialog scroll. The hero is preloaded on CTA hover or focus. **No `/media/case/` request at page load** (asserted).

## Geometry vs reference (`qa.json → geometry`, Halcyon)
| | Reference | Ours |
|---|---|---|
| Panel x / y / w @1920 | 260 / 62 / 1400 | **260 / 62 / 1400** |
| @1440 | 20 / 62 / 1400 | **20 / 62 / 1400** |
| @1024 | 10 / 62 / 1004 | **10 / 62 / 1004** |
| @768 (touch) | 10 / 58 / 748 | **10 / 58 / 748** |
| @390 (touch) | 8 / 58 / 375 | 8 / 58 / **374** (page width 390 − 2×8) |
| Close circle @1920 / 1440 / 1024 / 768 / 390 | (932,994) (692,814) (484,682) (356,938) (167,758) | **identical at all five** |
| Close fill (touch) | rgba(73,73,76,.725) | same (also used on desktop, where the reference fill is unmeasured but visually the same grey) |
| Title @1440 | 56/60 centred, w979 | 56/60 centred, w979 |
| Title @1024 / 390 | 48/52 w703 / 32/36 left | 48/52 w703 / 32/36 left |
| H3 / lead / H4 x @1440 | 312 / 312 (w653) / 312 (w817) | **312 / 312 (w653) / 312 (w817)** |
| @1024 | 166 (40/44) / 166 w634 / 166 w692 | **166 (40/44) / 166 w634 / 166 w692** |
| @390 | 59 (32/36) / 59 w273 19/27 / 59 w273 28/32 | 59 (32/36) / 59 w272 19/27 / 59 w272 28/32 |
| Asymmetric text / image @1440 | text x312 w327, image from x≈756 to the edge | text x312 w327, image x756 → 1420 |
| Mirror @1440 | image to ≈700, text x≈801 | image 20 → 721, text x802 |
| Showcase | ≈930 wide, centred | 930, centred |
| Pair @1440 (panel-relative) | 0–664 and 730–1400 | 0–664 and 730–1400 |
| Corner radius | unverified (capture pixels ≈ 27, all four corners) | 28 |
| Scroll height @1440 / 1024 / 768 / 390 | 6802 / 5859 / 5855 / 5547 | 5789 / 4931 / 4389 / 4927, shorter because there is less content (6 blocks vs ~5 longer chapters) |

## Timing (`qa.json → timing`, sampled every 40 ms at 1440)
- Open: panel settled at y62, opacity 1, after **880 ms** (reference 0.9–1.1 s). Per project from click to
  `open`: 1041–1133 ms.
- Close: **846 ms** to fully closed (reference ≈ 800 ms). Per project: 826–859 ms.
- Reduced motion: no transform at any time; open in 136 ms.

## Acceptance tests: 171 / 171 passed (`qa.json → checks`)
Run per project (all four) at 1440×900 (mouse) and 390×844 (touch emulation):
- [x] The CTA opens the correct project (data, title); the dialog receives focus.
- [x] All 6 template blocks and the hero are present, every image renders, and the demo-data note is shown.
- [x] Scrolling moves the dialog only, the page `scrollY` is constant, and **overscroll at the end does not chain
  to the page**. The touch test uses real CDP touch drags: `synthesizeScrollGesture` does not scroll even the plain
  page in this headless mobile emulation (verified), so the test uses `Input.dispatchTouchEvent`.
- [x] Screenshots at the middle and the end.
- [x] 14 Tab presses never leave the dialog (the reference leaked one).
- [x] Close button from the **end**: scroll restored exactly, focus back on the trigger, page unlocked, media
  resumed, trigger visible.
- [x] Reopening starts at `scrollTop 0` (initial state).
- [x] **Escape from the middle**: scroll restored exactly.
- [x] Keyboard Enter on the CTA opens; Enter on the close button from the **top** closes; scroll and focus restored.
- [x] Rapid open/close ×5 (Escape 120 ms after each open): always settles closed, restored and unsuspended.
- [x] At all five geometry viewports, open then close restores `scrollY` exactly.

Also checked:
- Reduced motion (above).
- Page media during the modal (scratch run): Tidewater playing → paused → playing. The Halcyon video was paused
  at 1.4 s while the modal was open and resumed from 1.4 s after close; after it ended, reopening left it ended.
- Page overflow: `overflow.json`, 0 unclipped at all 8 viewports (re-run, unchanged).
- Earlier stages: the Stage 10 projects QA was updated so each CTA activation closes the modal it now opens.
  Results were unchanged. Hero, History, Information and Logo-strip QA were re-run with only timing jitter, and
  their committed evidence was left as is.

## Evidence
- Screenshots (`docs/qa/case-study/`):
  - `<vp>-halcyon-top.jpg` at 1920, 1440, 1024, 768 and 390.
  - `<vp>-<project>-{open,middle,end}.jpg` for all four projects at 1440 and 390.
  - `1440x900-reduced-motion-open.jpg`.
- Recordings:
  - `docs/qa/recordings/case-study-1440-open-scroll-close.mp4`: Halcyon opened, wheel-scrolled and closed with the
    button; then Tidewater from a half tile.
  - `case-study-390-open-scroll-close.mp4`: Northline on a phone.
- Reference comparisons in `docs/qa/_compare/case-{1440-top,1440-middle,1440-end,1024-top,390-top,390-middle}.jpg`.
  These contain Apple captures, so they are gitignored (D-021).

## Deviations / open items
1. **Content and imagery are temporary and fictional** (CASE-01…04, CASE-TXT).
   - Every modal shows "Temporary demo project · fictional content for layout review".
   - Comparison figures are design properties of the fictional systems (type sizes, measures, sign heights,
     simulated speeds), each labelled "Demonstration data — placeholder values for layout review, not project
     results".
   - No results, clients or achievements are claimed.
2. **The demo eyebrow** is our addition. The title keeps the reference's position: the top padding was reduced by
   the eyebrow's height.
3. **Unverified reference values** were set from capture pixels or estimated:
   - Corner radius 28 (the capture reads ≈ 27).
   - Easing: open `cubic-bezier(.22,.9,.26,1)`, close `cubic-bezier(.5,0,.75,.3)`.
   - Rise distance.
   - Block spacing (160 / 120 / 90).
   - The desktop close fill.
   - Whether the reference panel rises or scales is still unverified (D-002, no recording).
4. **Hero is a still.** The reference hero is animated, but the case heroes are temporary stills. The Halcyon tile
   film's end frame is reused.
5. **The scroll height is shorter** than the reference because there is less content per case study (see the
   geometry table).
6. **Phone hero crop** is 4:3 with a per-project focal point (`heroFocus`; Northline 18 %) so the subject is
   preserved.
