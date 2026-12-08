# Stage 09 — History · QA evidence

Status: **Interaction QA passed — awaiting user approval.** Reference: Apple Watch Ultra 4 "Take a closer look."
(`docs/references/history/DOSSIER.md`). No recording supplied (D-002) — the live-page capture is the behavioural
evidence.

## Implementation
`src/sections/history/` — `<section id="history">` after Information. Content: `src/content/site.ts` → `history`
(header, landing media, **exactly seven chapters** — content validation throws otherwise).
- **≥ 735 px:** vertical list of seven pills over a 760 px stage (720 medium/touch). Selecting a pill expands it in
  place into a 423 px card (374 medium) while the list re-centres vertically; the stage media cross-fades to that
  chapter (image or looping video with its own pause control). Chevrons (prev/next, finite) appear in the left gutter
  and a close × at the stage's top-right. Escape also closes (accessibility addition, no visual change — D-013).
- **≤ 734 px:** reference mobile model — a horizontal pill row, sticky near the bottom of the viewport while the
  stage scrolls in; opening a chapter swaps the row for a snap carousel of 310 px cards with 40×88 paddles; closing
  returns to the row scrolled to the last chapter.
- One state variable (`open`: −1 landing / 0–6). Chapter videos load on first open only; inactive videos pause.
- Reduced motion: no expansion/crossfade transitions (instant state changes), no autoplay.

## Results (`docs/qa/history/qa.json`)
| Check | Reference | Ours |
|---|---|---|
| Stage height | 760 (1440) · 720 (768) · 640 (390) | 760 · 720 · 640 |
| Pill | 56 high, radius 28, 12 px gap (68 px pitch), list at the content inset | 56, 28, 68 px pitch, x90 (1440) / x64 (1024) / x48 (768) |
| Landing list | vertically centred, height 464 with 7 closed pills | 464, centred (offset 0) |
| Open card width | 423 (1440) / 374 (1024) | 423 / 374 (768: 374) |
| List re-centring on open | yes (first pill rises when ch. 7 opens) | centre offset 0 px for chapter 1 and chapter 7 |
| Chevrons | ≈ x45 centre, 36 px; 44 px at x2 on 1024/768 | centre x45, 36 px; 44 px at x2 |
| Close × | top-right of stage, centre ≈ x1402 (1440); 44 px at x964 (1024), x708 (768); 36 px at x334 (390) | x1384–1420 (centre 1402); 44 px at x964 / x708; 36 px at x334 |
| Sequence 1 → 7 via next | each chapter exactly once | active 0,1,2,3,4,5,6 at all 4 viewports; 1 open card each time |
| Finite ends | next disabled on ch. 7 (768) | prev disabled on ch. 1, next disabled on ch. 7 (all viewports) |
| Non-adjacent jump / revisit | — | 2 → 6 → 2 correct |
| Rapid selection (5 clicks in 200 ms) | — | last click wins (ch. 5); only one open item; outgoing cards fade out within the transition |
| Close from every chapter | — | landing state, focus returns to that chapter's pill (7/7) |
| Keyboard | Enter on pill opens; Escape did nothing (1024) | Enter opens, Escape closes (D-013), ArrowDown moves to next pill |
| Resize 1440 → 390 → 1440 while ch. 5 open | — | stays on ch. 5; carousel scrolled to slide 5; back to one open card |
| Mobile row sticky | pins at viewport y540 for 320 px of scroll | **y540 for 320 px** (after fix below) |
| Mobile carousel | 310 px cards, 10 px gap, paddles 40×88 in the gutters (prev x0, next x350) | 310 / 10; slide offsets 0, 320 … 1920; paddles 40×88 at **x0 / x350** |
| Mobile close → landing | row stays scrolled to the last chapter | row scrolled to last chapter (scrollLeft 664 after closing ch. 5) |
| Failed media (ch. 4 image, ch. 5 video blocked) | — | `data-media-failed`, UI keeps working |
| Page horizontal overflow | — | 0 px at all 8 viewports (`docs/qa/overflow.json`, innerWidth = viewport width) |

## Fixes made during QA
1. **Mobile sticky range** was 560 px (row could ride the whole stage). The row now sits in a 406 px zone at the
   bottom of the stage, so it pins for exactly 320 px at y540, matching the reference trace (390×844, innerHeight
   844). `bottom: 27vh` is fitted to that trace; the reference's own unit is **unverified**.
3. **Page-level horizontal overflow on phones (real defect).** The next paddle sat at x370–410, 20 px past the
   screen, so emulated phones zoomed the page out (innerWidth 410, innerHeight 888 at 390×844). The old
   `scrollWidth − innerWidth` check could not see this because both values were zoomed. Paddles now sit in the
   gutters exactly as in the reference (x0 / x350), and a new check, `tools/qa/overflow.js` → `docs/qa/overflow.json`,
   compares against the configured viewport and lists any unclipped element past the edge: **0 at all 8 viewports**.
4. QA harness: Playwright's `page.click()` on the small-layout close button ran `scrollIntoViewIfNeeded` and moved the
   page by 664 px — a harness artifact (a raw pointer click at the same point does not scroll). The script now uses
   raw pointer clicks for that control.

## Evidence
- Screenshots: `docs/qa/history/<vp>-landing.jpg`, `<vp>-chapter-1…7.jpg`, `<vp>-after-close.jpg` (1440, 1024,
  768, 390), `1440x900-jump-2-to-6.jpg`, `resize-1440-to-390-chapter5.jpg`, `390x844-swiped-to-5.jpg`,
  `1440x900-reduced-motion.jpg`, `1440x900-failed-media-ch4.jpg`.
- Recordings: `docs/qa/recordings/history-1440-sequence-close.mp4` (1 → 7 via chevrons, close),
  `history-1440-rapid-jump.mp4` (2 → 6, rapid 1/4/7/3, close), `history-390-mobile.mp4` (row → chapter 2 → paddles →
  swipe → close).
- Side-by-side with the reference: `docs/qa/_compare/history-*.jpg` (gitignored — contains Apple captures, D-021).

## Discrepancies / open items
1. Card heights are 96–121 px against the reference's 156–231 px because the placeholder copy is shorter; the card
   grows with real copy (content-driven).
2. The reference's first pill carries a colour-swatch icon (product finishes); not applicable — all pills use ⊕.
3. The reference 390 "chapter" captures were taken at a scroll position showing a different block of the page, so
   mobile comparison uses the measured follow-up data (`followup-mobile-chapters.json`) rather than images.
4. **Temporary media:** NASA ISS Earth footage stands in for seven life chapters (HIST-MEDIA-01). Chapter copy is
   labelled placeholder. Real chapter titles, copy and imagery are needed from you.
5. Desktop "rapid selection" shows outgoing cards fading for up to 650 ms; only one item is ever expanded.
