# Design system

Status: **Foundation inputs recorded — full system is the next stage.** Authority 5 (MASTER-SPEC §4): it may not
override verified reference characteristics or user adaptations. Section-specific overrides are allowed and must be
listed in §9.

Every value below marked **(measured)** traces to `docs/REFERENCE-REGISTRY.md` / section `MEASUREMENTS.md`.
Values marked **(provisional)** are engineering defaults awaiting visual validation.

## 1. Breakpoints (measured)
| Name | Range | Notes |
|---|---|---|
| small | ≤ 734 px | phone layouts, dedicated portrait media |
| medium | 735–1068 px | |
| large | ≥ 1069 px | xlarge (≥ 1441) keeps large values with centred 1260 px content |
Touch tablets may take small-style layouts in specific sections (Hero, measured at 768×1024) — per-section decision.

## 2. Layout (measured)
- Content column: `width: min(87.5vw, 1260px)`, centred. Insets: 330 @1920, 90 @1440, 80 @1280, 64 @1024, 48 @768,
  26.9 @430, 24.4 @390, 23.4 @375.
- Reading widths: 840 px (8 of 12 columns at 1260) for centred lead paragraphs; 735 px (9 cols) Projects lead; 820 px
  Hero body; 653 px modal lead.
- Gallery gap: 20 px (Side Quests, Leadership).
- Full-bleed media allowed to exceed the content column; oversized bleed (Projects) clipped by the viewport.

## 3. Typography (metrics measured; face to be substituted — D-004)
**D-042 (user, 2026-12-09) re-voices the type editorially; sizes and line boxes below still set the geometry.**
| Voice | Face | Use | Setting |
|---|---|---|---|
| Display | Inter Tight Variable | Section and tile headlines, hero headline, case-study titles | 700, −0.05em (D-045 taste; was 800 in D-044). Two-line statements set solid: hero 120/108 (84/76 tablet, 40/37 phone). Every section header (Information, History, Projects, Side Quests, Book, Leadership, Contact) is one statement size, 88/80 (64/58, 44/40); there are no sizes between statement and metadata, and no one-off header sizes (D-046 removed the Projects masthead). No filters or effects on type, ever. |
| Reading | Newsreader Variable (opsz) | Hero + Information paragraphs (24/32; 21/28 phones), tile leads, captions, history cards, case-study body | 400, emphasis 500 |
| Labels (D-045) | Martian Mono Variable, wdth 75 | Nav, menu panel, buttons and pills (13, 500), form labels, notes, footer, running line | 400, caps, +0.06em, 12 px in the nav |
| Metadata | Courier Prime 700 | Folios and the Book eyebrow (the typewriter voice) | caps, +0.06em |
Brand colours: orange `#df5e27` (accent only, never small text on paper), charcoal `#1d1d1e`, white `#f7f5f0`.
Folio line: 1 px rule in `currentColor`, 10 px, then "No. 0n · Section · Note" at 12/16 (11 phones), typewriter caps,
no ornament. Display full stops render in orange (`.ed-stop`). Award labels: Newsreader, name 600 at 17 / category italic
10.5 (SVG units, viewBox 160), #3f3a34, inside the wreath; no caption below.
Surfaces: SVG film grain (overlay, .4) and a print grade on photography and films; controls are flat (no backdrop
blur; solid charcoal or stock with a 1 px hairline); the nav has a printed 1 px rule. Bleed-through at 75% opacity.
Reading leading (D-045): hero and Information paragraphs 24/30 (phones 26). Source of these rules: the taste canvas
`taste/akw-2027-moodboard/index.html` (its `:root` values and header rules).
**Rule (user, D-044): never apply filters, distortion, scribbles, hand-drawn marks or other surface ornament to type
or layout. Character comes from the composition: rules first, then one deliberate break made at full scale.**

*Pre-D-042 metrics:*
| Role | large | medium | small | Weight / tracking (large) |
|---|---|---|---|---|
| Display headline | 80/84 | 64/68 | 40/44 or 48/52 (per section) | 600 (Hero eyebrow-lockup 700) / −1.2 px |
| Section header | 48/52 | 40/44 | 32/36 | 600 / −0.144 px |
| Modal title | 56/60 | 48/52 | 32/36 | 600 / −0.28 px |
| Sub-head | 28/32 | 28/32 | 28/32 | 600 |
| Card caption (Side Quests) | 28/32 | 24/28 | 17/21 | 600 |
| Lead paragraph | 21/29 | 21/29 | 19/27 | 600 (Book: 400) / +0.231 px |
| Eyebrow | 21/21 (Book), 24/28 (Hero) | 19–21 | 19/23 | 600–700 |
| Body | 17/25 | 17/25 | 17/25 | 400 / −0.374 px |
| Gallery caption | 17/21 | 17/21 | 14/18 | lead-in emphasis + secondary body |
| Control label | 17/21 | 17/21 | 14/18 | 600 |
Line breaking (Stage 16, D-032): headings `text-wrap: balance`; paragraphs, list items and captions
`text-wrap: pretty` (base.css). Progressive enhancement; no metric changes.
Typeface: **open decision** — SF Pro cannot be used. Candidates to evaluate by metric overlay at the sizes above
(provisional shortlist: Inter Display/Inter variable as a free baseline; licensed grotesques if the user prefers).

## 4. Colour (measured)
| Token | Light surface | Dark surface |
|---|---|---|
| text-primary | `#1d1d1f` | `#f5f5f7` |
| text-secondary | `#6e6e73` | `#86868b` |
| caption-on-light-media | `rgba(0,0,0,.88)` | — |
| surface | **Paper** (D-039/D-040): `--paper` `#f0efec` + `paper-light.webp` tile, edge to edge on the page; sections are transparent | **Charcoal paper** (D-039/D-040): `--paper-charcoal` `#1d1d1e` + `paper-charcoal.webp` (History + Projects); stages and media stay `#000` |
| control-fill-light | `rgba(210,210,215,.64)` | — |
| control-fill-dark | — | `rgba(42,42,45,.72)`; touch close `rgba(73,73,76,.725)` |
| accent | Apple uses blue (`#0071e3`-like) on the Projects ⊕ icon — **not adopted** as a decision; site accent is a design decision. **In use (provisional):** `#0071e3` for every action (Projects ⊕, Book CTA, focus ring) — open question for the user (D-032) |

### Paper and bleed-through (D-039, user direction)
- The page is pulp paper; the dark band is charcoal construction paper. Both are seamless 1024 px tiles shown at
  512 CSS px, with no creases, stains, staples or gradients.
- Behind the light sections runs a ghost of the reverse page (`src/lib/paper.ts`): two mirrored, justified serif
  columns on `--tile-width` with a `3 × --tile-gap` gutter and 72 px (small: 44 px, one column) page margins. Ghost
  photographs sit in the columns at 4:3. Strength matches the user's reference: darkest ghost pixels ≈ 214 on a
  232 paper (reference 206 on 228). Two sheets: hero copy → Information, Side Quests → closing. Never on charcoal.
- White-backed renders (Information film, My Book) use `mix-blend-mode: multiply` so they print onto the sheet; the
  ghost is masked out across their band (D-040).
- Pinned layers carry their own paper (`.hero__sticky`), so the paper never slides past still content (D-040).

### Nav bar (D-040)
Fixed, 52 px (48 phones), on the content column: links 14/20 (13 at medium) at 72 % opacity, current 100 % w600;
32 px gaps (22 medium); centre logo 17/21 w600 with a 24×20 mark, docks from the hero. Paper, or charcoal over the dark
band, with a 1 px hairline. Phones: centre logo + Menu (panel links 21/25 w600).
- Text greys were darkened for the paper: `--text-secondary` `#5e5e63` (5.2:1), `--text-secondary-dark` `#a1a1a6`
  (5.3:1 on charcoal).

## 5. Shape (measured)
**D-041 (user, 2026-12-09) overrides everything below: no rounded corners anywhere.** Media, tiles, buttons, pills,
floating control groups, paddles, the media toggle and its progress ring, the case-study panel, its images and its
close button are all square (`--radius-tile: 0` and a global `border-radius: 0` rule in `base.css`). Brand glyphs in
the logo grid are SVG geometry and keep their shapes. Control colours under D-041:
- Primary buttons (book proposal, contact submit): charcoal `--paper-charcoal` rectangles, `#f5f5f7` text, hover `#343436`.
- Project "+" and the case-study close morph: a light square in `--paper` with a black (`#1d1d1f`) plus.
- Side Quests progress pill + play/pause: inverted, charcoal `rgba(29,29,30,.92)` with light dots, progress and icon.
- Focus rings stay `#0071e3` (accessibility, not decoration).

*Historical (pre-D-041):* Radius 28 px for media tiles, pills and floating control groups; circular controls at 36 (paddles, media buttons),
38 (Hero media button), 44 (tablet chevrons/close), 56 px (floating play, modal close). Panel radius (modal):
unmeasured.

**Tile rule (D-036, user direction + style references in `docs/references/style-references/`).** Every framed
surface is a 28 px rounded tile on the content column (`--tile-width` = `--content-width`, 1260 @1440, 87.5vw small),
with no shadow: the hero film (inset `--tile-gap` 20 px top and bottom), the History stage, Projects media (20 px
column gap), Side Quests cards and Leadership showcases. Inside the case-study panel, images are inset 20 px with 18 px
corners (14 px small). No media bleeds edge to edge any more. **Exception:** product renders on the white canvas
(Information, My Book) stay edge-free and feathered, with no tile: the light reference places renders "directly
beneath the text without a containing card".

## 6. Spacing (partly measured)
Headline → media 50 px (large) / 40 (small) (Information); media → copy 30 / 50; header → gallery ≈ 48 (unverified);
section top padding and inter-section rhythm: **to define** in the foundation stage from full-page captures.

## 7. Motion (measured where noted)
- Gallery advance ≈ 1.0 s ease-out (Side Quests); paddle step ≈ 0.6–0.9 s (Leadership); modal open ≈ 1 s, close
  ≈ 0.8 s; History expansion ≤ 1.65 s (sampled). Easing curves: unmeasured → provisional `cubic-bezier(.25,.1,.25,1)`.
- **Apple iPad Pro motion language (D-034, measured; `references/ipad-pro/MOTION.md`):**
  - Header entrance: `.reveal-up` / `reveal()` — 25 px rise + fade, `.5s cubic-bezier(0,0,.5,1)`, trigger at 0.85 vh,
    re-arms when fully below the viewport. Headers and Leadership cards only; body copy is never animated.
  - Floating pass: rise 86 px → 0 and circle 0.01 → 1 on `--ease-pass-rise` (0.8 s); icon pop on `--ease-pass-pop`
    (0.29 s, delay 0.66 s); circle → pill on `--ease-pass-width` (0.58 s, delay 0.87 s); label 0.3 s linear (delay
    1.17 s). Exit: label 0.1 s, width 0.15 s `--ease-pass-collapse`, then scale to 0.01 over 0.45 s `--ease-pass-out`.
  - Controls: `--dur-control` (0.1 s linear) for paddle/close/play backgrounds; `--dur-pass-bg` (0.25 s linear) for
    the pass and dots; dot width 0.4 s `--ease-dotnav`. Blue CTAs and text links change instantly.
  - Hero intro: headline `opacity 1.8s ease-in .25s` on first load at the top of the page.
- Scroll-linked effects: transform/opacity only; no scroll hijacking.
- Reduced motion: no parallax, no autoplay, instant scroll, posters/end frames.

## 8. Layering (provisional)
Page content < sticky section elements (pinned media, floating controls) < modal (top layer via `<dialog>`).
Future menu sits above sticky elements, below the modal.

## 9. Section-specific overrides (allowed, documented)
| Section | Override |
|---|---|
| Hero | Display headline weight 700, white on media (large/medium); media height = viewport − nav |
| Projects | Media bleeds ≈ 1.2× viewport width; dark surface |
| History | Dark surface; 423 px open-card width; pill 56 px |
| Side Quests | Card 1260×680 / 321×480; caption 28/32 |
| Leadership | Mixed 66 % / 50 % card widths; 612 px image height |
| Logo strip | Padding 96/64 px (≥ 735), 64/44 px (small) — provisional, changed in Stage 16 (D-032) |
| Information, My Book | Rendered media feathered at its outer 4–8 % by CSS mask so near-white render grounds never show a box edge (D-032) |
| Case-study modal | Panel max 1400 px, 20/10/8 px gutters, top 62/58 px |
