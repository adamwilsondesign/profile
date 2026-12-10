# 05 — Projects (gallery) · canonical specification

> **Amended by D-046 (supersedes the D-044 masthead):** the section title "Projects." is set at the shared statement
> size like every other section header: Inter Tight 700, −0.05em, 88/80 (64/58 tablet, 44/40 phone). Header padding
> returns to 48 px below (32 phones). In the nav, Side Quests belongs to Projects: the Projects link stays current
> through both sections.


Status: **Specification ready** · Reference: iPad Pro "M5. Creator. Accelerator." (`references/projects/DOSSIER.md` §A)
The case-study modal is a **separate component**: `05b-case-study-modal.md`.

## 1. Objective
Present four flagship projects as cinematic showcases on a dark surface, each with a floating "Learn more" control that
opens the shared editorial case study.

## 2. User-approved adaptations
**Exactly four** project showcases in the order **full width → half width → half width → full width**. Each opens
the **same reusable** case-study modal populated with its own content.

## 3. Verified reference composition (full-width tile)
Black surface; oversized product media bleeding beyond the content column (1752 px box at 1440, clipped by viewport);
centred 80 px near-white headline below the media (above it on small, left-aligned); centred 735 px lead paragraph
(21/29 w600 `#86868b`, white emphasis); stats row; floating 375×56 "Learn how … ⊕" pill sticky 30 px above the viewport
bottom while the tile is on screen, collapsing to a 56 px circle as the tile leaves.

**No reference exists for the half-width tile** — every iPad Pro theme subsection is a full-width stacked block.

## 4. Measured responsive geometry
Full-width tile (reference): headline 80/84 (≥ 1069), 64/68 (medium), 40/44 left-aligned above media (small); lead
paragraph 735 px / 341 px; media overflow ≈ 1.22× viewport width at 1440; pill 375×56 (324×56 small), bottom offset
30 px; pill pinned ≈ 1280 px at 1440 / 1160 px at 390.

Half-width tile (**designed, provisional**, to be validated in the foundation stage): two tiles side by side inside the
1260 px content column with a 20 px gutter (design-system gallery gap) → 620 px each at 1440; media contained within
the tile (no overflow, 28 px radius as in other Apple tile references); headline at section-header scale (48/52);
paragraph optional/short; its own floating "Learn more" pill bottom-centred **within the tile** (not viewport-sticky,
because two sticky pills side by side would collide). Below 735 px the two half tiles stack as full-width small tiles.

## 5. Content architecture
`projects[4]: { id, layout: 'full'|'half', title, lead, stats?[], media: {video|image by breakpoint, poster},
ctaLabel, caseStudy: <ref to case-study content> }`. Validation: exactly four, layouts exactly
[full, half, half, full].

## 6. Media requirements
Full tiles: oversized hero media (≈ 1.2× content width, transparent/black background so overflow reads as bleed),
play-once or loop (reference plays once, 5.47 s). Half tiles: 4:5 or 1:1 contained media. Per-breakpoint encodes.
Temporary: rendered device/product compositions or project imagery — never repeated across tiles.

## 7. Observable interaction behaviour
- Full tiles: media plays when the tile enters (once); pill expands from 56 px circle to full label as the tile
  enters, stays sticky near the viewport bottom, collapses as the tile leaves.
- Half tiles: in-tile CTA; hover lifts nothing (no card shadows — creative direction).
- Activating any CTA opens the case-study modal with that project's content; on close, focus returns to that CTA and
  scroll position is unchanged.

## 8. Technical implementation approach
Gallery is a plain section of four tiles (CSS grid for the half row). Sticky pill: `position: sticky; bottom: 30px`
inside each full tile, width animation driven by an IntersectionObserver ratio (transform/clip, not width, for
compositor-friendliness). The gallery only emits `openCaseStudy(projectId, triggerEl)`; it knows nothing about modal
internals.

## 9. Section-specific accessibility
CTAs are buttons with project-specific names ("Learn more about <project>"); `aria-haspopup="dialog"`. Media alt
text; reduced motion: posters only.

## 10. Acceptance criteria
Exactly four tiles in the specified arrangement at ≥ 735; stacked at ≤ 734; full-tile geometry per §4 (±2 px vs
reference at 1440/1024/390); pill sticky range and collapse behaviour match reference within ±20 px; modal opens for
each tile with the correct content.

## 11. Required QA evidence
Side-by-side full tile vs `_captures/projects/*-01-top.jpg`; half-tile row screenshots at 1440/1024/768 (no reference —
design review instead); pill sticky trace; modal-open per tile.

## 12. Unresolved assumptions
Half-tile design (no reference) needs user approval; project list, media and copy (user); whether full-tile media
should play once (reference) or loop.

**Motion (D-034, supersedes the collapsed-circle resting state above):** the pass follows Apple's measured floating-pass choreography. On entry: rise 86 → 0 px with circle scale 0.01 → 1 (0.8 s spring), icon pop at 0.66 s, circle → pill at 0.87 s (0.58 s, overshoot), label at 1.17 s. On exit: label, then width (0.15 s), then scale to 0.01 (0.45 s). Out of view the pass is hidden and takes no pointer events. Keyboard focus always brings it in. Reduced motion: a static circle that expands without animation. Verified against Apple's trace in `tools/qa/motion-polish.js`.


## Stage 19 amendment (D-035, user-directed)
- A visible header "Projects." (History header style).
- Each tile is media followed by copy: a centred H3 (80/84, 48/52 on half tiles, 40/44 small) from the case-study
  title, and a lead (21/29 `#86868b`, white emphasis) from the intro block. The reference is the ipad-pro
  section-themes structure.
- The pass rail spans the whole tile.
- The pass material is blurred glass on every tile, `rgba(66,66,69,.7)` + `blur(7px)` (light variant removed).
- The in-view trigger has hysteresis: enter above 35 %, leave below 15 %.


## Stage 20 amendment (D-036, user-directed)
Media are 28 px rounded tiles on the content column with a 20 px gap (no longer full-bleed). Copy sits below each tile, on black.


## Stage 21 amendment (D-037, user-directed)
The section background is `--surface-dark-band`, shared with History; header padding `0 inset 48px` (small 32px). Phones: headlines 36/40; the pass rail starts below the media (`--media-h`), so the pass rides over copy only; a "Learn more" short label with the full `aria-label` when the label does not fit; pass bottom offset adds the safe-area inset. Portrait tablets: portrait art and a 3:4 full-tile media box; Field Notes uses portrait art up to 1068 px. Medium half tiles: headline 40/44, lead 17/25.
