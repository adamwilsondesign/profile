# 07 — My Book · canonical specification

Status: **Interaction QA passed — awaiting approval** (`docs/qa/book/REPORT.md`, D-029; mapping verified visually and adjusted to 72 % / 40 %) · Reference: iPhone Duo "Versatility —
Reimagined iOS. Anything's posable." (`references/book/DOSSIER.md`)

## 1. Objective
Introduce Adam's book as a beautiful physical object: a photoreal book whose pages turn as the reader scrolls —
forward and backward — ending on the cover, followed by a short paragraph and a publisher-facing call to action.

## 2. User-approved adaptations (authority 1 — override reference playback)
Photorealistic book showcase · **reversible scroll-controlled page turns** · **final cover reveal** · supporting
paragraph · **publisher-facing CTA**.

## 3. Verified reference composition (authority 3 — composition only)
White surface; centred eyebrow (21/21 w600) → two-line 80 px headline → centred media frame 1050×655 at 1440
(≈ 10/12 columns) → 840 px centred paragraph 21/29 **w400** grey with one dark emphasis run. **No pin, no extended
scroll distance**; the reference media is a 3.67 s **time-based, play-once** video (not scroll-controlled).

## 4. Measured responsive geometry
| | 1440 | 1024 | 768 | 390 |
|---|---|---|---|---|
| Eyebrow | 21/21 | 21/21 | 21/21 | 19/23 |
| Headline | 80/84 | 64/68 | 64/68 | 40/44 |
| Media frame | 1050×655 | 896×617 | 672×465 | 341×252 |
| Paragraph | 840 px, 21/29 w400 | 747 | 560 | 341, 19/27 |
| CTA | none in reference — designed: centred below paragraph, design-system button (provisional) |

## 5. Content architecture
`book: { eyebrow, headline, paragraph (rich), cta: { label, href | mailto }, sequence: { frames by breakpoint
(large/medium/small), frameCount, poster (first frame), cover (last frame) }, alt }`.

## 6. Media requirements — working temporary physical page-turn
- **A real rendered page-turn sequence is mandatory for v1** — not an empty renderer, not a CSS flip of flat cards.
- Produce in Blender 5.3 / Cycles CPU (verified available): an open hardback on a seamless white sweep, soft studio
  light, paper with subtle fibre texture and spine curvature; pages turn one by one (page-curl deformation), the book
  closes and rotates to present the front cover (cover reveal = final frame).
- Output: image sequence, ≈ 90–120 frames, per breakpoint sizes (1050×655 / 896×617 / 672×465 / 682×504 @2× small),
  encoded as AVIF/WebP frames (or a single all-intra video if frames prove too heavy — decide by measured payload).
  Temporary cover art: typographic cover with a working title, clearly marked temporary in the manifest.
- First frame = poster (no blank frame ever).

## 7. Observable interaction behaviour
- Progress p ∈ [0, 1] is derived from the media frame's **natural travel through the viewport** — no added pinned
  distance (reference has none; master-spec requirement not to impose extended scroll distance without verification).
  Provisional mapping: p = 0 when the frame top reaches 85 % of viewport height, p = 1 when the frame centre reaches
  40 % of viewport height (≈ 0.75–0.9 vh of travel at 1440×900).
- Scrolling down turns pages forward; scrolling up turns them back, frame-exact (reversible, no momentum drift).
- At p = 1 the cover is shown and holds; paragraph and CTA follow in normal flow.
- p → frame is a monotonic piecewise-linear pacing map with a resting hold on every open spread (D-033), so each
  spread stays fully open for a short stretch of scroll; total distance unchanged (D-029).
- If, during visual verification, the natural travel proves too short for legible page turns, the fallback is a
  **short** sticky hold (≤ 0.5 vh) — this requires a logged decision with side-by-side evidence (see §12).

## 8. Technical implementation approach
`<canvas>` (or a single `<img>` whose `src` swaps between decoded frames) driven by one rAF-throttled scroll reader;
frames preloaded progressively when the section is within ~1.5 viewports (MASTER-SPEC §11), lowest-res first; draws
only when the frame index changes. No WebGL needed (pre-rendered photorealism; real-time WebGL photorealism cannot be
performance-verified without a GPU here). Scroll engine: native scrolling only.

## 9. Section-specific accessibility
The sequence is decorative motion with a text alternative ("The book … pages turning to reveal the cover"); reduced
motion: show the cover frame statically (no scrubbing); CTA is a real link/button with a descriptive label.

## 10. Acceptance criteria
- Frames advance monotonically with scroll down and reverse exactly with scroll up (same scrollY → same frame).
- No blank or missing frame at any p, including fast flings and resize.
- Composition geometry per §4 (±2 px) at 1440/1024/768/390.
- No added scroll distance unless the §7 fallback is approved and logged.
- Sequence payload measured and recorded; no main-thread long tasks > 50 ms during scrub.

## 11. Required QA evidence
Scroll-trace JSON (scrollY → frame index) both directions; screenshots at p = 0, 0.25, 0.5, 0.75, 1 at 1440 and 390;
side-by-side composition vs `_captures/book/*-01-top.jpg`; payload report; reduced-motion screenshot.

## 12. Unresolved assumptions
- Exact p-mapping thresholds (provisional) and whether natural travel is long enough — **to verify visually**.
- Book title, cover art, page imagery, publisher CTA target (user).
- Frames vs video encoding choice (decide by measured weight/quality).

**Motion (D-034):** the eyebrow and headline use the shared header entrance (`reveal()`). The book's scroll-driven sequence is unchanged.


## Stage 19 amendment (D-035, user-directed)
The "proposal link to come" note is removed. Without a proposal URL, the CTA renders as a disabled button
(`aria-disabled`).


## Stage 21 amendment (D-037, user-directed)
Phones: the render bleeds to `min(118vw, 520px)`, centred, with `overflow-x: clip` on the section, so the cover and spread read at about 1.4× their previous size.
