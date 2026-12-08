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
