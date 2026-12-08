# 04 — History · canonical specification

Status: **Specification ready** · Reference: Apple Watch Ultra 4 "Take a closer look." (`references/history/DOSSIER.md`)

## 1. Objective
A dark, explorable career stage: seven chapters presented as quiet pills beside a hero image; opening a chapter
expands it into a short story card while the stage media changes to that chapter's image or film.

## 2. User-approved adaptations
**Exactly seven** interactive career chapters (reference also has seven) · expanding navigation · independently
configurable media per chapter · contextual controls (prev/next, close, per-chapter media controls) · **distinct
mobile behaviour**.

## 3. Verified reference composition
Dark section (`theme-dark`): left-aligned header band, then a 760 px black stage (1440). Landing: hero image right,
vertical list of seven 56 px pills on the left (x = content column). Open: selected pill becomes a 423 px card
(156–231 px tall), list re-centres vertically, stage shows chapter media, up/down chevrons in the left gutter, × close
top-right.

## 4. Measured responsive geometry
| | 1440 | 1024 | 768 (touch) | 390 |
|---|---|---|---|---|
| Header | 48/52 w600 `#f5f5f7` | 40/44 | 40/44 | 32/36 |
| Stage height | 760 | — (measure at impl.) | 720 | 640 |
| Pill | 56 h, r28, bg `rgba(42,42,45,.72)`, label 17/21 w600 | same | same | 56 h, label 14/18 |
| Pill gap | 12 | 12 | 12 | 12 (horizontal row) |
| Pill list | vertical, x90, vertically centred | x64 | x48 | **horizontal scroll row** at stage bottom, sticky (pinned 320 px) |
| Open card | 423 w | 374 w | 374 w | **310 w carousel card**, x40, 10 px gap, neighbours peek |
| Prev/next | chevrons in left gutter | 44×44 at x2 | 44×44 | 40×88 paddles on card edges |
| Close | top-right | 44×44 | 44×44 | 36×36 top-right |

## 5. Content architecture
`history: { header, landingMedia, chapters[7]: { id, label, icon?, title (lead-in), body, media: {type: image|video,
sources by breakpoint, poster, alt, focalPoint/crop per breakpoint}, extras?: swatches | link } }`. Exactly seven
entries; validation fails the build otherwise.

## 6. Media requirements
- One landing image + seven chapter media; each chapter independently image or video, with per-breakpoint crops
  (desktop media sits right of the pill column; mobile media fills the stage above the card).
- Temporary: art-directed career imagery (generated/stock/user archive — see manifest). Dark-surface friendly.
- Videos load only when their chapter opens (MASTER-SPEC §11).

## 7. Observable interaction behaviour
Desktop/tablet: click/Enter on pill N → pill expands into card, media cross-fades to chapter N, chevrons + close appear;
prev/next move ±1 and are disabled at 1 / 7 (finite, no wrap); clicking another pill switches directly; close returns
to landing. Expansion settles within ≈ 1 s (reference ≤ 1.65 s sampled).
Small: landing pills in a horizontally scrollable row overlaid at the bottom of the stage (sticky while the stage
enters); tapping opens a centred card carousel with peeking neighbours and edge paddles; close returns to the row,
scrolled to the last chapter.
Escape: the reference does **not** close on Escape (1024 verified); we **add** Escape-to-close as an accessibility
improvement (documented deviation, does not change visuals).

## 8. Technical implementation approach
One component, two layouts (≥ 735 non-touch-tablet = vertical; small = horizontal) sharing a single state machine
(`landing | open(n)`). Pill expansion via FLIP (measure → transform/size transition) or CSS grid-template-rows +
width transition; media swap via opacity cross-fade. Native horizontal scroll (no snap, as reference) for the mobile
row; CSS scroll-snap for the open-card carousel. No animation library required.

## 9. Section-specific accessibility
Pills are `<button aria-expanded aria-controls>`; open card is a labelled region; chevrons/close have names; focus
stays on the activated control; arrow keys move between chapters when the list has focus; Escape closes (deviation
noted). Media alt text per chapter; videos have their own pause control. Reduced motion: instant swaps, no zooms.

## 10. Acceptance criteria
Exactly 7 chapters render; geometry per §4; finite navigation (disabled ends); list re-centres without jumping;
rapid clicks never leave two cards open; resize across 734/735 preserves the open chapter; mobile row sticky range
≈ 320 px at 390×844.

## 11. Required QA evidence
Per-chapter screenshots at 1440, 1024, 768, 390 vs `_captures/history/*chapter-N*` and `*-fu-*`; state-transition
recording; keyboard walkthrough; reduced motion.

## 12. Unresolved assumptions
Reference mobile chapters 3–7 inferred from 1–2; transition easing unmeasured; chapter content and media (user).

**Motion (D-034):** the section header uses the shared entrance (`reveal()`: 25 px, 0.5 s `cubic-bezier(0,0,.5,1)`, trigger 0.85 vh). Chevron, close and paddle hovers use `background-color .1s linear`.


## Stage 19 amendment (D-035, user-directed)
The stage follows apple.com/apple-watch-ultra-4 "Take a closer look": max-width 1440 px, centred. From 735 px up,
chapter media are offset right (`left: 26%`) and masked to black on the left (0→42 %) and at the top and bottom
(16 %). The list and chevrons are inset from the capped stage. Chapter copy no longer has a "Placeholder." prefix.


## Stage 20 amendment (D-036, user-directed)
The stage is a 28 px rounded tile at the content-column width (no longer 1440 px edge to edge). The list inset is min(90px, 6.25vw); small-screen row pills start 20 px into the stage.


## Stage 21 amendment (D-037, user-directed)
The band colour is `--surface-dark-band` (#161617), shared with Projects. Portrait tablets (≤ 1068 px, portrait) use the small portrait art, in both `srcset` and `<picture>` sources.
