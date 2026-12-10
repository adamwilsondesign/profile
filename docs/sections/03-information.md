# 03 — Information · canonical specification

> **Amended by D-042:** below the unchanged title and animation, a 50:50 split has the paragraph (left) and three
> award stamps (right): Emmy Award / Digital Innovation, Google Play Award / Social Impact, Cannes Lions / Titanium
> Grand Prix. The stamps are generated laurel wreaths with the name set in the middle, imperfect and debossed (pressed into the sheet; D-043 corrected "embossed"). D-044: the label inside each wreath is the
> only label, set in Newsreader (name 600, category italic) so it reads at every size; there is no caption below, and
> stack below 1069 px.

Status: **Specification ready** (subject matter TBD) · Reference: Apple HomeView "Delights up the house."
(`references/information/DOSSIER.md`)

## 1. Objective
A calm, centred editorial moment: one big statement, one coordinated living composition of three subjects, a small
play/pause control and a short paragraph — establishing who Adam is before the History section.

## 2. User-approved adaptations
Large centred headline · **one** coordinated animated composition containing **three** prominent visual subjects ·
small playback control · narrow centred editorial paragraph · animation plays **independently of vertical scrolling**.
Final content and visual subject matter: **TBD by the user** (MASTER-SPEC §2). This replaces any earlier provisional
Information layout.

## 3. Verified reference composition
White surface; centred 80 px headline; 50 px gap; full-bleed media band (three subjects, centre subject frontal and
largest, flanking subjects angled, rotating positions in an 8 s seamless loop); 36 px circular pause button (56 px hit
area) 20 px below and inset from the media's right edge; 840 px centred paragraph in secondary grey with dark
emphasis.

## 4. Measured responsive geometry
| | 1440 | 1024 | 768 | 390 |
|---|---|---|---|---|
| Headline | 80/84 w600 −1.2 px | 64/68 | 64/68 | 48/52, 2 lines |
| Headline → media | 50 | 50 | 50 | 40 |
| Media band | 1440×598 (video centred at native width on wider screens) | 1024×425 | 768×318 | 390×278 frame, **632 px-wide asset centred & cropped** |
| Control | 36 px, right edge 20 px inside media | same | same | same |
| Paragraph | 840 px, 21/29 w600 | 597 px | 448 px | content width (341) |

Media aspect ≈ 2.4:1 desktop; small uses a dedicated ≈ 2.27:1 asset wider than the viewport (crop, not shrink).

## 5. Content architecture
`information: { headline, paragraph (rich: emphasis runs), composition: { video: {large, medium, small}, poster,
endFrame, altText }, controlLabels: { play, pause } }`.

## 6. Media requirements
- One video per breakpoint containing all three subjects in a single choreographed loop (8 s reference; any seamless
  length 6–12 s acceptable) — not three separate players.
- Small asset composed wider than the viewport so flanking subjects crop at the edges (verified reference behaviour).
- Temporary: Blender-rendered three-object turntable composition (tool verified, `docs/CAPABILITIES.md`), seamless loop,
  white background matching the surface. Subject matter placeholder until the user decides (e.g. three objects
  representing design / technology / entrepreneurship). Poster + end frame exported from the same render.

## 7. Observable interaction behaviour
- Plays when ≈ 100 px of the section is in view; loops seamlessly; pauses offscreen; resumes on return.
- Control toggles play/pause; **manual pause persists** across leave/return (verified in reference).
- Text reveals (fade/translate) on first entry — subtle, once.

## 8. Technical implementation approach
Native `<video muted playsinline loop>` + `<picture>` poster; `IntersectionObserver` for visibility; shared tiny
media-lifecycle utility (visibility + manual-pause preference) — the only shared media helper, extracted because
Hero, Information, History, Side Quests and Projects all need the identical rule. No animation library.

## 9. Section-specific accessibility
Control is a `<button>` with "Pause/Play animation" names; composition has a text alternative describing the three
subjects; reduced motion: show end frame, no autoplay, control still available to play.

## 10. Acceptance criteria
Geometry per §4 at each viewport (±2 px); loop has no visible seam; manual pause preserved after leave/return;
no autoplay under reduced motion; poster visible on video failure (no blank band).

## 11. Required QA evidence
Frame strip (1 fps) of our loop vs `_captures/information/1440x900-playback-*.jpg`; side-by-side at all 8 viewports;
pause-persistence trace JSON; reduced-motion and blocked-video screenshots.

## 12. Unresolved assumptions
Subject matter and copy (user); whether the three subjects are products, portraits or artefacts; loop length.


## Stage 21 amendment (D-037, user-directed)
Phones use a dedicated square render (INFO-VID-02, `objects-square`, 900 × 900) shown at `min(100vw, 520px)` square, without the edge mask. The three objects are arranged in depth with a longer lens so none is cropped.
