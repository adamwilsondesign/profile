# Asset manifest

Every asset used by the site, plus every reference asset held locally for research. Required by MASTER-SPEC §9.

**Status keys:** `temporary` (to be replaced) · `final` (approved by user) · `reference-only` (never shipped).
**Rule:** the repository is public. `reference-only` assets are never committed (they live in the gitignored
`docs/references/_captures/`) and are never deployed.

## Site assets

| ID | Section | File | Type | Provenance / tool | Licence / permission | Status | Replacement requirement |
|---|---|---|---|---|---|---|---|
| HERO-VID-01 | 01 Hero | `public/media/hero/aurora-{large,medium,small}.mp4` + `.jpg` posters | H.264 video loop 11.7 s, 1920×1012 / 1068×668 / 734×458 | NASA JSC "Earth from Space in 4K – Expedition 65 Edition" (jsc2022m000172), shot at 40:34–40:47; cut + 1 s crossfade loop + encodes with FFmpeg | NASA media: public domain (no endorsement implied; credit shown in attribution) | temporary | Final cinematic hero film from the user; three encodes + posters per spec 01 §6 |
| LOGO-STRIP-01 | 02 Logo strip | `src/content/site.ts` → `logoStrip.logos` (rendered wordmarks + small SVG glyphs) | Typographic wordmarks | Designed for this project | Own work — **fictional names, not real companies, no affiliation implied** | temporary | Approved company SVG marks + permission to display |
| BRAND-LOGO-01 | 01 Hero | `public/brand/logo-temporary.svg` + wordmark text | SVG monogram (single-stroke zig-zag) | Drawn for this project | Own work | temporary | User's personal logo (SVG) |
| INFO-VID-01 | 03 Information | `public/media/information/objects-{large,medium,small}.mp4` + `.jpg` posters | H.264 video loop 8.0 s @ 24 fps, 1440×606 / 1066×448 / 632×286 (centred crop) | Original Blender 5.3 / Cycles render (`tools/media/information/scene.py` + `assemble.sh`): knit speaker, glazed vase, walnut pepper mill on an elliptical carousel, shadow catcher composited on white | Own work | temporary | Final subject matter (user); same three encodes + posters, seamless loop, three prominent subjects (spec 03 §6) |
| HIST-MEDIA-01 | 04 History | `public/media/history/{landing,ch1,ch3,ch4,ch6}-{large,medium,small}.jpg`; `ch2,ch5,ch7-{large,medium,small}.mp4` + `.jpg` posters | 5 stills + 3 seamless loops (8–9 s, 1 s crossfade); large = source 4K frame, medium 1068 px wide, small 618×1012 portrait crops | NASA JSC "Earth from Space in 4K – Expedition 65 Edition" (jsc2022m000172) at 870 / 780 / 1138 / 1980 / 2280 / 598 / 2700 / 189 s; cut, cropped and encoded with `tools/media/history/extract.sh` | NASA media: public domain (no endorsement implied) | temporary | Seven real chapter images/films from the user (one per chapter + landing), per spec 04 §6 |
| PROJ-01 | 05 Projects (P1 Halcyon) | `public/media/projects/halcyon-{large,small}.mp4` + `.jpg` (end-frame posters) | H.264, 5.0 s play-once, 1920×1080 / 780×1688 @ 30 fps | Designed HTML/CSS composition `tools/media/projects/halcyon.html` (three phones, fictional money app), stepped frame-exact by `tools/media/render.js` | Own work — **fictional project** | temporary | Real project film/render (user) |
| PROJ-02 | 05 Projects (P2 Field Notes Press) | `public/media/projects/fieldnotes-{large,small}.jpg` | Still 1440×1800 / 780×976 | `tools/media/projects/fieldnotes.html` (three book jackets, fictional imprint) rendered by `render.js` | Own work — **fictional project** | temporary | Real project imagery (user) |
| PROJ-03 | 05 Projects (P3 Tidewater) | `src/sections/projects/tidewater.ts` + identity card | Live canvas animation (streamlines over contour bands), 12 s progress cycle, deterministic seed | Code-generated for this project | Own work — **fictional project** | temporary | Real project visual (user) |
| PROJ-04 | 05 Projects (P4 Northline) | `public/media/projects/northline-{large,medium,small}.jpg` | Still 2880×1800 / 1536×2048 (portrait tablet) / 780×1640 | `tools/media/projects/northline.html` (SVG transit map + platform sign, fictional system) rendered by `render.js` | Own work — **fictional project** | temporary | Real project imagery (user) |
| CASE-01 | 05b Case study (Halcyon) | `public/media/case/halcyon-{hero,detail,wide-r,wide-l,showcase,pair-a,pair-b}.jpg` | Stills @2×: hero 2800×1400, detail 800², wide 1520×1120, showcase 1920×1200, pair 1360×1000 | `tools/media/case/halcyon.html` scenes (hero = `tools/media/projects/halcyon.html` end frame) + shared `phone.css`, rendered by `render.js` | Own work — **fictional project** | temporary | Real case-study imagery (user) |
| CASE-02 | 05b Case study (Field Notes Press) | `public/media/case/fieldnotes-*.jpg` (same 7 roles) | as CASE-01 | `tools/media/case/fieldnotes.html` | Own work — **fictional project** | temporary | Real case-study imagery (user) |
| CASE-03 | 05b Case study (Tidewater) | `public/media/case/tidewater-*.jpg` (same 7 roles) | as CASE-01; flow fields are **simulated**, labelled so in-image | `tools/media/case/tidewater.html` (imports the live `tidewater.ts` renderer, seeked deterministically) | Own work — **fictional project** | temporary | Real case-study imagery (user) |
| CASE-04 | 05b Case study (Northline) | `public/media/case/northline-*.jpg` (same 7 roles) | as CASE-01 | `tools/media/case/northline.html` (hero/showcase reuse `tools/media/projects/northline.html`) | Own work — **fictional project** | temporary | Real case-study imagery (user) |
| CASE-TXT | 05b Case study copy + comparison figures | `src/content/projects.ts` (`caseStudy`) | Text + demonstration data | Written for layout review; describes fictional design systems only; no results, clients or achievements | Own work | temporary | Real case-study copy (user) |
| SQ-01 | 06 Side Quests (Variable) | `public/media/sidequests/variable-{large,medium,small}.{mp4,jpg}` | H.264 6.5 s 30 fps: 1890×1020 / 1120×896 / 642×960; posters @2× | `tools/media/sidequests/quests.html?q=variable` (animated weight axis, Inter Variable) rendered by `render.js` | Own work — **fictional project** | temporary | Real side project (user) |
| SQ-02 | 06 Side Quests (Weatherbox) | `public/media/sidequests/weatherbox-{large,medium,small}.jpg` | Still @2×: 2520×1360 / 1120×896 / 642×960 | `quests.html?q=weatherbox` (e-ink forecast device; demo data) | Own work — **fictional project** | temporary | Real side project (user) |
| SQ-03 | 06 Side Quests (Night Garden) | `public/media/sidequests/garden-{large,medium,small}.{mp4,jpg}` | as SQ-01 | `quests.html?q=garden` (generative SVG garden, seeked deterministically) | Own work — **fictional project** | temporary | Real side project (user) |
| SQ-04 | 06 Side Quests (Small Batch) | `public/media/sidequests/smallbatch-{large,medium,small}.jpg` | as SQ-02 | `quests.html?q=smallbatch` (three coffee-bag labels; invented roaster names) | Own work — **fictional project** | temporary | Real side project (user) |
| SQ-05 | 06 Side Quests (Signal) | `public/media/sidequests/signal-{large,medium,small}.{mp4,jpg}` | as SQ-01 | `quests.html?q=signal` (synth equaliser + knobs) | Own work — **fictional project** | temporary | Real side project (user) |
| SQ-TXT | 06 Side Quests copy | `src/content/site.ts` (`sideQuests`) | Five captions + note | Written for layout review; describes fictional objects only | Own work | temporary | Real side-project copy (user) |
| BOOK-01 | 07 My Book (page-turn sequence) | `public/media/book/{large,small}/f000–f111.webp`; `src/content/book-lqip.ts` (inline frame-0 placeholders) | 112-frame sequence: 1400×875 (2.0 MiB) + 682×504 centre crop (0.8 MiB), WebP q80 | Blender 5.3 / Cycles CPU render of a procedural hardback (`tools/media/book/scene.py`), encoded by `assemble.py`. **Rendered mock-up, not photoreal** | Own work | temporary | Real book cover/artwork; optionally higher-fidelity render or footage |
| BOOK-ART | 07 My Book (cover, spine, 10 interior pages) | `tools/media/book/art.html` (textures rendered at build time, not shipped separately) | HTML typographic artwork | Title literally "Working Title"; lorem-ipsum pages; interior photos reuse NASA public-domain stills already on the site (HIST-MEDIA-01) | Own work + NASA public domain | temporary | Real title, cover art and description (user) |
| BOOK-TXT | 07 My Book copy + CTA | `src/content/site.ts` (`book`) | Text | Placeholder copy stating the title, cover and description are still to come; CTA destination pending | Own work | temporary | Real copy + proposal destination (user) |
| LEAD-01 | 08 Leadership (partner 1) | `public/media/leadership/p1-{large,small}.jpg` | Wide 1666×1224 / small 622×780 JPEG | NASA/JPL-Caltech PIA13308 (clean room), images.nasa.gov, cropped | NASA public domain; no endorsement implied; visible "temporary photograph" legal line | temporary | Partner photography (user) |
| LEAD-02 | 08 Leadership (partner 2) | `public/media/leadership/p2-{large,small}.jpg` | Narrow 1240×1224 / small 622×780 | NASA EC94-42878-1 (empty control room), cropped | NASA public domain; as above | temporary | Partner photography (user) |
| LEAD-03 | 08 Leadership (partner 3) | `public/media/leadership/p3-{large,small}.jpg` | Wide 1666×1224 / small 622×780 | NASA/MSFC CEB_6856 (lab integration), cropped | NASA public domain; as above | temporary | Partner photography (user) |
| LEAD-04 | 08 Leadership (partner 4) | `public/media/leadership/p4-{large,small}.jpg` | Wide 1666×1224 / small 622×780 | NASA ED08-0041-021 (aircraft fuselage work), cropped to exclude the fuselage logo; small shoulder patch softened | NASA public domain; insignia avoided | temporary | Partner photography (user) |
| LEAD-TXT | 08 Leadership copy | `src/content/site.ts` (`leadership`) | Header + 4 captions + legal lines | Placeholder names ("Partner organisation one" …) and text; claims no relationship | Own work | temporary | Real partner list + descriptions (user) |
| CLOSE-TXT | 09 Final CTA copy | `src/content/site.ts` (`closing`) | Statement + one line; action empty | Placeholder stating the site is a working draft | Own work | temporary (provisional section) | Final message + optional action (user) |
| FOOT-TXT | 10 Footer copy | `src/content/site.ts` (`footer`) | Name, copyright, "Private working draft."; links empty | Written for layout review | Own work | temporary (provisional section) | Footer content + links (user) |

## Reference-only assets (local, gitignored)

| ID | Contents | Location | Provenance | Permission | Status |
|---|---|---|---|---|---|
| REF-CAP-001 | Screenshots of seven Apple reference sections at 8 viewports, plus interaction states | `docs/references/_captures/<section>/` | Captured 2026-12-08 with `tools/reference-capture` from apple.com (live pages) | Apple copyright. Private research and comparison only. Not redistributed | reference-only |
| REF-DATA-001 | Measured geometry, computed styles, scroll traces (our own measurements, JSON) | `docs/references/<section>/data/` | Same capture runs | Our measurements; contains short Apple copy strings and media file names as identifiers only | committed |

## Planned temporary-media production (to be confirmed per section in canonical specs)

| Section | Need | Candidate source (see CAPABILITIES.md) | Blocker |
|---|---|---|---|
| Hero | Cinematic looping video, desktop 16:9-ish + mobile 16:10 crop | Adobe Stock video (needs approval) / user footage / Blender render | No AI video; no filmed footage |
| Logo strip | Company logos | User-supplied SVGs | Logos are third-party marks; need list from user |
| Information | One animated composition with three subjects | Blender or browser-rendered animation → H.264/VP9 | Subject matter TBD by user |
| History | Seven chapter media (image or video) | Generated / stock / user photos | Career content from user |
| Projects | Four showcase media + case-study media | Rendered compositions / stock / user work | Project list from user |
| Side Quests | Five art-directed media | Rendered compositions / stock | Project list from user |
| My Book | Photoreal book with page-turn sequence + cover | Blender/Cycles CPU frame sequence | Cover art and title from user |
| Leadership | Editorial photographs per partner organisation | Adobe Stock (approval) / user photos | Partner list from user |
