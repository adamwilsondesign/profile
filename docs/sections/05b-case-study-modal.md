# 05b — Case-study modal (shared component) · canonical specification

Status: **Interaction QA passed — awaiting approval** (Stage 11; evidence `docs/qa/case-study/REPORT.md`, decisions D-027) · Reference: iPad Pro "Learn more" expanded experience (`references/projects/DOSSIER.md` §B)
Used by: Projects (4 triggers). Kept separate from the gallery so it can be implemented, tested and reused on its own.

## 1. Objective
A full-viewport, independently scrolling editorial reading space for a project case study that keeps the homepage
in place behind it.

## 2. User-approved adaptations
One **reusable**, **independently scrolling** editorial case-study modal, populated per project.

## 3. Verified reference composition
Transparent scrim with `backdrop-filter: blur(20px)` over the page; black content panel starting 62 px from the top
(58 on touch), max width 1400 px, 20 px side gutters at 1440 (10 px ≤ 1068, 8 px small); rounded top corners (radius
unverified); content: centred title (56/60) → full-panel-width hero media → repeated chapters [H3 48/52, lead 21/29
w600 grey with white emphasis in a 653 px column offset to x312 at 1440, media / data visualisation, H4 28/32];
56 px circular × close fixed at bottom centre (exactly where the trigger pill was).

## 4. Measured responsive geometry
| | 1920 | 1440 | 1024 | 768 | 390 |
|---|---|---|---|---|---|
| Panel x / width | 260 / 1400 | 20 / 1400 | 10 / 1004 | 10 / 748 | 8 / 375 |
| Panel top | 62 | 62 | 62 | 58 | 58 |
| Title | 56/60 centred | 56/60 | 48/52 | 48/52 | 32/36 left |
| H3 | 48/52 | 48/52 | 40/44 | 40/44 | 32/36 |
| Lead | 21/29, 653 px | 21/29, 653 | 21/29, 634 | 634 | 19/27, 273 |
| Close | 56 circle at trigger position | | | 56, fill `rgba(73,73,76,.725)` (touch) | same |

## 5. Content architecture
_Implemented (Stage 11) as typed blocks matching the reference's editorial sequence: `{ title, hero, heroFocus?, blocks: intro | comparison | asym(right/left) | showcase | pair }` in `src/content/projects.ts`; the original sketch below is kept for history._
`caseStudy: { title, heroMedia, chapters[]: { heading, lead (rich), blocks[]: media | text | stat | quote | gallery },
credits? }`. Content is data; the modal renders any project.

## 6. Media requirements
Loaded **on demand when the modal opens** (MASTER-SPEC §11); hero media preloaded on CTA hover/focus. Full-panel-width
images (≈ 1400 px desktop) with small-viewport variants. Temporary content per project in the manifest.

## 7. Observable interaction behaviour
Open (≈ 1 s): page scroll locks, scrim blurs, panel rises to its resting top, trigger pill morphs/cross-fades into the
close button. Scrolling scrolls the panel only. Close via ×, Escape or (touch) the close button: ≈ 0.8 s reverse
transition; scroll position exactly preserved; focus returns to the trigger.

## 8. Technical implementation approach
Native `<dialog>` with `showModal()` (built-in focus containment, Escape, top layer, `inert` background) styled to
the measured geometry; the dialog element itself is the scroll container (`overflow-y: auto`, `overscroll-behavior:
contain`); body scroll lock by `overflow: hidden` on `<html>` (as reference) with scrollbar-gutter compensation. Open/
close transitions with CSS transitions on `[open]` + `@starting-style`, JS fallback. Content rendered from data;
lazy media mount.

## 9. Section-specific accessibility
`aria-labelledby` title; focus to dialog on open, trapped (reference leaked one Tab — we must not); Escape closes;
close button named; return focus; reduced motion: fade only, no rise.

## 10. Acceptance criteria
Geometry per §4 at all listed viewports; page scrollY identical before/after; Tab never leaves the dialog; Escape and ×
both close on desktop and touch; opening each of the four projects shows only that project's content; media for
closed projects never loads before first open.

## 11. Required QA evidence
Modal screenshots top + 3 scroll positions vs `_captures/projects/*-modal-*`; focus-trap Tab trace; scroll-preservation
trace; network log proving on-demand media loading.

## 12. Unresolved assumptions
Panel corner radius and open/close easing (unmeasured); whether the panel's rise is translate or scale (to verify on
a recording/real device); case-study content (user).


## Stage 19 amendment (D-035, user-directed)
- The full-screen `backdrop-filter` scrim is replaced by four fixed blur veils framing the panel. The top veil
  tracks the rising panel; the gutter and bottom veils fade in during the final 20 %.
- The trigger pill morphs in place into the 56 px close button: label fade, width collapse, + rotating to ×. The
  close button uses the reference glass material.
- Close mirrors open.
- The eyebrow and demo-data note are removed.


## Stage 20 amendment (D-036, user-directed)
The hero, asymmetric, showcase and pair images are fully rounded (18 px, 14 px small) and inset 20 px from the panel edge; none bleed edge to edge.


## Stage 21 amendment (D-037, user-directed)
The close control bottom offset adds `env(safe-area-inset-bottom)`.
