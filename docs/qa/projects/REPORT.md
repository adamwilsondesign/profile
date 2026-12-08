# Stage 10 — Projects homepage gallery · QA evidence

Status: **Interaction QA passed — awaiting user approval.** Reference: iPad Pro "M5. Creator. Accelerator." theme
tile + floating "Learn how … ⊕" pill (`docs/references/projects/DOSSIER.md` §A). The half-width tile has **no
reference** (D-011) — evaluated by design review. No recording supplied (D-002).

## Implementation
`src/sections/projects/` + one shared dataset `src/content/projects.ts` (also used by the Stage 11 modal). Validation
throws unless there are exactly four projects in the order full, half, half, full.
- Tiles are full-bleed art-directed visuals with one floating CTA each, on a black surface with 12 px seams (8 px
  small) and no card framing (D-026). Full tiles are viewport-height (max(640, min(100vh, 1100))). The half row is
  side by side at ≥ 1069 px (viewport height), 4:5 at 735–1068 px, and stacked 4:5 tiles at ≤ 734 px.
- **CTA pill**: `position: sticky; bottom: 30px` inside an absolutely positioned rail per tile, so it pins 30 px above
  the viewport bottom but can never leave its tile. It expands from a 56 px circle to its full label while the tile
  occupies > 35 % of the viewport. The expansion is a clip-path inset plus icon translate, not a width animation.
  Its width = 20 px left padding + label + 16 px gap + 36 px ⊕ + 10 px right padding, capped at tile − 32 px; on
  narrow tiles the gap collapses before the label would truncate.
- CTAs are buttons (`aria-haspopup="dialog"`, project-specific names) that only emit `openCaseStudy(id, trigger)`
  (`src/lib/case-study-bus.ts`). The modal (Stage 11) is a separate component.
- Media per tile: P1 video (plays **once**, like the reference's `loop=false`; poster = end frame); P2 still; P3
  live canvas animation with its own pause control; P4 still with a dedicated portrait crop for phones and portrait
  tablets.

## Results (`docs/qa/projects/qa.json`)
| Check | Reference | Ours |
|---|---|---|
| Pill pinned position | vt 814 at 1440 (30 px above bottom); vt 758 at 390 | **814 / 758** |
| Pill collapse → expand | 56 → 375 px as the section enters, back to 56 as it leaves | 56 → 271–358 px (label-driven); 56 while the tile is entering |
| Pill height / radius / fill | 56, ≈ 28, `rgba(42,42,45,.72)` blur, 36 px blue ⊕ | 56, 28, same fill (light tiles: `rgba(232,232,237,.72)`), 36 px ⊕ |
| Pinned distance | 1280 px (1440) / 1160 px (390) | 760–800 px (1440) / 360–680 px (390) — shorter because tiles carry no headline/copy (D-026) |
| Tile arrangement | — (user adaptation) | full / half + half / full at 1920–1024 and 768; single column at 390 and 375 |
| CTA → event | — | correct id + trigger for all 4 (mouse); Enter and Space on a focused CTA |
| P1 video | plays once, 5.47 s | plays once on entry (5.0 s), ends paused on the composed end frame; `loop=false` |
| P3 animation | — | plays in view; manual pause persists after leaving and returning; resumes on click; pauses offscreen |
| Reduced motion | — | video not autoplayed (poster); animation static |
| Failed media | — | `data-media-failed`; CTA still works |
| Page horizontal overflow | — | 0 at all 8 viewports (`docs/qa/overflow.json`); media bleed is clipped per tile |

## Fixes made during QA
1. The Halcyon wordmark sat under the CTA → moved to the top of the composition and re-rendered.
2. The Field Notes caption/stamp and the Northline portrait wordmark collided with the pill → raised clear of the
   pill zone (≥ 96 px) and re-rendered.
3. At 768×1024 the half tiles were 378 × 1000 slabs and the Northline sign was cropped away → half tiles take the
   4:5 shape at ≤ 1068 px, and Northline gets a portrait still for portrait tablets.
4. CTA labels truncated on narrow tiles ("…Field Notes Pr…") → padding/cap rebalanced. Then the label-to-⊕ gap was
   added after the close-up comparison with the reference pill.
5. Tidewater read as dim texture → brighter streamlines plus an identity/legend card, consistent with the other
   designed tiles.

## Evidence
- Screenshots: `docs/qa/projects/<vp>-p1…p4.jpg` (1440, 1024, 768, 390), `1440x900-half-row.jpg`,
  `<vp>-p1-entering-collapsed.jpg`, `1440x900-reduced-motion-p1.jpg`, `1440x900-failed-media-p1.jpg`.
- Sticky trace: `qa.json → traces` (40 px steps from one viewport above P1 to 2400 px past it; pill top + visible width).
- Recordings: `docs/qa/recordings/projects-1440-scroll.mp4`, `projects-390-scroll.mp4` (video plays once, pill
  expands/pins/collapses, half row, P4).
- Reference comparison: `docs/qa/_compare/projects-1440-p1.jpg`, `projects-1440-cta.jpg` (gitignored, D-021).

## Discrepancies / open items
1. **D-026 (needs approval):** tiles are visual + CTA only — no headline, lead or stats as in the reference tile, per
   your Stage 10 brief. Consequently, the pill's pinned distance is shorter than the reference's.
2. **Half-width tile design has no reference** (D-011): side-by-side at desktop, 4:5 below 1069 px.
3. All four projects are **fictional temporary demos** (Halcyon, Field Notes Press, Tidewater, Northline). No client,
   result or affiliation is implied; each visual carries "temporary demo project" where it has a caption.
4. The ⊕ icon uses the reference's blue (`#0071e3`), which DESIGN-SYSTEM §4 lists as "not adopted". It is kept
   provisionally so the CTA reads like the reference until you choose the site accent.
