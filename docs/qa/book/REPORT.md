# Stage 13 — My Book · QA evidence

Status: **Interaction QA passed — awaiting user approval.** Reference: the "Versatility" block of iPhone Duo
(`docs/references/book/DOSSIER.md`, `MEASUREMENTS.md`). Decision: D-029.

**No screen recording exists for this section (D-002).** The brief asked to "use the supplied screen recording",
but none has been supplied. Composition comes from the measured reference data and the local captures
(`_captures/book/`). Playback is the user-approved adaptation: page turns tied to scroll, reversible. The reference
itself plays a 3.67 s time-based video once.

## What was built
- **Section** (`src/sections/book/book.{ts,css}`, content in `src/content/site.ts → book`):
  - Centred eyebrow, two-line headline, the media frame, then the narrow paragraph. The paragraph is start-aligned
    on phones, as in the reference.
  - One CTA, **"Request the book proposal"**. Its destination `cta.href` is **pending**: while it is empty, the CTA
    renders as an inactive `<button aria-disabled="true">` with the visible note "Proposal link to come."
  - The section contains no link, email address, agent or publisher, and the QA asserts this.
- **Normalised progress interface** (`src/lib/local-progress.ts`):
  - `bindLocalProgress(target, map, onProgress)` reads the frame's natural travel through the viewport on native
    scroll (rAF-throttled, active only within 1.5 viewports).
  - A `ProgressRenderer` interface (`setProgress(p)`, `activate()`, `destroy()`) separates the scroll mapping from
    the visual, so the frame-sequence renderer can be replaced, for example by real footage or WebGL, without
    touching the section.
  - There is no pin, no sticky element and no added scroll distance.
- **Renderer** (`src/sections/book/frame-sequence.ts`):
  - A `<canvas>` draws frame `round(p · 111)`.
  - Frames load coarse to fine (ends first, then every 16th, 8th … 1st). Until the exact frame has decoded, the
    nearest decoded frame is drawn.
  - Nothing is ever blank:
    - an inline ~300-byte blurred placeholder of frame 0 is the frame's background
    - a lazy poster `<img>` of frame 0 sits behind the canvas
  - It draws only when the frame changes.
  - Cover-fit cropping, with a 2 px bleed against edge seams, serves the 1.60 / 1.45 / 1.36 frame aspects from one
    master.
  - The large or small frame set is chosen by media query.
- **Reduced motion:** the canvas is replaced by a static `<picture>` of the final cover frame. There is no scrubbing.

## Temporary media (BOOK-01, BOOK-ART)
- **A rendered page-turn sequence, not photography and not photoreal.** It is a Blender 5.3 / Cycles CPU render
  (`tools/media/book/scene.py`) of a procedurally built hardback:
  - cloth-textured boards with bevels
  - page blocks with a gutter dip
  - a spine that wraps as the book closes
  - paper with a fibre bump and slight subsurface
  - soft studio light with a shadow catcher on white
- **Page curvature is real geometry:**
  - Each turning leaf is a 64×12 surface whose direction is integrated along its width.
  - It lies on the right block's curved top, lifts with a lagging tip (the near corner leads, giving a diagonal
    curl) and lands on the left block's mirrored profile.
  - The verso shows the correct artwork through back-face selection.
- **Sequence (112 frames):**
  - Frames 0–6: open flat on spread 1.
  - Frames 6–70: four page turns revealing spreads 2–5.
  - Frames 72–96: the gutter flattens and the left half rotates about the hinge, closing the book.
  - Frames 90–111: the camera eases in while the book turns 7°, presenting the front cover.
- **Artwork** (`tools/media/book/art.html`):
  - Front and back cover, spine, and ten interior pages (five spreads).
  - The title is literally **"Working Title"** with the author's name. The back cover reads "Placeholder back-cover
    copy".
  - Pages carry lorem-ipsum text, chapter openers, a pull quote, a placeholder figure ("illustrative only, no data")
    and NASA public-domain photos already used on the site. Nothing claims to be real book content.
- **Encoding** (`tools/media/book/assemble.py`): composited on white, WebP q80.

| Set | Frames | Size | Total | Mean / max per frame |
|---|---|---|---|---|
| large (≥ 735 px) | 112 | 1400×875 | **2.0 MiB** (2032 KiB) | 18 / 29 KiB |
| small (≤ 734 px) | 112 | 682×504 (centre crop) | **0.8 MiB** (837 KiB) | 7 / 12 KiB |

Nothing loads at page load (asserted). Frames load only once the section is within 1.5 viewports.

## Scroll mapping and measured distance
- p = 0 when the frame top reaches **72 %** of the viewport height; p = 1 when the frame centre reaches **40 %**.
- Spec 07 §7 provisionally proposed 85 %. At 85 %, visual verification showed the first turns happening with the
  book half below the fold, so the start was moved later. This also shortens the distance (D-029).
- Measured distance (`qa.json → distance`):

  | Viewport | Distance |
  |---|---|
  | 1440×900 | **615 px** (0.68 viewport heights) |
  | 390×844 | **395 px** (0.47 viewport heights) |

  The earlier 85 % mapping measured 732 / 505 px.
- At p = 1 the cover holds, and the paragraph and CTA follow in normal flow.

## Geometry vs reference (section top at viewport top; `qa.json → geometry`)
| | Eyebrow y | Media x / w / h | Copy x / w | Type (eyebrow / headline / copy) |
|---|---|---|---|---|
| 1920 ref → ours | 128.4 → 127.9 | 435/1050/655 → same | 540/840 → same | 21/80/21 → same |
| 1440 ref → ours | 128.4 → 127.6 | 195/1050/655 → same | 300/840 → same | 21/80/21 |
| 1024 ref → ours | 95.8 → 96.4 | 64/896/617.1 → 64/896/617 | 138.7/746.7 → same | 21/64/21 |
| 768 touch ref → ours | 96 → 96.4 | 48/672/464.6 → 48/672/462.8 | 104/560 → same | 21/64/21 |
| 390 touch ref → ours | 80.4 → 80.3 | 24.4/341.2/251.5 → 24.4/341.3/251.5 | 24.4/341.2 → same, start-aligned | 19/40/19 |
| 375 touch ref → ours | 80 → 80.4 | 23.4/328.1/242.1 → 23.4/328.1/241.9 | 23.4/328.1 → same | 19/40/19 |

- The media frame starts directly under the headline, and the copy directly under the media, as in the reference.
- **The headline is shorter than the reference's.** Ours is two lines at every width; the reference's iOS headline
  wraps to four lines on phones. So on phones the media sits at y201 instead of y289. The relationships are the
  same; only the copy length differs.

## Acceptance tests: 60 / 60 passed (`qa.json → checks`)
- [x] Both frame sets are complete (112 + 112).
- [x] At 6 viewports: eyebrow top, type sizes, media x/w/h (±2 px), media directly under the headline, copy x/w
  directly under the media, and no page overflow.
- [x] At 1440 and 390, all 112 frames load once in reach. Scroll traces at 10 px steps, down then up
  (`qa.json → traces`, scrollY → frame):
  - frames advance monotonically going down and reverse monotonically going up
  - **the same scrollY gives the same frame in both directions**
  - frame 0 before the start, frame 111 after the end
  - the drawn frame is exactly `round(p·111)`
- [x] Fling before anything has loaded (jumps to p ≈ .6 / .1 / .95 / .4 within 16 ms): a frame, the poster or the
  inline placeholder is visible at every jump. It is never blank.
- [x] **No main-thread long tasks** while wheel-scrubbing down and up (none recorded at all).
- [x] Resize 1440 → 1024 → 1280 → 700 → 1440 at p ≈ .5: the canvas re-sizes to its frame each time, and the frame
  follows the mapping (exact at three sizes; one frame behind at one sample).
- [x] Reduced motion at 1440 and 390: static cover still (`f111.webp`) and no canvas.
- [x] The CTA is present with the correct label. Its destination is pending, so it renders as an inactive button
  with a note, has no links and no email address, and activating it does nothing.
- [x] No book frames are requested at page load.

Page overflow (`overflow.json`): re-run, 0 unclipped at all 8 viewports.

## Evidence
- Screenshots (`docs/qa/book/`):
  - `{1440x900,390x844}-p{000,025,050,075,100}.jpg` (viewport at each progress value)
  - `-reduced-motion.jpg` at both sizes
  - `1440x900-copy-cta.jpg`
- Recordings:
  - `docs/qa/recordings/book-1440-scroll.mp4`: wheel down through the whole sequence, then back up (reversal).
  - `book-390-scroll.mp4`: the same on a phone.
- Reference comparisons at section top: `docs/qa/_compare/book-{1440,390}.jpg`. They contain Apple captures, so they
  are gitignored (D-021).

## Performance notes
- Scroll work per frame: one `getBoundingClientRect` plus, at most, one `drawImage` when the frame index changes. No
  layout writes.
- Decoding uses `img.decode()` off the main thread, with up to 6 requests in flight.
- About 2 MiB is fetched on desktop (0.8 MiB on phones), only on approach. The 2-viewport window keeps it off the
  initial load.
- Memory: 112 decoded 1400×875 frames is about 550 MB of bitmap data if the browser keeps all of them decoded
  (estimated: 112 × 1400 × 875 × 4 bytes). Browsers may discard decoded images under memory pressure. If that
  matters on low-end phones, the small set (≈ 150 MB) is what phones load. **Not measured on a device.**

## Deviations / open items
1. **No supplied recording** (D-002). The section's playback is the user's adaptation; composition follows the
   measured reference.
2. **The book is temporary and not photoreal.** It is a clean rendered mock-up: simplified page blocks (no individual
   page edges), one board material, and studio lighting. The title "Working Title", the artwork and all page content
   are placeholders.
3. **The mapping start was changed** from the spec's provisional 85 % to 72 % after visual verification (D-029). It
   remains provisional until the user reviews it.
4. **The CTA and the bottom padding are designed.** The reference has no CTA, and its block continues straight into
   the next one. The pill button and 36 px gap are provisional. The bottom padding is now 0: the measured 144 / 120 / 112 px gap
   between the blocks belongs to Leadership (D-030). Book QA was re-run after this change: 60 / 60.
5. **The CTA destination is pending:** `book.cta.href` in `src/content/site.ts`. Setting it to a URL or a `mailto:`
   turns the button into a link; nothing else changes.
6. **Replacement requirements:**
   - the real title and cover art (front, back, spine)
   - the real description paragraph
   - optionally real interior spreads
   - a CTA destination
   - optionally a higher-fidelity render or filmed footage, which plugs in behind the same `ProgressRenderer`
     interface
