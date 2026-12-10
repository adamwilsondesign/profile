# Decision log

Newest last. Each entry: context → decision → evidence → consequences. "Proposed" entries need user confirmation.

## D-001 · Repository is public → reference media never committed (2026-12-08, decided)
Context: `gh api repos/adamwilsondesign/profile` → `private: false`. MASTER-SPEC §9 forbids publishing proprietary
reference assets. Decision: Apple screenshots/media stay in gitignored `docs/references/_captures/`; only our own
measurements are committed. No public deployment of any kind. Recommendation to user: make the repository private.

## D-002 · No recordings supplied → live pages are the behavioural evidence (decided)
Context: no recordings in uploads/attachments/repo. Decision: dossiers use live-page evidence (authority 3) and flag
it. If recordings arrive and differ, the recording wins and the dossier is amended (MASTER-SPEC §4).

## D-003 · No earlier section briefs available (decided, needs user input)
Context: the consolidation task refers to "previously supplied section briefs"; none exist in this session or the
repository. Decision: canonical specs are built from the master spec, the user's correction list (2026-12-08) and the
dossiers. `docs/sections/archive/` records this. **Action for user:** supply the earlier briefs so any unique
requirement not visible in the correction list can be merged.

## D-004 · Typeface: SF Pro may not be used (decided); substitute (open → design-system stage)
SF Pro Display/Text are measured on every reference but are licensed for Apple platforms only. Metrics (sizes, line
heights, tracking) are kept; the face is substituted. Choice deferred to the design-system task with side-by-side
metric comparison.

## D-005 · Breakpoints and content column adopted from measurements (decided)
≤ 734 / 735–1068 / ≥ 1069 px; content width 87.5 vw max 1260 px. Evidence: REFERENCE-REGISTRY cross-reference table.

## D-006 · Pin offset uses a variable, not Apple's 52 px (decided)
Apple pins under its 52 px local nav. Menu is deferred → `top: var(--nav-height, 0px)`.

## D-007 · No animation framework by default (decided)
Every measured behaviour is achievable with CSS sticky, transforms/opacity, native scroll-snap, `<video>`,
IntersectionObserver, rAF and `<dialog>`. Adding a library requires a new entry with the behaviour that needs it
(MASTER-SPEC §6, §10).

## D-008 · My Book: scroll-controlled page turns override the reference's time-based video (decided by authority)
Reference media is time-based and play-once (dossier §3); the user's adaptation (authority 1) requires reversible
scroll control. Reference remains authoritative for composition and for having **no extended pinned distance**.
Mapping: progress from the frame's natural travel through the viewport; a short sticky hold (≤ 0.5 vh) only after
visual verification and a new log entry.

## D-009 · My Book renderer: pre-rendered Blender/Cycles frame sequence (decided for v1)
Alternatives: real-time three.js page-curl (photorealism hard; cannot be performance-verified without a GPU here),
CSS 3D flip (not photoreal). Pre-rendered frames give photorealism, exact reversibility and zero GPU dependency.
Replaces any "empty production renderer" approach: the v1 must ship a working rendered sequence.

## D-010 · Projects: gallery and case-study modal are separate components (decided)
Gallery emits `openCaseStudy(id, trigger)`; modal (`05b`) owns dialog behaviour. Modal implemented with native
`<dialog>`.

## D-011 · Projects half-width tile has no reference (proposed design, needs approval)
Two 620 px tiles at 1440 (20 px gutter), contained media, 48/52 headline, in-tile CTA (not viewport-sticky).

## D-012 · Side Quests media engines limited to image + video for v1 (decided)
Additional engines (Lottie, WebGL, canvas, embeds) only when a confirmed project needs one.

## D-013 · History mobile follows the reference's distinct model (decided)
Horizontal pill row → card carousel on ≤ 734; vertical expanding pills ≥ 735. Escape-to-close added (reference does
not) as an accessibility improvement with no visual change.

## D-014 · Hero on small viewports (proposed default, needs user decision)
Reference: no pin ≤ 734 / touch tablets. Adaptation: "pinned background". Default: follow the reference on small
viewports until the user decides (spec 01 §12 H-1).

## D-015 · Hero logo placement (proposed, needs approval)
Default: logo in the eyebrow position above the headline.

## D-016 · Manual pause is always preserved (decided)
MASTER-SPEC §11 requirement; verified in the Information reference; applied to all autoplaying media including Side
Quests (reference unverified there).

## D-017 · Application stack (decided 2026-12-08, Stage 06; was open)
Repository was empty; nothing to preserve. To be decided next with the design system. Leaning: a static-first build
(e.g. Astro or Vite + TypeScript) with per-section scripts and no global client framework, because every section
engine is small and independent.
**Decision:** Vite 7 + vanilla TypeScript, static output, one module + stylesheet per section under
`src/sections/`, content in `src/content/site.ts`, shared helpers in `src/lib/` (inline-video controller). No client
framework, no animation library (D-007). Private local preview only.

## D-018 · Provisional typeface: Inter Variable with optical sizing (decided for v1, replaceable)
`@fontsource-variable/inter` (`opsz` axis, SIL OFL). Reference metrics (size/line-height/weight/tracking) are kept.
Tracking is expressed in `em` so it survives a face change. Revisit when the user chooses a licensed face (D-004).

## D-019 · Hero darkening scrim is a verified reference behaviour (decided)
Deep capture found `.video-wrapper::after` (black, 0.5 → 0, sine ease-in) — the earlier dossier statement "no opacity
change" was wrong and is corrected. Implemented with the measured ratios; pin travel corrected from 560 to 607 px.

## D-020 · Hero temporary film: NASA ISS aurora footage (decided for v1, temporary)
Public-domain, genuinely cinematic, dark upper frame with the subject band in the lower centre (spec 01 §6). Credited
in the attribution slot, which the reference already provides.

## D-021 · QA evidence policy (decided)
Our own screenshots/recordings/traces are committed under `docs/qa/`. Side-by-side composites that contain Apple
captures go to the gitignored `docs/qa/_compare/` only (D-001).

## D-022 · Logo strip placeholders are fictional wordmarks (decided, temporary)
No approved marks in the repo. Real company names would imply affiliations (forbidden), so ten fictional names are
set as varied wordmarks with simple glyphs. Loop distance measured from the rendered set; pause on hover/offscreen;
reduced motion static + scrollable.

## D-023 · Information temporary film: original Blender render of three crafted objects (decided, temporary)
Spec 03 needs one coordinated composition with three prominent subjects; no approved subject matter exists. Real
products or devices would imply affiliations, so three generic crafted objects (speaker, vase, pepper mill) were
modelled and rendered in Cycles. They trade places on an elliptical carousel whose width was matched to the
reference row (≈ 94 % of the frame) after a first, narrower render failed the comparison. The hold/move rhythm
(3 × 2.67 s) gives a seamless 8.0 s loop, the reference's duration. Replace when you decide the subject matter.

## D-024 · Page-overflow check measures against the configured viewport (decided, QA)
QA of the History mobile layout found that an element 20 px past the edge made emulated phones zoom out, which hid the overflow from a
`scrollWidth − innerWidth` comparison. `tools/qa/overflow.js` now compares innerWidth and scrollWidth against the
configured viewport width and lists any unclipped element past the edge. It is run for every stage from Stage 08 on.

## D-025 · History temporary media and placeholder chapters (decided, temporary)
Seven chapters need imagery that implies no person, employer or client. Public-domain NASA ISS Earth footage (the
same source as the Hero film, different shots) provides five stills and three seamless loops (chapters 2, 5 and 7),
so both the image and the video paths are exercised. Chapter titles and copy are explicitly labelled placeholders.
The mobile sticky row was fitted to the reference trace (pins at y540 for 320 px); its CSS unit is unverified.

## D-026 · Projects tiles are full-bleed visual + CTA only (proposed by the Stage 10 brief, needs approval)
The Stage 10 brief asks for showcase tiles carried by the visual and a floating CTA. Spec 05 §3 (from the reference)
also has a headline, lead and stats per tile; those are left to the case study. Tiles are full-bleed on black with
12 px seams (8 px small) and no radius. Half tiles sit side by side at ≥ 1069 px and take 4:5 below (supersedes the
D-011 proposal of 620 px contained cards with an in-tile headline). The CTA pill keeps the reference mechanics:
sticky 30 px above the viewport bottom, 56 px circle → label, blue ⊕. It is contained by its own tile, so two
half-tile pills never collide. Four fictional demo projects (PROJ-01…04) imply no client or result.

## D-027 · Shared case-study modal implementation (decided, awaiting approval)
One native `<dialog>` (`src/sections/case-study/`) serves all four projects from typed content blocks in
`src/content/projects.ts`. The dialog is the scroll container (`overscroll-behavior: contain`), the page is locked
with `html { overflow: hidden }` as in the reference, and the homepage is never unmounted or scrolled. Geometry
follows the measured reference (panel, column, type, close position). Values not in the reference data come from
local capture pixels (corner radius ≈ 27 → 28 px, all four corners; title 88 px below the panel top; hero 80 px
below the title; 10 px below the panel at the end of the scroll) or are labelled estimates (block spacing 160 / 120
/ 90 px, 200 px closing whitespace, easing curves, a rise of min(40 vh, 360 px)). The trigger pill morphs into the
56 px close circle (FLIP), and a rapid close during opening reverses the running animations. Page media pauses
through a shared suspension flag (`src/lib/page-suspend.ts`) and resumes exactly as it was. Every case study
carries a "Temporary demo project" eyebrow; comparison figures carry "Demonstration data — placeholder values for
layout review, not project results".

## D-028 · Side Quests implementation (decided, awaiting approval)
Stage 12 builds the "Get the highlights." pattern with five equal cards, a native snap scroller, and one controller
(`playing | paused | ended`). Dwell is 6.6 s, the advance takes about 1 s, it does not loop and ends on Replay. The
floating 5-dot progress pill and a separate play/pause button sit 16 px apart. Deviations and choices:
- **Controls' natural position** is the gallery bottom + 42 px (+50 px at ≤ 1068 px). This is what the measured
  controls position requires at 1920, 768 (touch) and 390. As a result, at 1440 the pinned range starts at rel −530
  instead of −460; the release at +180 matches.
- **Five dots instead of the reference's seven**, so the pill is 192 px wide (176 on phones).
- **A swipe on the gallery pauses autoplay** on the snapped card (our choice; untested in the reference).
- **The temporary-content note** ("Temporary demo projects for layout review.") is ours. It is positioned outside the
  measured flow.
- **The optional CTA** is supported per item; there are no destinations yet. `?sq-cta-preview` shows its treatment
  for QA only.
- **Temporary media (SQ-01…05)** is five original browser-rendered compositions of fictional objects: three 6.5 s
  videos and two stills.
- **Labelled estimates:** advance easing (ease-out cubic), dot-jump duration (0.75 s) and the pill's glass fill.
Evidence: `docs/qa/side-quests/REPORT.md` (71/71).

## D-029 · My Book implementation (decided, awaiting approval)
Stage 13 builds the "Versatility" composition with the user-approved adaptation: page turns tied to local scroll,
reversible and deterministic. There is no pin and no added scroll distance. Choices:
- **Normalised progress interface** (`src/lib/local-progress.ts`): `bindLocalProgress` and `ProgressRenderer`, so
  the frame-sequence renderer can be replaced without touching the scroll mapping.
- **Rendered frame sequence** instead of video: 112 WebP frames, with large and small sets totalling 2.0 / 0.8 MiB.
  Frames give exact, seekable, reversible frames with no codec seeking. A rendered Blender/Cycles hardback mock-up
  is used, with real page-curl geometry. **It is not presented as photoreal.**
- **Mapping:** p = 0 at frame top 72 % vh, p = 1 at frame centre 40 % vh. This replaces spec 07's provisional 85 %
  start after visual verification. Measured distance: 615 px at 1440×900 and 395 px at 390×844.
- **The CTA destination is pending.** An empty `book.cta.href` renders an inactive button with a visible "Proposal
  link to come." note. No agent, email or publisher is implied.
- **The screen recording named in the brief does not exist** (D-002); composition follows the measured reference.
Evidence: `docs/qa/book/REPORT.md` (60/60).

---
## D-030 · Leadership implementation (decided, awaiting approval)
Stage 14 builds the reference's finite manual gallery with four configurable partner showcases. Choices:
- **Native horizontal scroller + `scroll-snap`.** The paddles animate `scrollLeft` with an eased 750 ms step (inside
  the measured 600–900 ms) and suspend snap while animating. Rapid input advances from the pending target. It is
  finite, with disabled boundary paddles. There is no loop, autoplay, indicators, modal, CTA or vertical pin.
  Phones keep the horizontal gallery.
- **Spacing:** the gap above the header (144 / 120 / 112 px) is measured between the reference blocks and now
  belongs to Leadership; the My Book bottom padding is 0. The bottom padding of 160 px is provisional.
- **Lead-in weight 600** instead of the reference's computed 400, which renders heavier (spec 08 §12). Provisional.
- **Temporary photography: four NASA public-domain documentary photographs** (LEAD-01…04). Each carries a visible
  "temporary photograph … no connection implied" line. Insignia are avoided (cropped or softened), and one candidate
  showing named teams was rejected. Partner names are placeholders, and no participation or affiliation is claimed.
Evidence: `docs/qa/leadership/REPORT.md` (75/75).

---
## D-031 · Provisional Final CTA + Footer (decided, awaiting approval)
Stage 15 closes the homepage without inventing a conversion objective:
- **Final CTA** is a centred statement ("More to come.") plus one line saying the site is a working draft. The
  optional `closing.action {label, href}` renders a pill only when both are set; today both are empty, so no action
  renders. This narrows spec 09 §1 ("invitation to get in touch") because the stage brief forbids invented contact
  destinations; the objective remains the user's decision.
- **Footer** is a `<footer>` after `<main>` (contentinfo) with name, current-year copyright and "Private working
  draft.". `footer.links` is configurable and empty. No social profiles or contacts.
- **Menu stays deferred:** no header, nav, hamburger or overlay; section anchors kept (`#closing` added).
- The development run-out was removed. Spacing around the closing is designed (provisional).
Evidence: `docs/qa/homepage/REPORT.md` (90/90).

---

## Conflict-resolution summary (consolidation, 2026-12-08)

Earlier briefs were not available (D-003). The following conflicts are inferred from the user's correction list and
from evidence, and resolved as shown.

| # | Earlier position (inferred) | Evidence / higher authority | Resolution |
|---|---|---|---|
| C1 | Logo strip combined with the Hero | MASTER-SPEC order 01/02; user correction | Separate section `02-logo-strip.md` |
| C2 | Provisional Information layout | User correction; HomeView dossier | Replaced by the HomeView composition (`03`) |
| C3 | History chapter count not fixed at seven | MASTER-SPEC; reference has exactly 7 | Exactly seven, enforced by content validation |
| C4 | Projects gallery and modal specified as one unit | User correction | Split into `05` + `05b` (D-010) |
| C5 | Projects arrangement | MASTER-SPEC: full / half / half / full | Preserved; half tile designed (D-011) — no reference |
| C6 | Side Quests with many media engines | User correction | image + video only (D-012) |
| C7 | My Book with an empty production renderer | User correction; Blender verified | Working pre-rendered page-turn sequence (D-009) |
| C8 | My Book with an extended scroll distance | User correction; reference has no pin | Natural-travel mapping; short hold only after verification (D-008) |
| C9 | "Reversible scroll-controlled" described as reference behaviour | Dossier: reference is time-based play-once | Recorded as a user adaptation, not a reference trait |
| C10 | Leadership as anything other than finite manual gallery | User correction; reference finite | Finite, manual, no autoplay (`08`) |
| C11 | Final CTA / Footer finalised | MASTER-SPEC | Provisional (`09`, `10`) |
| C12 | Menu designed | MASTER-SPEC | Deferred; pin offset via variable (D-006) |
| C13 | Estimated dimensions in briefs | Measured values | All geometry replaced by measurements; estimates labelled provisional |
| C14 | Duplicated global requirements in each brief | MASTER-SPEC §6 | Specs reference MASTER-SPEC / DESIGN-SYSTEM / QA-STANDARDS instead |

## D-032 · Stage 16 full-page creative-direction refinements (decided, awaiting approval)
Context: first whole-page review of the complete homepage in a real browser at 1440×900 and 390×844 (plus 1920 /
768 spot checks). Evidence and the prioritised issue register: `docs/qa/creative/REPORT.md`.
Decisions — **no approved interaction model, section order or reference-derived geometry was changed**:
- **Shared typography (design-system level, global):** `h1, h2, h3 { text-wrap: balance }` and
  `p, li, figcaption { text-wrap: pretty }` in `base.css`. Removes orphan last words ("last.", "written.", "text.")
  without changing any measured size, measure or line height. Progressive enhancement: engines without support keep
  the previous greedy wrap.
- **Logo strip (provisional geometry, no reference):** top padding 64 → 96 px (≥ 735) and 44 → 64 px (small);
  bottom unchanged. The strip previously sat 64 px under the hero paragraph but 160 px above the Information
  headline, so it read as part of the paragraph rather than as its own band.
- **Media edge treatment (no geometry change):** the Information film and the My Book frame sequence are rendered on
  near-white grounds whose shadows/edges stopped in a hard line (Information bottom row mean 231/255; Book right
  column min 241/255). Both now carry a CSS mask that feathers the outer 4–5 % into the page. At ≥ 1441 px the
  1440 px Information film no longer shows vertical box edges.
- **Temporary assets replaced or improved** (ASSET-MANIFEST): INFO-VID-01 v2 (the knit speaker read as a copy of a
  commercial smart speaker — inappropriate on a site benchmarked against Apple — replaced by a green linen table lamp;
  walnut grain changed from concentric "target" rings to straight grain; vase glaze deepened from salmon to
  terracotta); PROJ-04 + CASE-04 hero/showcase v2 (station labels no longer collide with route lines; halos; wordmark
  moved clear of the lines); SQ-01 small ("Vari / able" instead of "Var / iab / le"); SQ-02 (larger device, window
  light replaces an unexplained blurred green blob); LEAD-02 (dated empty control room → NASA/Chris Gunn mirror
  snow-cleaning photograph).
- **Reviewed and intentionally kept:** History's 144 px dark-grey band below the stage and the grey → black step into
  Projects (measured reference geometry, section height 1148); Projects has no visible section title (D-026, user
  brief); the Side Quests floating pill passing over the first caption while the gallery enters (reference
  mechanics); the long run of white surfaces from Side Quests to the footer (the reference sequence is white; varying
  it would be invented direction).
- **Open (needs the user):** the site uses `#0071e3` blue for every action (Projects ⊕, Book CTA, focus ring) while
  DESIGN-SYSTEM §4 says Apple's blue is "not adopted". It is consistent, so it was not changed; choosing a site accent
  is a brand decision.

## D-033 · Stage 17 motion & interaction precision corrections (decided, awaiting approval)
Evidence: `docs/qa/motion/REPORT.md`; raw traces `docs/qa/motion/{before,after}*.json`; recordings
`docs/qa/recordings/motion-{before,after}-*.mp4`. No section order, geometry or approved interaction model changed.
- **History:** one cross-fade clean-up timer, restarted per selection. Before, rapid switching dipped stage coverage
  to 0.90 because stale per-selection timers stripped figures still underneath; after, 1.00. The chevron group now
  fades (0.3 s) instead of popping.
- **Leadership + Side Quests:** direct manipulation (horizontal or shift wheel, pointerdown, touchstart) cancels a
  programmatic step and restores native snap. Before, the rAF animation overwrote the user's gesture (10 direction
  reversals in Leadership; Side Quests swallowed the swipe). In Side Quests this counts as a user takeover (pause).
- **Side Quests timing source:** film cards take progress from the film (`currentTime / duration`) and advance about
  0.1 s after `ended`; stills keep the 6.6 s dwell. Before, the dwell clock ran while a slow film was still loading
  and cut it at 5.83 / 6.50 s. Fallbacks: a failed film uses the clock, and a film that never starts gives up after
  dwell + 12 s. Normal-network timings are unchanged.
- **My Book pacing:** scroll progress maps to frames through a monotonic piecewise-linear `pace()` with a hold on
  every open spread. The render's turns are back to back (`scene.py`), so with the linear map spreads 2–4 rested for
  5 px of scroll; they now rest 40–45 px at 1440 and 25–30 px at 390. Distance is unchanged (616 / 396 px, D-029).
  The map is deterministic: 0 mismatches across down, up and shuffled scroll paths. It is tied to the BOOK-01
  timeline and must be revised if the sequence is re-rendered.
- **Verified and kept (measured):** Hero pin, travel, scrim and release; logo-strip speed and loop boundary;
  Information is neither pinned nor scrubbed; modal open/close duration, zero layout shift and exact scroll restore;
  Leadership step duration and rapid-input stepping; reduced-motion behaviour.

## D-034 · Stage 18 motion language adopted from the iPad Pro page (user-directed, awaiting approval)
Source: the user directed a review of "timing, fidelity, structure, and prevalence of the UI animations, animate-in,
animate-out, micro interactions" against https://www.apple.com/ipad-pro/ (2026-12-08). Authority: an explicit user
instruction (MASTER-SPEC §4, item 1), applied **only where no section reference already measures the same
behaviour**. Section dossiers still win for their own measured motion. Evidence: `docs/references/ipad-pro/MOTION.md`;
verification `tools/qa/motion-polish.js` → `docs/qa/motion-polish/after.json` (22/22).
- **Motion tokens** (`tokens.css`): `--ease-reveal cubic-bezier(0,0,.5,1)`, `--dur-reveal .5s`, `--reveal-distance
  25px`, `--ease-dotnav`, `--dur-control .1s`, `--dur-pass-bg .25s`, and five `linear()` springs fitted to Apple's
  frame traces of the floating pass (rise, pop, width, collapse, scale-out).
- **Section-header entrance** (`src/lib/reveal.ts`, `.reveal-up`). Applied to History, Side Quests, My Book,
  Leadership and Closing headers, and to Leadership cards with an 80 ms stagger (the stagger is provisional; the
  Leadership dossier records the reveal). Fires at 0.85 vh and re-arms only when fully below the viewport.
  Information keeps its own dossier entrance. No `visibility` toggle, for accessibility (a deliberate deviation).
- **Project CTA pass:** the 0.6 s clip-path morph is replaced by Apple's measured entrance and exit. The pass is now
  hidden (scaled to 0.01, no pointer events) when its tile is out of view, where before a circle stayed visible.
  Keyboard focus always brings it in. **This supersedes the Projects dossier's "collapsed circle" resting state.**
- **Side Quests controls:** the progress pill and play button now enter and leave on the same pass choreography
  with gallery visibility. Before, they were static.
- **Hero intro:** first load at the top of the page only. The lockup appears when the film is ready (≤ 1.2 s, or on
  first scroll) and the headline fades in over 1.8 s ease-in after 0.25 s. Opacity only: the pinned-scroll engine keeps
  sole control of position.
- **Control micro-interactions:** hover transitions use Apple's timings (0.1 s linear for paddles, close buttons and
  play/pause; 0.25 s linear for the pass and dots; dot width 0.4 s `(.33,0,.67,1)`). Dark media toggles gained a
  hover fill (tint provisional). Blue CTAs stay instant, as on Apple.
- **Not adopted** (reasons in MOTION.md §3): card hover scale, the hint ring, and content-specific effects
  (scroll-linked fan-in, colour pop, gradient sweep).
- **QA harness:** `tools/qa/motion.js` modal test now waits for the pass entrance before clicking, and counts only
  the dialog's own animations. Its old page-wide count included the pass and reported a 1.12 s close.

## D-035 · Stage 19 cleanup pass (user-directed, awaiting approval)
Source: the user's Stage 19 cleanup list (2026-12-08). Authority: explicit user instruction (MASTER-SPEC §4, item 1).
- **History stage** now matches apple.com/apple-watch-ultra-4 "Take a closer look": the stage is capped at 1440 px and
  centred; chapter media sit right of the list (`left: 26%`) and fade to black on the left and at the top/bottom
  (CSS mask). The list inset follows the capped stage.
- **Projects titles:** a visible "Projects." section header (same style as History) and, per tile, the reference
  structure from apple.com/ipad-pro section-themes. Media first, then a centred headline at 80/84 w600 `#f5f5f7`
  (48/52 on half tiles) and a lead at 21/29 w600 `#86868b` with white emphasis (735 px max). Copy comes from the
  case-study title and intro lead. Both use the D-034 reveal. The pass rail spans media + copy, so the pill stays
  sticky through the copy, as on the reference.
- **Pass material:** a blurred dark glass on every tile (`rgba(66,66,69,.7)` + `blur(7px)`, measured from the
  reference `#aap-chip`). It replaces the solid fills, and the light-tile variant is gone.
- **Pass entrance:** hysteresis on the in-view trigger (enter at 35 % visible, leave below 15 %). The attribute is
  written only when it changes; before, it was rewritten on every IntersectionObserver tick.
- **Case-study modal open and close:** the full-viewport `backdrop-filter` scrim, the measured cause of the dropped
  frames, is replaced by four frame "veils" (top, sides, bottom). The page between them is not blurred during motion.
  The top veil tracks the rising panel; the gutter veils fade in only in the last 20 % of the open. The pill morphs
  in place into the close button: the label fades, the width collapses to 56 px and the + rotates into ×. Close is
  the exact mirror (WAAPI timeline). Headless frame test, frames > 25 ms: open 25 → 4, close 11 → 4. These are relative
  numbers from software GL.
- **Copy:** every visible "temporary photograph", "proposal link to come", "temporary demo", "placeholder" and
  "simulated" note was removed from the DOM, and so was the NASA attribution link in the hero. Credits and temporary
  status stay recorded in `ASSET-MANIFEST.md`; this is the only record now, so the assets must be replaced before any
  public use. **Not done:** text baked into rendered images (see IMPLEMENTATION-STATUS, Stage 19 open items).
- **Hero paragraph** matches the Information intro: 840 px left-aligned block, 21/29 w600, grey with white emphasis.
- **Side Quests:** the pause/play button was removed. Dots choose a card and resume autoplay, swiping pauses until a
  dot is chosen, and reduced motion never autoplays. This conflicts with WCAG 2.2.2 (Pause, Stop, Hide) for
  auto-advancing content over 5 s; it is recorded as an open accessibility risk for the user to confirm.

## D-036 · Stage 20 rounded-tile system from user-supplied style references (awaiting approval)
Source: the user, 2026-12-08: "the projects should also not be full width, also everything needs to have rounded
corners", with three `DESIGN.md` style references (Apple Duo light, Watch Ultra dark, iPhone dark). The references
are saved in `docs/references/style-references/`. Authority: explicit user instruction (§4 item 1) plus
user-supplied references (item 2).
- **Tile system:** `--tile-width` (content column) with 28 px corners for the hero film, History stage and Projects
  media; Side Quests and Leadership already followed it. This supersedes the full-bleed geometry in the hero dossier
  (D-014 pinned film, still pinned, now framed) and the D-035 1440 px History stage.
- **History** list inset inside the stage is `min(90px, 6.25vw)`. On small screens the row pills start 20 px into
  the stage.
- **Projects:** a 20 px column gap. The full tile is `max(640, min(100vh − 40, 1000))` tall and the half tile
  `max(600, min(100vh − 40, 900))`. Small full tiles are `min(100svh − 40, 640)`. Half-tile headlines at medium are 40/44.
- **Case-study modal:** the hero, asymmetric and pair images are fully rounded and inset 20 px from the panel edge.
  Before, they bled to one edge with half-rounded corners.
- **Type:** the hero headline and lockup go from weight 700 to 600, per the references ("do not set hero headlines in
  bold 700"). The other display sizes already matched: 80/84 at -0.015em, 48/52 at -0.003em, all weight 600.
- **Kept, with reason:** the Information and My Book renders stay edge-free on white, as the light reference shows
  renders without a containing card.

## D-037 · Stage 21 independent mobile and tablet art direction (awaiting approval)
Source: the user, 2026-12-08: the Stage 18 "Independent Mobile and Tablet Art Direction" brief ("do not treat mobile
as a reduced version of desktop") and "'The story so far.' and 'Projects' should have the same color background."
Authority: explicit user instruction (§4 item 1). Evidence: `docs/qa/mobile/REPORT.md`. All testing was Chromium
emulation; no physical-device testing.
- **Shared dark band:** History and Projects both use `--surface-dark-band: #161617`; the Projects header top
  padding is removed so the two read as one band.
- **Mobile hero (overrides the H-1 stacked default and the D-014 small-screen reference):** phones, and touch tablets
  in portrait, get a pinned portrait tile at `100svh` using a portrait cut of the same shot (HERO-VID-02). The
  lockup sits on the film; 40/44 on phones, 64/68 on touch tablets. `svh` keeps the tile stable under dynamic
  browser chrome (unverified on devices).
- **Information:** a dedicated square render (INFO-VID-02) on phones, shown at `min(100vw, 520px)`, unmasked.
- **Portrait tablets** (`max-width: 1068px` and portrait) use portrait art for the hero, History, Halcyon and Field
  Notes. Projects full tiles become 3:4.
- **Projects on phones:** headlines 36/40; the pass rail starts below the media so the pass never covers artwork;
  a "Learn more" short label (full label kept as `aria-label`) when the label does not fit.
- **Touch and safe areas:** `viewport-fit=cover`; bottom-pinned controls add `env(safe-area-inset-bottom)`;
  44 px minimum hit areas via `::before` (media toggles 56, Leadership paddles 44).
- **Logo strip** on phones: 24 px cap, 56 px gap. **My Book** on phones: the render bleeds to `min(118vw, 520px)`.

## D-038 · Side Quests play/pause control restored (user-directed)
Source: the user, 2026-12-09: "add the play / pause button back to the side quests section with default to play".
Supersedes the D-035 removal. The 56 px round button sits 16 px to the right of the dot pill, with the D-034 pass
choreography and pause / play / replay glyphs. The gallery autoplays when it comes into view; the button pauses it,
and the pause holds across leaving and re-entering the section until the visitor presses play. A dot jumps to its card
and keeps the current play/pause choice; after the last card a dot or the replay button restarts playback. Reduced
motion still starts paused. This resolves the WCAG 2.2.2 (Pause, Stop, Hide) risk recorded under D-035.

## D-039 · Pulp paper and charcoal paper surfaces with bleed-through (user-directed, awaiting approval)
Source: the user, 2026-12-09, with two reference swatches: "create a background paper texture that includes the
ghosting of text, similar to what you could see in a pulp paperback book. Also include photos and adhere to the same
layout standards (margins, padding, etc.) … no heavy creases, or stains, or gradients, or staples … for the sections
with dark backgrounds use a charcoal construction paper texture … with no bleed through." Authority: §4 item 1.
- **Paper:** own procedural, seamless textures (PAPER-01 light, PAPER-02 charcoal), colour and grain matched to the
  references; low spatial frequencies removed, so there are no blotches or gradients. The light paper is the page
  background edge to edge; every light section is transparent. History and Projects use the charcoal paper.
- **Bleed-through:** two "sheets" (hero copy → Information, Side Quests → closing) carry a mirrored ghost of other
  pages of the same book. The text is the site's own copy in justified serif columns on the content column, and
  ghost photographs (GHOST-01…06) are derived from existing site photography. It is decorative only:
  `aria-hidden`, generated content (not selectable, not found by find-in-page), no pointer events. Strength
  matches the reference (darkest ≈ 214 on 232; reference 206 on 228).
- **Media on paper:** the Information film and My Book render multiply onto the sheet, so white disappears and
  shadows print. The ghost shows faintly through them, as bleed-through does through printed images.
- **Accessibility:** `--text-secondary` #6e6e73 → #5e5e63 (5.2:1 on paper); `--text-secondary-dark` #86868b →
  #a1a1a6 (5.3:1 on charcoal; the Projects lead uses it). The logo-strip marks go from #86868b to #77777c. The
  footer band becomes paper with a hairline rule.
- **Not changed:** the case-study modal (black panel), the media tiles and History stage (#000), the Side Quests cards.
- **Verification (Stage 22):** homepage 90/90, case-study modal 171/171, Side Quests 71/71, Leadership 75/75,
  My Book 60/60 (its geometry check now waits 1.2 s for the header reveal to settle), motion polish 22/22, mobile
  touch checks 18/18, mobile audit 0 overflow and 0 small targets at 5 viewports. The bleed-through layers live
  outside `<main>`, so the document structure is unchanged. Chromium only; Safari and real-device rendering of the
  multiply blends and per-glyph text-shadow is untested.

## D-040 · Nav bar, still hero paper, lighter paper, finer charcoal, no ghost over renders (user-directed, awaiting approval)
Source: the user, 2026-12-09. Authority: §4 item 1. Supersedes D-006's deferral of the menu (the offset variable is kept).
- **Nav bar** (user-specified, not invented): "Intro, History, Projects, LOGO, Writing, Leadership, Contact". The bar is
  fixed and 52 px tall (48 on phones), with opaque paper, so the page scrolls beneath a still bar. It turns charcoal
  while History or Projects is under it. Links go to Intro `#information`, History `#history`, Projects `#projects`,
  Writing `#my-book`, Leadership `#leadership`, Contact `#closing`; the logo goes back to the top. The current
  section is shown (`aria-current`). Anchor scrolling is smooth unless reduced motion is set, and lands under the
  bar. Labels and targets are in `content/site.ts → nav`.
  *Assumptions to confirm:* "Intro" → Information section; "Writing" → My Book; "Contact" → the closing section.
- **Logo docking:** when the hero logo's top reaches the top of the hero film (bar height + tile gap), the centre
  logo rises in (0.3 s fade, 0.45 s rise) and the hero logo fades out; scrolling back reverses it.
  IntersectionObserver only.
- **Phones (provisional adaptation):** the six links don't fit at 375–430 px, so the bar shows the centre logo and a
  Menu button that opens the same six links (Escape, outside tap and link choice close it).
- **Hero:** the paper around the pinned film belongs to the pinned layer (opaque paper on `.hero__sticky`), so it
  holds still while the lockup scrolls over the film. Verified: identical pixels in the gutter between two scroll
  positions during the pin, where the previous transparent version moved. The hero is now `100vh − bar`
  (`100svh − bar` on phones).
- **Paper:** light paper +8 levels (≈ #f0efec). Charcoal is darker (≈ #1d1d1e) with about half the grain
  amplitude, and features about a third of the size. It is encoded at WebP q95, because q82 flattened the
  low-amplitude grain into blocks.
- **Ghost:** no bleed-through behind the animated renders. Each sheet's mask clears the full band of
  `.information__stage` and `.book__media` with a 56 px feather.
- **Verification (D-040):**
  - Homepage 90/90 (the deferred-menu check is replaced by a nav check; anchors land under the bar).
  - Case-study modal 171/171, Side Quests 71/71, Leadership 75/75, My Book 60/60, motion polish 22/22 (the load
    intro is untouched: the hero-logo fade applies only after a first docking).
  - Mobile touch checks 18/18 (the hero pins at bar + 12 px). Mobile audit: 0 overflow and 0 targets under 44 px at
    5 viewports (nav links are 44 px padded boxes).
  - Chromium only.

## D-041 · Square corners, static logo grid, charcoal buttons, Speaking + Contact sections (user-directed, awaiting approval)
Source: the user, 2026-12-09. Authority: §4 item 1. Supersedes D-036's 28 px rounded-tile rule and D-031's closing.
- **Logo strip → static grid:** "2 rows of three rows of 6 logos. 18 total, not animated, no hover state". This was
  read as 3 rows of 6. Eight more fictional wordmarks were added to the existing ten. On phones the grid is 6 rows of 3,
  because six marks don't fit across 375–430 px. The marquee code is removed.
- **No rounded corners anywhere:** images, tiles, buttons, pills, paddles, floating controls, the media toggle (its
  progress ring is now a square path) and the case-study modal (panel, images, close button). `--radius-tile: 0` plus
  a global `border-radius: 0 !important` rule, so nothing is missed. Logo glyphs keep their geometry.
- **Colours:**
  - "Request book proposal" and the contact submit are charcoal rectangles, not blue.
  - The Projects "+" is a light paper square with a black plus. The case-study close morph matches it: light square,
    black plus, turning into a light ×.
  - The Side Quests progress pill and play/pause are inverted: charcoal with light dots, progress and icon.
- **New sections (design later):**
  - **Speaking** (`#speaking`) under Leadership is part of the Leadership anchor, so the nav marks Leadership while it
    is under the bar. Placeholder rows only.
  - **Contact** (`#contact`) has a form with name, email and message. It replaces "More to come." The nav "Contact"
    now targets `#contact`. *Open decision:* no form endpoint exists, so the form validates and says nothing was sent.
  - **Footer:** the existing provisional footer, now repeating the nav links.
- **Ghost bleed-through:** the lower sheet now ends at Leadership, so Speaking and the form sit on clean paper.
- **Verification (D-041):**
  - Logo grid 30/30: 18 marks, 3 × 6 (6 × 3 on phones), no animations, no hover change, marks fit their cells at 6
    viewports. Tablet type drops to 14 px because "FENWICK LABS" overflowed its cell at 768.
  - Homepage 100/100: new order ending `#speaking → #contact`, footer links = the nav, form fields required, no
    external action.
  - Modal 171/171, Side Quests 71/71, Leadership 75/75 (tile radius now 0), My Book 60/60, motion polish 22/22,
    mobile touch 18/18, overflow clean.
  - Mobile audit: 0 overflow and 0 small targets at 5 viewports. The footer links first measured 15 px high and are
    now 44 px boxes.
  - A whole-page scan found 0 elements with a non-zero border radius at 1440 and 390. The form, with no endpoint,
    reports the validation error, then "not connected yet".
  - Chromium only.

## D-042 · Editorial art direction, brand orange, signature logo, award stamps; Speaking removed (user-directed, awaiting approval)
Source: the user, 2026-12-09, with a 41-page PDF moodboard (`docs/references/art-direction/README.md`; the PDF is not
committed). Authority: §4 item 1. "Add a specific art direction layer … to get away from what we've inherited from
Apple … retain the layout we have, but push the typography, layout, and style to match the more editorial style."
- **Layer, not a rebuild:** `src/styles/editorial.css` is imported last. It re-sets type and accents on top of the
  section styles. Sizes, columns, spacing, the paper background and every interaction engine are unchanged.
- **Type (all OFL, self-hosted via Fontsource):**
  - Display: Inter Tight 760, −0.045em, leading about 0.98.
  - Reading: Newsreader 400/500, with Information and hero paragraphs at 24/32.
  - Metadata, nav, buttons, labels, footer: Courier Prime caps, +0.06em.
- **Brand colour #df5e27:** full stops in display headlines (an orange "."), the nav current-section underline, media
  progress ring and Side Quests progress, folio squares, button hover fill (charcoal type, 5.6:1), selection, focus
  ring. It is not used for small text on paper (3.2:1 fails AA).
- **Logo:** the user's brush signature, vectorised (`tools/media/brand/signature.py` → `src/assets/signature.svg`,
  `currentColor`). It is brand white (#f7f5f0) over the hero film at 300/240/200 px wide and brand charcoal in the nav
  at 104 px (92 on phones). It turns brand white when the nav is over the dark band. It replaces the temporary monogram.
- **Folios:** a hairline with "No. 0n · Section · Note" in typewriter caps at the top of each section, placed in its
  top padding so nothing moves. Contact gained 72 px of top padding to keep its folio off the bleed-through.
- **Information:** the title and animation are unchanged. Below them, a 50:50 split has the paragraph on the left and
  three award call-outs on the right: Emmy Award (Digital Innovation), Google Play Award (Social Impact), and Cannes
  Lions (Titanium Grand Prix).
  - Each is an imperfect embossed stamp: a generated laurel wreath with the award name set in the middle, edge warp,
    speckle knock-out and top-left relief lighting (SVG filter), and a slight tilt.
  - The names are set in our own type; no third-party logos are used. Below 1069 px the split stacks.
  - The bleed-through now stops at the Information film, so the awards sit on clean paper.
- **Speaking removed:** the user said the placeholder "totally missed the point". The section, its content, its spec
  and its nav mapping are gone. Any future speaking content waits for the user's direction.
- **Verification (D-042):**
  - Homepage 106/106: adds awards beside the copy, signature in hero and nav, and 7 folios; footer text is now
    matched case-insensitively.
  - Modal 171/171, Side Quests 71/71, Leadership 75/75, My Book 60/60. The eyebrow check now expects 15 px in the
    unchanged 21/23 px line box.
  - Motion polish 22/22, mobile touch 18/18, logo grid 30/30, overflow clean at 8 viewports.
  - Mobile audit: 0 overflow and 0 small targets at 5 viewports.
  - A first pass shortened the display line-height to 0.98, which moved Side Quests geometry by 5 px and failed the
    parity checks. It was reverted: display type keeps every original line box, and only the face and tracking change.
  - Side Quests failed once at 1920 because the control's spring was still settling when it was measured
    (56.1 vs 56); it passed on the rerun.
  - Chromium only.

## D-043 · Debossed stamps, hero headline hand-off, lighter bleed-through, imperfection pass (user-directed, awaiting approval)
Source: the user, 2026-12-10. Authority: §4 item 1.
1. "I told you to make the awards an 'embossed stamp', I meant to say a 'debossed stamp'."
2. "The title in the hero section should fade out at the same spot as the logo, right now it carries up and out of the
   container."
3. "I don't feel like you've really brought through the essence of the art direction enough. It's too shiny, too safe,
   too refined. Go deeper on personality and imperfection."
4. "Reduce the opacity of the background bleedthrough text by like 25%."

Decisions:
- **Deboss.** The stamp filter loses its specular highlight. Inner shadow on the upper-left walls, a light lip on the
  lower-right walls, uneven ink pooling in the hollow, and an outer light lip from CSS. Ink #746d63.
- **Hero hand-off.** An IntersectionObserver in `hero.ts` uses the same edge as the nav's docking observer: bar height
  plus the tile gap, which is the film's top edge. When the headline's top crosses that edge it fades out in 0.2 s
  (back in 0.3 s), as the logo does. With reduced motion there is no transition.
- **Bleed-through.** `.ghost { opacity: .75 }`.
- **Imperfection** (`editorial.css` D-043 block, `lib/folio.ts` `mountInk()`; layout and line boxes unchanged):
  - Display type: weight 820, −0.055em, SVG ink filter (fibre displacement 2.4 px plus sparse pinholes). Phones use
    a lighter variant (1.3 px).
  - Hot type in brand orange: History and Projects titles, and "Built to last."
  - Hand marks: an orange marker underline under "I like things that are made well."; a scrawled orange loop round
    each folio number in place of the square; folio notes handwritten in Reenie Beanie (OFL) and tilted; folio labels
    set as "/ Section /".
  - Photography: SVG grain overlay plus a print grade on the hero film, Projects, Side Quests, History (phones) and
    Leadership.
  - No glass: the backdrop blur is removed from the History pills, chevrons, paddles and slides, the Projects pass
    bar, the Side Quests controls and the light media toggle. They are now solid charcoal or stock with a 1 px
    hairline. The nav has a printed 1 px rule.
- Copy is unchanged: no new words were invented for the hand marks.

Verification (Chromium emulation):

| Suite | Result |
|---|---|
| homepage | 106/106 |
| modal | 171/171 |
| sidequests | 71/71 |
| leadership | 75/75 |
| book | 60/60 |
| motion-polish | 22/22, three runs in a row (two earlier runs failed frame-timing checks by 12 ms and 0.5 px; with grain and grade switched off it passed 2/2, and with them back on 3/3) |
| mobile-tech | 18/18 |
| logo-strip | all passed |
| mobile audit | 0 overflow / 0 small targets |

Hero fade measured at 1440×900: the headline is at opacity 1 with its top at 77 px and 0 at 57 px (film edge 72 px).
The logo turns at the same edge.

Test changes, each made to measure a settled state rather than to loosen an expectation:
- `leadership.js` waits for the header's entrance transition to end before measuring. It was sampled mid-transition;
  the settled geometry is unchanged (header 52 px, margin 38 px).
- `sidequests.js` waits for the control spring to reach scale 1 before measuring sizes (it read 56.1 vs 56).
- `motion-polish.js` checks reduced-motion header visibility with each header centred in view. Scrolled to the
  viewport top, the hero headline is past the film edge and correctly faded (item 2).

## D-044 · D-043 treatment rejected; composition pass; legible award labels (user-directed, awaiting approval)
Source: the user, 2026-12-10. Authority: §4 item 1.

> "what the fuck is this treatment on the headlines? never ever ever do anything like that again … the examples I
> provided were well crafted, followed the fundamental rules of typography, layout, and color theory to a T and then
> subverted them intentionally … your work … is just adding a bunch of scribbles on top of a sterile layout … This is
> decoration at best but certainly not design. Try again"

> "The awards are illegible. The labels within the wreaths should be serif font and very legible. Shouldn't require
> a label underneath it saying the same thing."

**Standing rule (permanent):** no filters, distortion, roughening, scribbles, hand-drawn marks, underlines, circles or
other surface ornament on type or layout. Character comes from the composition: get the fundamentals right first,
then make one deliberate break at full scale.

Removed from D-043:
- the `#ed-ink` filter
- the 820 weight
- the marker underline and folio loops
- the handwritten folio notes (Reenie Beanie uninstalled; FONTS-03 deleted)
- the "/ label /" slashes
- the orange titles and `.ed-hot`

Kept from D-043, all requested or not objected to:
- debossed stamps
- the hero headline hand-off at the film edge
- bleed-through at 75%
- film grain, reduced to .4 opacity, and the print grade
- flat controls and the printed nav rule

D-044 (analysis in `docs/references/art-direction/README.md`):
- **Hero (the Passaggi move).** Centred lockup. The signature is set at poster scale, min(600px, 46vw), and crosses
  the first line of the headline, brush over type. Headline 800 −0.05em at 120/108 (84/76 tablet, 40/37 phone). A
  typewriter running line sits on a hairline at the film's foot: "Adam Wilson" and "Products / Brands / Teams",
  TEMPORARY wording drawn from the hero body copy. On phones only the name shows.
- **Projects (the Tapas move).** "Projects." is a masthead fitted to the content column from its rendered width.
- **Statements.** Information and Book headlines are set solid at 88/80 (64/58, 44/40).
- **Folios.** Plain typewriter running heads, no ornament.
- **Awards.**
  - The only label is inside the wreath, in Newsreader: name 600, category italic.
  - It is pressed in by a clean deboss with no warp or pinholes, coloured #3f3a34.
  - The captions below are removed; each `li` carries visually hidden text for assistive technology.
  - On phones the stamps sit two up with the third centred below, so the labels stay at a readable size.

Verification (Chromium emulation):

| Suite | Result |
|---|---|
| homepage | 106/106 (award check now reads the hidden labels) |
| modal | 171/171 |
| sidequests | 71/71 |
| leadership | 75/75 |
| book | 60/60 |
| motion-polish | 22/22 |
| mobile-tech | 18/18 |
| logo-strip | all passed |
| mobile audit | 0 overflow / 0 small targets at 5 viewports |

The Book type-size expectation is updated for the new headline sizes (80 → 88, 40 → 44).

## D-045 · Taste extracted from the moodboard and applied (user-directed, awaiting approval)
The user asked for the moodboard PDF (AKW 2027 Pinterest board) to be run through the extract-taste skill
(github.com/ibelick/skills, `skills/extract-taste`) and for the extracted system to be used on the site.
- **Canvas:** `taste/akw-2027-moodboard/index.html`. It records the measured palette, four type roles, a type scale and
  nine pieces drawn in the taste. Colours were picked from rendered pages with the skill's `measure.mjs`. Type sizes are
  read by eye as shares of the frame and are marked ≈. The reference contact sheet `source.jpg` stays local and is
  gitignored (third-party images). The skill's `check` reports no problems.
- **Brand overrides the taste:** orange #df5e27, charcoal, brand white, the paper ground and the signature logo stay.
  The taste's single-hot-colour rule is already met by the orange.
- **Applied to the site:**
  - Statements are set in grotesque 700 at −0.05em. The taste measures 0.90–0.92 leading at ≈12% of the frame.
  - Every section header is now one statement size, 88/80 (64/58, 44/40). History, Side Quests, Leadership and Contact
    were 48 px, a middle size the taste rules out.
  - A narrow monoline mono (Martian Mono, wdth 75) is the label voice for the nav, buttons, pills, form labels, notes
    and footer. This replaces Courier Prime for those uses.
  - Courier Prime 700 stays as the typewriter voice for folios and the Book eyebrow.
  - Reading leading on the hero and Information paragraphs is 30 px (26 px on phones).
- **Not applied:** the brush lettering (Mr Dafoe), which stays in the canvas only, because the signature already fills
  that role; the taste's reds and cobalt (brand orange wins); slips tilted on photographs (no place yet that is content
  rather than ornament, per the D-044 rule).

Verification (Chromium emulation):

| Suite | Result |
|---|---|
| homepage | 106/106 |
| modal | 171/171 |
| sidequests | 71/71 |
| leadership | 75/75 |
| book | 60/60 |
| motion-polish | 22/22 |
| mobile-tech | 18/18 |
| logo-strip | all passed |
| mobile audit | 0 overflow / 0 small targets at 5 viewports |

Expectation changes, all caused by the larger header:
- sidequests: vertical positions below the header shift by its extra line height.
- leadership: the header size maps 48→88, 40→64 and 32→44.

## D-046 · Side Quests under Projects in the nav; one header size; self-contained taste canvas (user-directed)
- **Nav.** Side Quests is part of Projects: while Side Quests is under the bar, the Projects link (and its entry in the
  phone menu) is marked current. The nav still has six links. The nav content is unchanged, so nothing is invented.
- **Projects header.** The D-044 fitted masthead is removed (`fitMastheads` deleted). "Projects." uses the shared
  statement size 88/80 (64/58, 44/40), like every other section header. The user did not want a size used nowhere else.
- **Taste canvas.** The file failed when previewed on its own ("taste is not defined"), because the sibling `canvas.js`
  and the fonts under `node_modules` were not loaded. `index.html` is now self-contained: the skill's runtime is inlined
  (MIT, `canvas.LICENSE`) and the Latin subsets of the five OFL fonts are embedded. The missing `source.jpg` removes
  itself. Verified by opening a lone copy of the file over file://: no page errors, five families loaded. The skill's
  `check` reports no problems.

Verification (Chromium emulation):

| Suite | Result |
|---|---|
| homepage | 106/106 |
| modal | 171/171 |
| projects | no failures |
| sidequests | 71/71 |
| leadership | 75/75 |
| motion-polish | 22/22 |
| history | no failures |
| mobile audit | 0 overflow / 0 small targets at 5 viewports |
