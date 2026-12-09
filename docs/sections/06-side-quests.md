# 06 — Side Quests · canonical specification

Status: **Interaction QA passed — awaiting approval** (`docs/qa/side-quests/REPORT.md`, D-028) · Reference: MacBook Neo "Get the highlights." (`references/sidequests/DOSSIER.md`)

## 1. Objective
A self-playing reel of five side projects — each card art-directed on its own terms — with the reference's floating
progress dots and play/pause control.

## 2. User-approved adaptations
**Exactly five** independently art-directed multimedia side projects · each supports **static or animated media**,
**optional copy** and an **optional CTA** · the reference's floating progress navigation and playback controls.

## 3. Verified reference composition
White surface; left-aligned header; horizontal row of 28 px-radius media cards (1260×680 at 1440, next card peeking);
centred caption near each card's top; floating control centred near the viewport bottom: 240×56 dot pill (active dot
48 px with progress fill) + 56×56 play/pause, 16 px apart.

## 4. Measured responsive geometry
| | 1920 | 1440 | 1024 | 768 | 390 | 375 |
|---|---|---|---|---|---|---|
| Card | 1260×680 | 1260×680 | 896×628 | 672×628 | 321×480 | 308×480 |
| Gap | 20 | 20 | 20 | 20 | ≈20 | 20 |
| Caption | — | 28/32, 584 px | 24/28 | 24/28 | 17/21 | 17/21 |
| Control bottom offset | — | 32 | 32 | 58 | 60 | 20 |
| Active dot | | 48 | 48 | 48 | 32 | 32 |
With five cards the dot pill shrinks proportionally (reference: 7 dots in 240 px → 5 dots: width derived from the same
dot size and spacing, ≈ 192 px; provisional, verify visually).

## 5. Content architecture
`sideQuests[5]: { id, theme: light|dark, caption?: rich, cta?: { label, href }, media: { kind: 'image'|'video',
sources by breakpoint (landscape desktop, portrait small), poster, alt }, dwellMs? }`. Exactly five.

## 6. Media requirements
**Media engines limited to what v1 compositions need: `image` and `video` only** (MP4 + poster). Lottie, WebGL,
canvas or interactive embeds are **not** implemented until a confirmed project requires one (then added as a new
`kind`, logged in DECISION-LOG). Landscape 1.85:1 desktop and portrait 0.67:1 small crops per card. Inactive cards'
videos stay unloaded/paused (MASTER-SPEC §11).

## 7. Observable interaction behaviour
- Autoplay starts when the section is visible; dwell ≈ 6.6 s per card (or the card's video duration if longer —
  reference video cards ≈ same cadence), ≈ 1 s eased horizontal transition.
  Implementation (D-033): video cards take progress from the film itself and advance ≈ 0.1 s after it ends (never
  cut short by slow loading); stills use the dwell clock. A swipe/drag during an advance cancels it (user takeover).
- Active dot elongates and fills over the dwell; clicking a dot jumps there and continues.
- Pause holds indefinitely; play resumes. Leaving the section auto-pauses; returning resumes **unless the user paused
  manually** (we preserve manual pause — MASTER-SPEC §11; reference not verified on this point).
- After card 5: stop on the last card; button becomes **Replay**.
- User swipe/scroll of the gallery (native snap) takes over: autoplay pauses (provisional; reference unverified).
- Optional CTA: rendered under the caption as a text link with arrow (reference has none; restrained).

## 8. Technical implementation approach
Native horizontal scroller (`overflow-x: auto`, `scroll-snap-type: x mandatory`, hidden scrollbar) + small controller
(state: playing/paused/ended, index, timer via `requestAnimationFrame` progress) driving `scrollTo({behavior:'smooth'})`
and the progress fill (`transform: scaleX`). Floating control `position: sticky` (bottom offsets per §4) within the
section. No carousel library.

## 9. Section-specific accessibility
Dots are a `tablist` with named tabs; play/pause/replay `<button>` with live label; autoplay stops under reduced motion
(start paused, no auto-advance); each card's media alt; CTAs reachable by keyboard; auto-advance never moves focus.

## 10. Acceptance criteria
Exactly five cards; geometry per §4; dwell 6.6 s ± 10 %; transition ≈ 1 s; Replay at end; manual pause preserved across
leave/return; dot jump correct from any state; no hidden videos playing (verified via `paused` on all non-current).

## 11. Required QA evidence
Timeline JSON from the harness (same sampler as `data/1440x900.json`) compared with reference cadence; screenshots per
card at 1440/1024/390; reduced-motion; blocked-video fallback.

## 12. Unresolved assumptions
Project list/media/copy (user); CTA visual treatment (no reference); dot-pill width for 5 dots; swipe-pauses-autoplay
behaviour.

**Motion (D-034):** the dot pill and play button enter and leave with gallery visibility on the floating-pass choreography (rise and scale spring; exit scale 0.45 s). Focus keeps them in. Dot width animates `.4s cubic-bezier(.33,0,.67,1)` and backgrounds `.25s linear`. The header uses the shared entrance. Static under reduced motion.


## Stage 19 amendment (D-035, user-directed)
- The play/pause/replay button is removed (user direction). Dots select a card and resume autoplay, including from
  the ended state. A swipe pauses until a dot is chosen or the section is left. Reduced motion never autoplays.
- Open accessibility risk: WCAG 2.2.2.
- The "temporary demo" note is no longer rendered.


## Stage 21 amendment (D-037, user-directed)
The controls bottom offset adds `env(safe-area-inset-bottom)`. Portrait art reviewed at all five viewports; no change.


## Stage 21 follow-up (D-038, user-directed)
The play/pause button is back (56 px, right of the dot pill, pause / play / replay glyphs). Playback is the default when the gallery enters view; a manual pause holds across leave and return; dots keep the current play/pause choice and replay after the end. Reduced motion starts paused.
