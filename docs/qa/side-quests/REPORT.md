# Stage 12 — Side Quests · QA evidence

Status: **Interaction QA passed — awaiting user approval.** Reference: MacBook Neo "Get the highlights."
(`docs/references/sidequests/DOSSIER.md`, `MEASUREMENTS.md`). No recording supplied (D-002); behaviour is from the
measured reference data and the local captures in `_captures/sidequests/`. Decision: D-028.

## Implementation
- **One section** (`src/sections/side-quests/side-quests.{ts,css}`) with content in `src/content/site.ts`
  (`sideQuests`). The content is validated to be **exactly five** items.
- **Card content.** Each item has its own theme (light or dark) and one piece of media (`video` or `image`). The
  caption and CTA are both optional.
  - Images use responsive `<picture>` sources.
  - Videos load per breakpoint (`-small`, `-medium`, `-large`). Only the current and the next video are loaded.
- **Gallery.** A native horizontal scroller with `scroll-snap`. The five cards are equal (1260×680 at desktop,
  896/672×628 at medium, content width − 20 × 480 on phones).
- **Controller.** One small state machine (`playing | paused | ended`) with a requestAnimationFrame clock.
  - The clock runs only while the section is ≥ 50 % visible, playing and not suspended by the case-study modal.
  - Dwell is max(6.6 s, video length + 0.1 s).
  - Advancing is an eased horizontal scroll of 1 s (dot jumps take 0.75 s). Snapping is suspended while we drive
    the scroll.
  - Auto-advance never moves focus.
- **Media sync.** The current card's video plays from 0. Every other video is paused and rewound to 0.
- **Controls.**
  - A floating glass pill holds 5 dots: 8 px each, with the active dot 48 px wide (32 px on phones) and filled with
    the dwell progress. Next to it is a separate 56 px play/pause/replay button, 16 px apart.
  - The controls are sticky 32 px above the viewport bottom while the gallery is on screen (58 px on touch tablets,
    60 px on phones, 20 px on short phones).
  - The dots are a `tablist` with a roving tabindex and Arrow/Home/End keys. The button's label follows the state
    (Play / Pause / Replay).
- **Finite, no loop.** The gallery stops on card 5, the button becomes **Replay**, and Replay restarts at card 1.
- **Pausing.**
  - A manual pause is kept when you leave the section and come back.
  - Leaving the section auto-pauses it; returning resumes it unless you paused it.
  - A user swipe lands on the snapped card and pauses.
  - Reduced motion starts paused and makes every jump instant.
- **Failure.** A video that fails to load flags its card (`data-media-failed`). The poster stays visible and the
  gallery keeps advancing.

## Geometry vs reference (`qa.json → geometry`; section top at viewport top)
| Viewport | Header x/y | Card x/y/w/h | Caption x/y/w | Section h | Controls top (vt) |
|---|---|---|---|---|---|
| 1920×1080 ref | 330 / 144 | 330 / 240 / 1260 / 680 | 668 / 288 / 584 | 1166 | 992 |
| ours | 330 / 143.9 | 330 / 239.9 / 1260 / 680 | 668 / 287.9 / 584 | 1166 | 991.9 |
| 1440×900 ref | 90 / 144 | 90 / 240 / 1260 / 680 | 428 / 288 / 584 | 1166 | 812 |
| ours | 90 / 143.6 | 90 / 239.6 / 1260 / 680 | 428 / 287.6 / 584 | 1166 | 812 |
| 1024×768 ref | 64 / 120 | 64 / 202 / 896 / 628 | 234.5 / 246 / 555 | 1066 | 680 |
| ours | 64 / 120.4 | 64 / 202.4 / 896 / 628 | 234.5 / 246.4 / 555 | 1066 | 680 |
| 768×1024 (touch) ref | 48 / 120 | 48 / 202 / 672 / 628 | 106.5 / 246 / 555 | 1066 | 910 |
| ours | 48 / 120.4 | 48 / 202.4 / 672 / 628 | 106.5 / 246.4 / 555 | 1066 | 910 |
| 390×844 (touch) ref | 24.4 / 112 | 24.4 / 178 / 321.3 / 480 | 56.4 / 210 / 257.3 | 884 | 728 |
| ours | 24.4 / 112.3 | 24.4 / 178.3 / 321.3 / 480 | 56.4 / 210.3 / 257.3 | 884 | 728 |
| 375×667 (touch) ref | 23.4 / 112 | 23.4 / 178 / 308.1 / 480 | 55.4 / 210 / 244.1 | 884 | 591 |
| ours | 23.4 / 112.4 | 23.4 / 178.4 / 308.1 / 480 | 55.4 / 210.4 / 244.1 | 884 | 591 |

- **Control sizes:** pill 56 px high, play 56 px, 16 px apart, active dot 48 px (32 px on phones). The pill is
  192 px wide (176 on phones) because it holds 5 dots; the reference holds 7, so its pill is wider.
- **Page horizontal overflow:** 0 at all six geometry viewports. `overflow.json` was re-run: 0 unclipped at all 8.
- **Pinned range:** at 1440 the controls ride the viewport from rel −530 to +180 (710 px). The reference range is
  −460 to +180 (640 px). This is a deviation (below).

## Timing (`qa.json → timeline`, 1440×900, sampled every ≈ 500 ms)
- Card changes at 6.7 / 13.3 / 19.9 / 26.5 s. Dwell between changes is **6.61 s** (reference ≈ 6.6 s).
- Transitions take 1.13–1.15 s to settle on screen (reference ≈ 1 s; the scroll itself lasts 1.0 s).
- The gallery ended at 33.2 s with "Replay side quests gallery" and was still ended 3 s later (no loop).

## Acceptance tests: 71 / 71 passed (`qa.json → checks`)
- [x] At each of the 6 viewports (48 checks):
  - exactly five cards and five dots
  - header, card, caption and section height match the reference
  - controls top matches the reference
  - control sizes match the reference
  - no page overflow
- [x] Autoplay starts in view and advances through all five cards.
- [x] Dwell is 6.6 s ± 10 %, including the first card.
- [x] Each transition takes ≈ 1 s.
- [x] The gallery ends on card 5 with Replay and stays ended (no loop).
- [x] No video other than the current card's ever plays (checked per card throughout the timeline).
- [x] Replay restarts at card 1 and plays.
- [x] Pause holds for 8 s: no advance, no progress and the video stays frozen.
- [x] A manual pause is kept across leaving and returning.
- [x] Leaving auto-pauses (progress and video freeze); returning resumes.
- [x] Dot jumps:
  - while playing → card 4, and playback continues
  - while paused → card 2, and it stays paused
  - from ended → card 3, and playback starts
- [x] ArrowRight in the tablist selects the next card, and focus stays on the dots.
- [x] A 390 touch swipe (real CDP touch events) moves to the next card, pauses autoplay and does not scroll the page
  vertically.
- [x] Reduced motion starts paused, does not advance in 8 s, plays no video, and dot jumps are instant.
- [x] A blocked video (all `.mp4` requests aborted) flags its card, keeps the poster and the gallery still advances.
- [x] The optional CTA renders when configured (the `?sq-cta-preview` QA hook). No CTA is shown by default.

## Evidence
- Screenshots (`docs/qa/side-quests/`):
  - `1440x900-card-{1..5}.jpg`, `1024x768-card-{1..5}.jpg` and `390x844-card-{1..5}.jpg`
  - `1920x1080`, `768x1024` and `375x667-card-1.jpg`
  - `1440x900-ended.jpg`, `-reduced-motion.jpg`, `-failed-video.jpg` and `-cta-preview.jpg`
- Recordings:
  - `docs/qa/recordings/side-quests-1440-autoplay.mp4`: autoplay through cards 1–3, then pause, a dot jump to card 4,
    and resume.
  - `side-quests-390-autoplay.mp4`: autoplay on a phone, a dot jump to card 5, then pause.
- Reference comparisons: `docs/qa/_compare/sidequests-{1440,1024,390}.jpg`. They contain Apple captures, so they are
  gitignored (D-021).

## Deviations / open items
1. **All five side quests are temporary and fictional** (SQ-01…05). They are labelled "Temporary demo projects for
   layout review." under the section.
   - The note is our addition, positioned outside the measured flow so the geometry is unchanged.
   - Captions describe fictional objects only.
2. **The pinned range starts 70 px earlier** (rel −530 vs −460 at 1440).
   - The controls' natural position is the gallery bottom + 42 px (+50 at medium widths). That is what the measured
     vt values at 1920, 768 and 390 require.
   - The reference's earlier release point could not be reproduced with one sticky element without breaking those
     values. The +180 end of the range matches.
3. **The reference has 7 highlights; ours has 5**, as instructed. The dot pill is therefore narrower (192 / 176 px).
4. **Not verified from the reference (no recording):**
   - easing of the horizontal advance (ease-out cubic)
   - the 0.75 s dot-jump duration
   - the progress-fill style
   - the pill's glass fill
5. **The swipe-pauses behaviour is our choice.** The reference was not tested with touch drags during autoplay.
6. **The optional CTA** has no real destinations yet. Only the QA hook shows its treatment.
