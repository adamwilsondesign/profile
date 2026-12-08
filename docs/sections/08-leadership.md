# 08 — Leadership · canonical specification

Status: **Interaction QA passed — awaiting approval** (`docs/qa/leadership/REPORT.md`, D-030) · Reference: iPhone Duo "Whatever shape your day takes." (`references/leadership/DOSSIER.md`)

## 1. Objective
An editorial photography row celebrating partner organisations — large, rhythmically varied images with short inline
captions, navigated by hand.

## 2. User-approved adaptations
Horizontally scrolling **editorial photography** gallery · **individual partner organisations** · **inline
captions** · **finite directional navigation**. Preserved as a finite, manually navigable gallery: **no autoplay, no
infinite loop**.

## 3. Verified reference composition
White surface; left-aligned header; row of photographs with 28 px radius and mixed widths (66 % / 50 % of the content
column) at 612 px tall (1440); first card aligned to the content column, following cards run off the right edge;
captions 32 px under each image, inset 16 px, max 620 px: dark lead-in + grey body (17/21); two 36 px circular paddles
(`rgba(210,210,215,.64)`), right-aligned to the content column under the row.

## 4. Measured responsive geometry
| | 1440 | 1024 | 390 |
|---|---|---|---|
| Header | 48/52 | 40/44 | 32/36 |
| Card widths | 833 (66 %) / 620 (50 %) | 591 / 438 | 311 (uniform) |
| Image height | 612 | 485 | 390 |
| Gap / radius | 20 / 28 | 20 / 28 | 20 / 28 |
| Caption | 17/21 | 17/21 | 14/18 |
| Paddles | 36 px, x1260/1314 | x870 | x276 |
| Snap stops | each card's left edge to content column; last stop = max scroll | same | same |

## 5. Content architecture
`leadership: { header, partners[]: { name, image: { sources by breakpoint, alt, focal point }, width: 'wide'|'narrow',
caption: { leadIn, body }, legal? } }`. Count content-driven (reference 4; recommend 4–8).

## 6. Media requirements
Editorial photographs, one per partner, wide (≈ 1.36:1) and narrow (≈ 1:1) crops for desktop plus a 0.8:1 crop for
small. Temporary: licensed editorial-style photography (Adobe Stock, with approval) or user-supplied, each distinct.
Lazy-load images beyond the first two cards.

## 7. Observable interaction behaviour
Next/Prev scroll exactly one snap stop (≈ 600–900 ms eased); Prev disabled at start, Next disabled at end; native
swipe/trackpad scroll snaps to the nearest stop and updates the disabled states; rapid clicks never overshoot (clamp to
the next stop from the current target); keyboard Enter/Space on paddles; no autoplay.

## 8. Technical implementation approach
Native scroller (`overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline` = content inset), cards with
`scroll-snap-align: start`; paddles compute the next stop from card offsets and call `scrollTo({behavior:'smooth'})`;
disabled state from `scrollLeft` vs stops (scroll + `scrollend` events). No library.

## 9. Section-specific accessibility
Gallery is a labelled `region` with a list of figures (`<figure>`/`<figcaption>`); paddles named "Previous/Next
partner"; disabled paddles use `disabled`; images have descriptive alt; content reachable without swiping.

## 10. Acceptance criteria
Stops match the reference rule at 1440/1024/390; finite with correct disabled states at both ends (including after a
native swipe); no overshoot under rapid input; captions per §4; reduced motion → instant scroll.

## 11. Required QA evidence
Stop sequence JSON (same sampler as reference; with the reference widths 833/620/833/833 at 1440 the stops must be 0 → 853 → 1493 → 1920);
screenshots at each stop at 1440/390; rapid-input and keyboard traces.

## 12. Unresolved assumptions
Partner list, photography and captions (user); caption lead-in emphasis mechanism (reference computed weight 400 yet
renders darker); real-device swipe/momentum.

**Motion (D-034):** the header uses the shared entrance. Cards reveal on first view with the same entrance (25 px, 0.5 s), staggered 80 ms (*stagger provisional*; the dossier records the reveal). Paddles transition `background, color, opacity .1s linear`.


## Stage 19 amendment (D-035, user-directed)
The visible "temporary photograph" legal lines are removed; the credits are in ASSET-MANIFEST LEAD-01…04.


## Stage 21 amendment (D-037, user-directed)
Paddles keep their 36 px visual size with a 44 px hit area (`::before`).
