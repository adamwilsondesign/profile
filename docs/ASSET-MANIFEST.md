# Asset manifest

Every asset used by the site, plus every reference asset held locally for research. Required by MASTER-SPEC §9.

**Status keys:** `temporary` (to be replaced) · `final` (approved by user) · `reference-only` (never shipped).
**Rule:** the repository is public. `reference-only` assets are never committed (they live in the gitignored
`docs/references/_captures/`) and are never deployed.

## Site assets

_None yet. No production media has been created. Media are produced in the "Media ready" stage of each section._

| ID | Section | File | Type | Provenance / tool | Licence / permission | Status | Replacement requirement |
|---|---|---|---|---|---|---|---|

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
