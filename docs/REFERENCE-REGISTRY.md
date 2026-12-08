# Reference registry

Index of every reference experience, where its evidence lives, and what was verified. Authority level 3 in
MASTER-SPEC §4 ("verified reference measurements and observed behaviour").

## Evidence sources and provenance

| Source | Status |
|---|---|
| **User-supplied screen recordings** (authority level 2) | **Not available.** None were found in this session (`/mnt/user-data/uploads`, attachments) or in the repository. All behavioural evidence below comes from the live pages. If recordings exist, they must be supplied and compared; where they differ from this registry, the recording wins (MASTER-SPEC §4) |
| Live apple.com pages | Inspected 2026-12-08 in headless Chromium (Playwright 1.63), zoom 100 %, DPR 1. All seven pages returned HTTP 200 |
| Capture tooling | `tools/reference-capture/` (`capture.js`, `followup.js`, `analyze.py`, `tables.py`) — re-runnable |
| Measurements | `docs/references/<section>/data/*.json` (raw), `docs/references/<section>/MEASUREMENTS.md` (generated tables) |
| Screenshots | `docs/references/_captures/<section>/` — **local only, gitignored** (Apple copyright; public repo). 480+ images |

### Viewports captured (all sections)
1920×1080, 1440×900, 1280×800, 1024×768 (desktop: pointer, no touch, desktop UA) · 768×1024 (touch, iPadOS UA) ·
430×932, 390×844, 375×667 (touch, iOS UA). DPR 1 for all. Chromium emulation only — **no real Safari / device
evidence**. Scroll traces at 1440×900 and 390×844 (40 px steps). Interaction scripts at 1440×900, 1024×768, 390×844,
plus targeted follow-ups.

## Registry

| # | Homepage section | Reference URL | Exact locator (DOM, 2026-12-08) | Dossier | Status |
|---|---|---|---|---|---|
| 01 | Hero | https://www.apple.com/apple-vision-pro/ | `section.section-experiences > div.subsection-entertainment` — eyebrow "Entertainment", headline "The ultimate theater. Wherever you are." | `references/hero/DOSSIER.md` | Reference verified (desktop + emulated mobile) |
| 02 | Logo strip | — (custom) | — | `references/logo-strip/DOSSIER.md` | No reference by design |
| 03 | Information | https://www.apple.com/apple-homeview/ | `section.section-experiences.section-experiences-intro` — headline "Delights up the house." | `references/information/DOSSIER.md` | Reference verified |
| 04 | History | https://www.apple.com/ca/apple-watch-ultra-4/ | `section.section-product-viewer.theme-dark` — header "Take a closer look." | `references/history/DOSSIER.md` | Reference verified; mobile chapters 3–7 inferred from 1–2 |
| 05 | Projects | https://www.apple.com/ca/ipad-pro/ | `section.section-themes > section.subsection-chip` — "M5. Creator. Accelerator."; modal opened by `#aap-chip button` ("Learn how M5 powers performance") | `references/projects/DOSSIER.md` | Reference verified (gallery arrangement is a user adaptation with no direct reference) |
| 06 | Side Quests | https://www.apple.com/ca/macbook-neo/ | `section.section-highlights` — header "Get the highlights.", `#media-card-gallery`, `#aap-media-card-gallery` | `references/sidequests/DOSSIER.md` | Reference verified |
| 07 | My Book | https://www.apple.com/ca/iphone-duo/ | `section#versatility > .media-type-layout` (first block) — eyebrow "Versatility", headline "Reimagined iOS. Anything's posable." | `references/book/DOSSIER.md` | Composition verified; reference media is **time-based, not scroll-controlled** |
| 08 | Leadership | https://www.apple.com/ca/iphone-duo/ | `section#versatility` second block — header "Whatever shape your day takes.", `#versatility-gallery` | `references/leadership/DOSSIER.md` | Reference verified |
| 09 | Final CTA | — | — | — | TBD by user |
| 10 | Footer | — | — | — | TBD by user |

**Page-wide motion reference (D-034):** https://www.apple.com/ipad-pro/ — whole page, 1440×900 — `references/ipad-pro/MOTION.md`. Applies only where a section reference does not already measure the same behaviour.

Book and Leadership share one Apple section (`#versatility`) but are separate homepage sections with separate dossiers.

- **Style references (user-supplied, Stage 20):** `docs/references/style-references/*.DESIGN.md`. These are three
  normalized and interpreted style summaries of Apple pages (Duo light, Watch Ultra dark, iPhone dark), text only.
  Authority is item 2; measured dossiers still win for what they measure. Applied in D-036.

## Cross-reference findings (apply to the design system, not to any single section)

All values measured; see each section's `MEASUREMENTS.md`.

| Finding | Evidence |
|---|---|
| **Breakpoints**: small ≤ 734 px · medium 735–1068 px · large ≥ 1069 px (xlarge ≥ 1441 px keeps large values with centred content) | Hero transitions measured exactly at 734/735 and 1068/1069 (`hero/data/followup-breakpoints.json`) |
| **Content width** = 87.5 % of viewport, max 1260 px, centred | 1260 @1440 (inset 90), 1120 @1280 (inset 80), 896 @1024 (64), 672 @768 (48), 376 @430, 341 @390 (24.4), 328 @375 — History, Side Quests, Leadership, Information, Book |
| **Display headline** 80/84 px, tracking −1.2 px (large) · 64/68, −0.576 px (medium) · 40/44 or 48/52 (small, section-specific) | Hero, Information, Book, Projects |
| **Section header** 48/52 px w600 (large) · 40/44 (medium) · 32/36 (small) | History, Side Quests, Leadership |
| **Lead paragraph** 21/29 px w600, tracking 0.231 px, secondary colour with primary-colour emphasised runs; 19/27 on small | Information, Projects, modal |
| **Body** 17/25 px w400 tracking −0.374 px | Hero body, global |
| **Colours** light: primary `#1d1d1f` rgb(29,29,31), secondary `#6e6e73` rgb(110,110,115); dark: primary `#f5f5f7`, secondary `#86868b` | Computed styles across all sections |
| **Radii** 28 px (media tiles, pills, floating controls); 50 % circular buttons at 36 / 38 / 44 / 56 px | Side Quests, Leadership, History, Projects |
| **Floating controls** 56 px tall pills, 28 px radius, sticky 30–32 px above viewport bottom on desktop | Projects (pill + modal close), Side Quests (dot pill + play) |
| **Typeface** SF Pro Display / SF Pro Text | Computed `font-family`. **Licensed for Apple platforms only — must not be used on this site.** Substitute is a design-system decision (unresolved) |
| Media pipeline | Each animated media = `<video>` (muted, inline) + start-frame and end-frame `<picture>` fallbacks; small/medium/large source files chosen by breakpoint | All sections |
| No reference section uses global scroll hijacking; pinning is CSS `position: sticky` | Hero (`.sticky-element`), floating controls (`.all-access-pass` sticky) |

## Known limits of this evidence
1. No supplied recordings → nothing at authority level 2. Any recorded behaviour that differs from the live page is
   unknown to us.
2. Mobile behaviour is Chromium emulation with an iOS user agent; Safari rendering, iOS toolbar dynamics, momentum
   scrolling and real touch gestures are **unverified**.
3. Easing curves and exact transition durations were sampled at ~80–250 ms resolution; values are approximate.
4. Pseudo-element styles (e.g. the Side Quests progress fill) were not inspected.
5. Pages are live marketing pages; they may change. Captured date: 2026-12-08.
