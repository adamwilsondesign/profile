# Implementation status

States (MASTER-SPEC §17): Not started → Reference verified → Specification ready → Media ready → Implemented →
Visual QA passed → Interaction QA passed → Approved. Interaction status and temporary-asset status are tracked
separately.

_Last updated: 2026-12-10 (Stage 28)._

**Current gate: editorial art-direction approval** (Stages 24–28, D-042 to D-046). D-045 extracts a taste canvas
from the moodboard (`taste/akw-2027-moodboard/`) and applies it: statements at 700, one header size, Martian Mono labels. D-046 sets Projects at the same header size (masthead removed) and keeps the Projects nav link
current through Side Quests. An editorial layer replaces the Apple voice:
- Type is Inter Tight display, a Newsreader reading serif and Courier Prime metadata.
- Brand orange #df5e27 is the accent.
- The user's brush signature is the logo (white over the hero film, charcoal in the nav).
- Each section opens with a folio line.
- Information now has a 50:50 paragraph and three debossed award stamps (D-043: pressed in, not raised).
- D-043's ink filter and hand marks were rejected and removed. D-044 rebuilds the character through composition: the
  signature at poster scale crossing the centred hero headline, a running line in the film's frame, the Projects
  masthead fitted to the column, two-line statements set solid, and award labels in the serif inside the wreath.
  Kept from D-043: the hero headline fades at the film edge like the logo, the bleed-through is 25% lighter, film
  grain on photography, and flat controls.

The layout, paper background and interactions are unchanged. Speaking was removed.

Previous gate, still awaiting approval: **square-corner + new-sections approval** (Stage 23, D-041). Every corner on the site is now square.
The logo strip is a static 3 × 6 grid of 18 marks. The book CTA and contact submit are charcoal. The Projects "+" is a
light square with a black plus, and the Side Quests controls are inverted. A Contact form and the footer follow Leadership (Speaking was later removed, D-042); their designs come later. Open: no form endpoint yet.

Previous gate, still awaiting approval: **paper surface + nav approval** (Stage 22, D-039 + D-040). There is now a nav bar (Intro, History,
Projects, logo, Writing, Leadership, Contact) with the logo docking from the hero. The hero paper holds still during
the pin, the light paper is lighter, the charcoal is darker and finer, and there is no ghost behind the animated renders.

D-039: The page is now pulp paper with a faint, mirrored
bleed-through of other pages (text and photographs) behind the light sections; History and Projects are charcoal
construction paper with no bleed-through. Text greys were darkened to keep 4.5:1. Section geometry is unchanged.

Previous gate, still awaiting approval: **mobile approval** (Stage 21, D-037, `docs/qa/mobile/REPORT.md`). The site was art-directed for
375, 390, 430, 768 and 1024 touch viewports: a pinned portrait hero film, a square Information render, portrait art on
portrait tablets, Projects headline and pass fixes, 44 px touch targets, safe areas, and a larger logo strip and book.
History and Projects share one dark band. Results: 0 overflow and 0 small touch targets at all five viewports;
18/18 touch checks. **All testing was Chromium emulation; no physical iOS Safari or Android Chrome testing.**
Section states are unchanged: interaction models are the same, and the regression suites were re-run.

Previous gate, still awaiting approval: **Stage 20 rounded-tile approval** (D-036). The hero film, History stage and Projects media are now
28 px rounded tiles on the content column, like the Side Quests and Leadership cards. Case-study images are inset and
rounded, and display headlines are weight 600. The user's three DESIGN.md style references are filed under
`docs/references/style-references/`.

Previous gate, still awaiting approval: **Stage 19 cleanup approval** (D-035). History is framed like Apple Watch Ultra "Take a closer look".
Projects gained a section title and Apple-style tile headlines and leads, blurred-glass CTAs, a steadier pass
entrance, and a cheaper modal backdrop with an in-place pill-to-close morph. The hero paragraph now matches
Information. Visible placeholder, temporary and NASA-credit copy was removed, and so was the Side Quests pause
button. Open items:
- Text baked into rendered images still says "temporary demo" etc. (`tools/media/projects/{fieldnotes,northline}.html`,
  `tools/media/sidequests/quests.html`, `tools/media/case/{tidewater,northline,fieldnotes}.html`,
  `tools/media/book/art.html`). Re-rendering is waiting on the user.
- ~~WCAG 2.2.2 risk from removing the Side Quests pause (D-035).~~ Resolved: the play/pause button is restored, default playing (D-038).

Previous gate, still awaiting approval: **motion-polish approval** (`docs/references/ipad-pro/MOTION.md`, D-034). Stage 18 measured
Apple's iPad Pro page motion and adopted its language: header entrances, the floating-pass choreography (project CTA
and Side Quests controls), the hero intro and control hover timings. The pass matches Apple's frame trace within
0.4 px and 0.005 scale; `motion-polish.js` 22/22; regression suites re-run and passing. Section states are unchanged.

Previous gate, still awaiting approval: **motion-design approval** (`docs/qa/motion/REPORT.md`, D-033). Stage 17 measured every interaction
engine frame by frame and corrected five defects: History cross-fade dip, Leadership and Side Quests fighting direct
manipulation, Side Quests cutting slow films, and My Book spreads never resting. Section states are unchanged:
interaction models, geometry and order are the same, and the regression suites were re-run. The Stage 16
creative-direction gate (`docs/qa/creative/REPORT.md`) is still awaiting approval too.

| # | Section | Status | Interaction | Media (temporary) | Blocking items |
|---|---|---|---|---|---|
| 01 | Hero | **Interaction QA passed — awaiting approval** | passed (`docs/qa/hero/REPORT.md`) | Temporary: NASA aurora loop, temporary logo | Decisions H-1 (small-viewport pin), H-2 (logo); final film + logo |
| 02 | Logo strip | **Implemented — awaiting approval** (D-041 static grid) | static, no motion (`tools/qa/logo-strip.js`, 30/30 checks) | Temporary fictional wordmarks (18) | Company logos; approval |
| 03 | Information | **Interaction QA passed — awaiting approval** | passed (`docs/qa/information/REPORT.md`) | Temporary: Blender render of three crafted objects — v2 lamp/vase/mill (INFO-VID-01, D-032) | Subject matter / copy |
| 04 | History | **Interaction QA passed — awaiting approval** | passed (`docs/qa/history/REPORT.md`) | Temporary: NASA ISS Earth stills + loops (HIST-MEDIA-01); placeholder chapter copy | Seven chapter contents |
| 05 | Projects (gallery) | **Interaction QA passed — awaiting approval** | passed (`docs/qa/projects/REPORT.md`) | Temporary: four fictional demo projects (PROJ-01…04; PROJ-04 v2 map, D-032) | D-026 tile design approval; four real projects |
| 05b | Case-study modal | **Interaction QA passed — awaiting approval** | passed (`docs/qa/case-study/REPORT.md`, 171/171 checks) | Temporary: four fictional case studies, 28 rendered stills (CASE-01…04) + demo copy | D-027 approval; real case-study content |
| 06 | Side Quests | **Interaction QA passed — awaiting approval** | passed (`docs/qa/side-quests/REPORT.md`, 71/71 checks) | Temporary: five fictional rendered compositions, 3 videos + 2 stills (SQ-01…05; SQ-01 small + SQ-02 v2, D-032) | D-028 approval; five real side projects |
| 07 | My Book | **Interaction QA passed — awaiting approval** | passed (`docs/qa/book/REPORT.md`, 60/60 checks) | Temporary: rendered hardback page-turn sequence, 112 frames (BOOK-01), "Working Title" artwork | D-029 approval; title, cover, description, CTA destination; no recording supplied (D-002) |
| 08 | Leadership | **Interaction QA passed — awaiting approval** | passed (`docs/qa/leadership/REPORT.md`, 75/75 checks) | Temporary: 4 NASA public-domain documentary photographs (LEAD-01…04; LEAD-02 replaced, D-032), placeholder partner names | D-030 approval; partner list, descriptions, photography |
| 09 | Contact | **Provisional — implemented, awaiting approval** (D-041; replaces Final CTA) | validation + live status checked (homepage checks) | None | Design; form endpoint/service decision |
| 10 | Footer | **Provisional — implemented, awaiting approval** | passed (homepage checks) | None; name, nav links, copyright | Design, legal wording |
| — | Nav bar | **Implemented — awaiting approval** (D-040) | checked (docking, tone, anchors, phone menu) | Temporary logo | Confirm targets for Intro / Writing (Contact → `#contact`, D-041); phone Menu adaptation |

Reference verification: complete for all seven referenced sections (see REFERENCE-REGISTRY, incl. known gaps).

## Stage log
| Date | Stage | Result |
|---|---|---|
| 2026-12-08 | Repository inspection + documentation foundation | Empty repo; docs established; capabilities recorded |
| 2026-12-08 | Reference verification | 7 dossiers, 8 viewports, scroll traces, interaction tests |
| 2026-12-08 | Canonical specifications | 11 specs (incl. 05b modal); conflicts C1–C14 resolved |
| 2026-12-08 | Stage 06 — Hero + foundation (Vite/TS, tokens, Inter, inline-video controller) | Interaction QA passed; awaiting approval |
| 2026-12-08 | Stage 07 — Logo strip | Interaction QA passed; awaiting approval |
| 2026-12-08 | Stage 08 — Information (Blender render, full-bleed media, playback controller) | Interaction QA passed; awaiting approval |
| 2026-12-08 | Stage 09 — History (7 chapters, desktop expanding pills, mobile row → carousel) | Interaction QA passed; awaiting approval |
| 2026-12-08 | Stage 10 — Projects gallery (full/half/half/full, sticky CTA pills, play-once video, canvas animation) | Interaction QA passed; awaiting approval |
| 2026-12-08 | Stage 11 — Shared case-study modal (one dialog, 4 projects, editorial template, page suspension) | Interaction QA passed; awaiting approval |
| 2026-12-08 | Stage 12 — Side Quests (5 equal cards, floating progress pill + play/pause, synced media, finite with Replay) | Interaction QA passed; awaiting approval |
| 2026-12-08 | Stage 13 — My Book (scroll-progress interface, rendered page-turn sequence, pending CTA) | Interaction QA passed; awaiting approval |
| 2026-12-08 | Stage 14 — Leadership (finite native snap gallery, 4 partner showcases, paddles) | Interaction QA passed; awaiting approval |
| 2026-12-08 | Stage 15 — Provisional Final CTA + Footer; run-out removed; full homepage verified | Interaction QA passed; **complete-homepage approval gate** |
| 2026-12-08 | Stage 16 — Full-page creative-direction pass (issue register, 10 fixes: Information film v2, Northline map v2, SQ-01/SQ-02, LEAD-02, media edge feathering, text-wrap, logo-strip spacing) | Regression passed; **full-page creative-direction approval gate** |
| 2026-12-08 | Stage 17 — Motion & interaction precision audit (`tools/qa/motion.js`; 17 measured checks; 5 corrections: History cross-fade timer + chevron fade, cancel-on-touch for Leadership/Side Quests, film-driven Side Quests progress, My Book spread holds) | Regression passed; **motion-design approval gate** |
| 2026-12-08 | Stage 18 — Motion polish against the iPad Pro page (motion inventory + frame traces of Apple; header entrances in 5 sections + Leadership cards, Apple pass choreography for project CTA and Side Quests controls, hero intro, control hover timings; `tools/qa/motion-polish.js` 22/22) | Regression passed; **motion-polish approval gate** |
| 2026-12-08 | Stage 19 — Cleanup (History 1440 stage + masks, Projects titles/glass pass/hysteresis/modal veils + morph, hero paragraph, copy cleanup, SQ pause removed; D-035) | Regression re-run; **Stage 19 cleanup approval gate** |
| 2026-12-08 | Stage 20 — Rounded-tile system from the user's DESIGN.md style references (hero film, History stage, Projects media as 28 px tiles on the content column; inset rounded case-study images; 600-weight display type; D-036) | Regression re-run; **Stage 20 rounded-tile approval gate** |
| 2026-12-08 | Stage 21 — Independent mobile and tablet art direction (5 viewports; portrait hero film HERO-VID-02, square Information render INFO-VID-02, portrait tablet art, Projects small headlines + pass rail, touch targets, safe areas, shared History/Projects dark band; D-037; emulation only) | Regression re-run; **mobile approval gate** |
| 2026-12-09 | Stage 22 — Paper surfaces (pulp paper + bleed-through text and photos behind light sections, charcoal paper for the dark band; own procedural textures PAPER-01/02, ghost photos GHOST-01…06; text greys darkened; D-039). Also D-038 Side Quests play/pause restored | Regression re-run; **paper surface approval gate** |
| 2026-12-09 | Stage 23 — Square corners site-wide, static 18-mark logo grid, charcoal buttons, inverted Side Quests controls, light Projects "+", Speaking + Contact form + footer (D-041) | Regression re-run; **square-corner + new-sections approval gate** |
| 2026-12-09 | Stage 24 — Editorial art-direction layer (Inter Tight / Newsreader / Courier Prime, brand orange, signature logo, folios, Information awards as embossed stamps; Speaking removed; D-042) | Regression re-run; **editorial art-direction approval gate** |
| 2026-12-10 | Stage 25 — Imperfection pass (D-043): debossed award stamps, hero headline fades at the film edge with the logo, bleed-through at 75%, ink filter on display type (820, −0.055em), orange hand marks + hot type, handwritten folio notes (Reenie Beanie), media grain + print grade, flat controls, printed nav rule | Regression re-run; **editorial art-direction approval gate** |
| 2026-12-10 | Stage 26 — Composition pass (D-044): D-043 type filter + hand marks removed; signature at poster scale crossing the hero headline, running line in the film frame, Projects masthead fitted to the column, solid-set statements, serif award labels inside the wreaths (captions removed) | Regression re-run; **editorial art-direction approval gate** |
| 2026-12-10 | Stage 27 — Taste extraction (D-045): moodboard run through extract-taste into `taste/akw-2027-moodboard/`; statements 700 −0.05em, every section header 88/80, Martian Mono wdth 75 label voice, reading leading 30 | Regression re-run; **editorial art-direction approval gate** |
| 2026-12-10 | Stage 28 — D-046: Side Quests under Projects in the nav; Projects header at the shared statement size (masthead removed); taste canvas made self-contained so it previews on its own | Regression re-run; **editorial art-direction approval gate** |
