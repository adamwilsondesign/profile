# Stage 16 — Full-page executive creative-direction pass · evidence

Status: **Refinements implemented — awaiting the full-page creative-direction approval gate.**
Decision: D-032. Nothing here claims Apple-level quality: the evidence below is what was compared, in a real browser
(Playwright Chromium, emulated 1440×900 desktop and 390×844 iPhone; 1920×1080 and 768×1024 spot checks). Real-device
Safari was not available (CAPABILITIES.md).

## Method
1. `tools/qa/creative.js <label>` scrolls the live page **one viewport at a time** (progressive scroll, so pinned
   and scroll-linked sections — hero scrim, book frames, sticky pills — are captured in their real state), saves every
   frame, stitches a scroll strip and records each section's box, surface, padding and headline metrics
   (`<label>/<vp>/sections.json`). A full-page screenshot was not used because it renders sticky elements wrongly.
2. Every frame was reviewed for the 15 criteria in the brief, then every temporary asset was inspected at native
   resolution and edge pixels were sampled (ImageMagick) where a box edge was suspected.
3. Visible gap (padding sum where a section's first element is still in its pre-reveal state) between the last content of one section and the first content of the next was measured at every
   transition (script in the scratchpad; numbers below).

## Evidence files
| | Before | After |
|---|---|---|
| Desktop homepage (scroll strip, 1440×900) | `before/1440x900/strip.jpg` + `f00–f12.jpg` | `after/1440x900/strip.jpg` + `f00–f12.jpg` |
| Mobile homepage (scroll strip, 390×844) | `before/390x844/strip.jpg` + `f00–f09.jpg` | `after/390x844/strip.jpg` + `f00–f09.jpg` |
| Side by side | `compare/desktop-homepage-before-after.jpg`, `compare/mobile-homepage-before-after.jpg` | |
| Detail: hero → logos → Information | `compare/desktop-hero-logos-information.jpg` | |
| Detail: Projects / Northline | `compare/desktop-projects-northline.jpg` | |
| Detail: My Book → Leadership | `compare/desktop-book-leadership.jpg` | |
| Detail: mobile Information / Side Quests / Book / Leadership | `compare/mobile-information-sidequests-book.jpg` | |
| Detail: replaced assets (SQ-02, SQ-01 small, LEAD-02) | `compare/assets-sidequests-leadership.jpg` | |

The after frames sit 32 px (desktop) / 20 px (mobile) lower than the before frames at the same index because the logo
strip grew; compare content, not frame offsets.

## Overall assessment (before)
The page **does read as one direction**: one typeface and type scale, one text/surface palette, a consistent
28 px radius and pill vocabulary, restrained controls, and a deliberate light → dark → black → light pacing
(Hero film · white · History dark band · Projects black · four white sections). Section geometry is visibly
reference-derived rather than templated, and nothing is a bento grid or card soup.

Where it fell short was **execution of the temporary material**, not structure: one asset copied the look of a
commercial product, one "wayfinding" demo had labels running through its own lines, several rendered media boxes
ended in visible hard edges on white, and a few headline rags broke badly. These are the things a reviewer notices
first and they undermine the demonstration, so they were the priority.

## Prioritised creative issue register
Severity: **P1** undermines the demonstration · **P2** visible craft defect · **P3** refinement · **—** reviewed, kept.

| # | Sev | Section | Issue (evidence) | Action | Status |
|---|---|---|---|---|---|
| 1 | P1 | Information | The centre subject was a blue knit cylinder with a glowing top — reads as a copy of a commercial smart speaker, on a site benchmarked against Apple (before `f02`). Generic and derivative. | INFO-VID-01 v2: new Blender/Cycles render with a **green linen table lamp** (stoneware base, brass stem, translucent shade, warm bulb). Three distinct materials/hues now: walnut, linen, terracotta. 93 frames re-rendered, same 8 s seamless loop, same encodes. | **Fixed** |
| 2 | P1 | Information | Walnut mill showed concentric "target" rings — a procedural-texture tell; vase glaze rendered pale salmon/plastic. | Straight distorted grain + pore noise; glaze ramp deepened to terracotta, drip limited to the lip. | **Fixed** |
| 3 | P2 | Projects (Northline) | Station labels sat on top of route lines ("Harbour", "Old Quay", "Fairfield", the wordmark crossed by the red line) — poor craft for a wayfinding showcase (before `f06–f07`). Portrait crops showed half-hidden labels peeking around the sign. | PROJ-04 + CASE-04 hero/showcase v2: labels re-placed in clear space with paper halos; wordmark moved to clear ground; portrait hides labels behind the sign; sign subline balanced. | **Fixed** |
| 4 | P2 | Information | Hard bottom edge where the render's floor/shadows end (bottom row mean 231/255 vs page 255); at ≥ 1441 px the 1440 px film also showed vertical box edges. | CSS mask feathers 4 % sides / 8 % bottom of the film. No geometry change. | **Fixed** (`info-1920` check; after `f02`) |
| 5 | P2 | My Book | Faint rectangle around the frame sequence (render edges ≈ #f1–#fd; visible left edge in before `f09`). | CSS mask feathers the outer 4–5 %. | **Fixed** (`compare/desktop-book-leadership.jpg`) |
| 6 | P2 | Side Quests (Variable, phone) | The kinetic word broke "Var / iab / le". | "Vari / able" (break after the orange i). Small video + poster re-rendered. | **Fixed** |
| 7 | P2 | Side Quests (Weatherbox) | A blurred green blob floated beside a small device — read as a smudge; device under-scaled in a large empty field. | Device +10 % (still clear of the caption zone); window light falling across the wall replaces the blob; wall/floor tones deepened slightly so the light reads. | **Fixed** |
| 8 | P2 | Leadership | Partner 2 photograph was a flat, dated, empty control room — the weakest image on the page. | Replaced with NASA/Chris Gunn "Engineers Clean Mirror with Carbon Dioxide Snow" (public domain; masked faces; no insignia). Caption credit + alt updated. | **Fixed** (see limitation L5) |
| 9 | P3 | Hero → Logo strip → Information | Logos sat 64 px under the hero paragraph but 160 px above the next headline, so they read as part of the paragraph (hero copy → logos 64 px, logos → Information headline 160 px desktop; 44 / 116 phone). | Logo strip top padding 64 → 96 (≥ 735) and 44 → 64 (phone). Now 96 / 160 desktop and 64 / 116 phone. | **Fixed** |
| 10 | P3 | Typography (global) | Orphaned last words: Information phone headline "Made with / care. Built to / last.", hero body "…is / written.", Leadership caption "…this / text.". | `text-wrap: balance` on h1–h3, `text-wrap: pretty` on p/li/figcaption. No size/measure change. | **Fixed** |
| 11 | — | History → Projects | 144 px dark-grey (#161617) band below the stage, then black. Looks like dead space at first glance. | Measured reference geometry (section height 1148 = 244 + 760 + 144). Kept; the grey → black step is the reference's own surface change. | Kept |
| 12 | — | Projects | No visible section title; project names live inside each visual. | User-directed (Stage 10 brief, D-026). Kept. | Kept |
| 13 | — | Side Quests | Floating pill passes over the first caption as the gallery enters (before `f07`). | Reference mechanics (sticky floating control). Kept. | Kept |
| 14 | — | Side Quests → Footer | Four consecutive white sections. | The references are white; a contrasting band would be invented direction. Rhythm comes from scale changes (card gallery → centred book → horizontal gallery → statement). Kept. | Kept |
| 15 | — | Accent | `#0071e3` is used for every action (Projects ⊕, Book CTA, focus ring) although DESIGN-SYSTEM §4 says Apple's blue is "not adopted". Consistent, so not changed. | **Needs the user:** a site accent is a brand decision. | Open |
| 16 | — | Final CTA / Footer | Typography-only close; quiet. | Provisional by mandate; no new direction invented. | Kept |

## Transition review (desktop 1440 / phone 390; visible content-to-content gaps, after)
| Transition | Gap | Surface | Verdict |
|---|---|---|---|
| Hero → Logo strip | 96 / 64 | film → white | fixed (#9) |
| Logo strip → Information | 160 / 116 (to the headline) | white | the strip now sits as its own band between hero copy and the first statement |
| Information → History | 288 / 208 (copy → History title) | white → #161617 band | surface change carries it; measured paddings |
| History → Projects | 156 / 104 | band → black | reference geometry (#11) |
| Projects → Side Quests | 156 / 120 | black → white | strong, intentional reset |
| Side Quests → My Book | 248 / 120 | white | eyebrow + 80 px statement re-centres the page |
| My Book → Leadership | 144 / 112 | white | measured reference gap |
| Leadership → Final CTA | 172 / 156 | white | unchanged (Stage 15) |
| Final CTA → Footer | 222 / 138 | white → band | unchanged |

## Regression evidence (re-run after the changes)
- `tools/qa/homepage.js` **90 / 90**; `tools/qa/leadership.js` **75 / 75**; `tools/qa/sidequests.js` **71 / 71**.
- `tools/qa/overflow.js`: 0 unclipped elements at all 8 viewports.
- `tools/qa/information.js`, `projects.js`, `logo-strip.js`: observation logs re-recorded; behaviour unchanged
  (Information plays at the same in-view threshold, manual pause survives leave/return; Projects pills collapse
  and open the modal for all four; logo strip loops at ≈ 34 px/s, section height 176 → 208 px as intended).
- No approved interaction model, section order or reference-measured dimension was changed.

## Remaining temporary-artwork limitations
| # | Asset | Limitation |
|---|---|---|
| L1 | Hero film (HERO-VID-01) | NASA ISS footage: cinematic but soft and noisy at 1440+ (source compression); generic "space" subject unrelated to the person. Needs the final film. |
| L2 | History (HIST-MEDIA-01) | Seven chapters share one NASA ISS look; placeholder copy. Coherent, but not career imagery. |
| L3 | Information (INFO-VID-01 v2) | CPU render at 10 spp with denoising: materials are credible at display size, not at macro scale. Lamp glow is subtle (no GPU for higher sample counts). Subject matter still to be decided. |
| L4 | Projects / case studies, Side Quests | All fictional, rendered with HTML/CSS compositions: crisp and art-directed, but graphic rather than photographic. Real work will change the page's tone. |
| L5 | Leadership | Three of four stand-in photographs are now clean-room scenes (genre repetition); all are NASA documentary images with visible "temporary photograph" lines. Needs partner photography. |
| L6 | My Book | Cover reads "Working Title" with lorem-ipsum interiors; re-rendering 112 frames is required when the real cover arrives. |
| L7 | Logo strip | Fictional wordmarks; real marks will alter optical weight and spacing. |
| L8 | Final CTA / Footer / Menu | Provisional / deferred by mandate. |
| L9 | Testing | Chromium emulation only; real iPhone/iPad Safari pass still required from the user. |
