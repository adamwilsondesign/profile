# 01 — Hero · canonical specification

> **Amended by D-042:** the logo is the user's brush signature in brand white (300 / 240 / 200 px wide); it docks
> into the nav in brand charcoal (104 / 92 px). Headline in Inter Tight 760 with an orange full stop.
>
> **Amended by D-043:** the headline fades out (0.2 s; back in 0.3 s) when its top crosses the film's top edge, the
> same line and rule as the logo hand-off, so it never scrolls on over the paper strip under the nav. Grain and a
> print grade over the film.
>
> **Amended by D-044:** the signature is set at poster scale (min(600px, 46vw); 420 tablet; 300 phone) and crosses
> the headline's first line (headline margin −54 / −38 / −20 px, brush above type). Headline 800, −0.05em,
> 120/108 (84/76, 40/37). Lockup top 0.29 × media height (0.16 phones). A typewriter running line sits on a hairline
> 26 px above the film's foot (`hero.running`, TEMPORARY wording from the body copy).

Status: **Specification ready** · Reference: Apple Vision Pro "Entertainment" (`references/hero/DOSSIER.md`)

## 1. Objective
Open the site with a cinematic, full-bleed moving image that holds still while a large personal headline scrolls over
it, then releases naturally into the page — the Vision Pro "Entertainment" portal mechanism, carrying Adam Wilson's
identity.

## 2. User-approved adaptations (authority 1)
- Personal logo (no reference counterpart).
- Configurable headline (content field, not hard-coded).
- Cinematic video.
- Independently scrolling foreground over a pinned background.
- Natural release (media scrolls away 1:1 after the pin).

## 3. Verified reference composition (authority 3)
Desktop/medium: white display headline (with eyebrow) scrolls over a sticky, viewport-filling `cover` video; 38 px
circular pause control top-right inside the media; small attribution link bottom-right; release onto a white surface
followed by an 820 px grey paragraph aligned to the content column. Small: stacked — eyebrow + dark headline on a
light-grey band, then a 16:10 video strip with `contain`, then the paragraph; no pin.

## 4. Measured responsive geometry
| | ≥ 1069 | 735–1068 | ≤ 734 (and touch tablets) |
|---|---|---|---|
| Headline | 80/84, −1.2 px, white, centred, ≈ 724 px box | 64/68, −0.576 px | 40/44, dark, centred |
| Eyebrow | 24/28 w700 | 19/23 w700 | 19/23 w700 |
| Media | sticky, `100vh − nav` tall, full width, `cover` | same | in-flow, full width, 16:10 (390×243), `contain` |
| Pin travel | 607 px at 1440×900 (scroll-container = media + 607 px; 697 @1080, 521 @768) | proportional | none |
| Headline entry | translateY 209 → 0 over ≈ 560 px before pin | same | none |
| Pause control | 38×38, inset 21 px top/right | same | same |
| Body paragraph | 820 px, left of content column | 692 px | content width |

Pin offset: Apple pins at 52 px because of its local nav. **This site has no menu yet** → pin at
`top: var(--nav-height, 0px)`; when the menu is designed, only the variable changes.

## 5. Content architecture
`hero: { logo (SVG), eyebrow? (string), headline (string, manual line breaks allowed), body? (string),
video: { desktop, medium, small, poster }, attribution? }`. All fields replaceable without code changes.

## 6. Media requirements
- Three encodes like the reference: large ≈ 1800×1100, medium ≈ 1068×668, small ≈ 734×458; H.264 MP4 (+ optional
  VP9/AV1), muted, loop, ≤ 15 s, poster (start frame) per size.
- Art direction: dark, cinematic, low-detail upper half so white type stays AA-legible; subject mass in the lower
  centre (as in reference).
- Temporary source: see ASSET-MANIFEST planned table (Adobe Stock video with approval, user footage, or a Blender
  render). Not decorative gradients, not a static image.
- Loading priority: poster is the LCP candidate (`fetchpriority="high"`); video starts after first paint.

## 7. Observable interaction behaviour
1. On load: headline lockup visible; video poster then playback (time-based, loops).
2. Scroll down: headline rises over the video with eased parallax (209 → 0) and continues upward while the video is
   pinned.
3. After ≈ 560 px (1440×900) the video releases and scrolls away 1:1; paragraph follows.
4. Reverse scroll is exactly symmetric.
5. Video pauses when fully offscreen and resumes on return unless the user paused it (manual pause preserved —
   MASTER-SPEC §11).
6. Logo: see §12 decision H-2.

## 8. Technical implementation approach
CSS `position: sticky` inside a tall wrapper; headline parallax via one `requestAnimationFrame`-throttled scroll
reader writing `transform` only (or CSS scroll-driven animations where supported, with the JS path as fallback);
`IntersectionObserver` for play/pause; no scroll library. Breakpoint switch via media queries; touch-tablet stacked
mode via `(hover: none) and (pointer: coarse)` combined with width ≤ 1068 — to be confirmed against real iPad
behaviour.

## 9. Section-specific accessibility
`<h1>` is the headline (homepage's only h1). Pause button with accessible name; video `aria-hidden` (decorative) or
labelled if meaningful. Reduced motion: no parallax, poster frame only, pin retained (pinning is not motion).
Overlay text contrast ≥ 4.5:1 against every poster/frame region it crosses.

## 10. Acceptance criteria
- At 1440×900 pin begins when media top reaches the pin offset and lasts 607 ± 30 px (scaled 67.4 vh); headline translate 209 → 0
  over the preceding ≈ 560 px.
- Typography per §4 at 1920/1440/1280/1024; stacked layout at ≤ 734.
- No jank: transform-only updates; no layout shift on video start (poster reserves space).
- Pause persists across leave/return. Reverse scroll restores identical states.

## 11. Required QA evidence
Side-by-side + overlay screenshots vs `_captures/hero/` at all 8 viewports; scroll-trace JSON of our implementation
produced with the same harness and compared to `data/1440x900.json` / `390x844.json`; reduced-motion and video-
failure screenshots.

## 12. Unresolved assumptions / open decisions
- **H-1 Small-viewport behaviour.** The adaptation says "pinned background"; the reference does **not** pin on
  ≤ 734 px or touch tablets. Default until the user decides: follow the reference (stacked, no pin) on small
  viewports. Alternative: a phone-specific pinned portrait crop (needs dedicated 9:16 media).
- **H-2 Logo placement** (no reference): proposed default — logo as the eyebrow position above the headline (where
  Apple places "Entertainment"); alternative top-left mark. Needs user approval with mock-ups.
- Real iPad behaviour, parallax easing curve (sampled only).

**Motion (D-034, `references/ipad-pro/MOTION.md`):** on first load at the top of the page, the lockup appears when the film is ready (≤ 1.2 s, or on first scroll) and the headline fades in `opacity 1.8s ease-in .25s`. Opacity only; the pin engine owns position. Off under reduced motion.


## Stage 19 amendment (D-035, user-directed)
The body paragraph uses the Information intro style: an 840 px left-aligned block, 21/29 w600 `#6e6e73`, with
white `**emphasis**`. The NASA attribution link is no longer rendered; the credit is in ASSET-MANIFEST HERO-VID-01.


## Stage 20 amendment (D-036, user-directed)
The pinned film is a 28 px rounded tile on the content column, inset 20 px from the top and bottom of the viewport, on the white canvas. On small screens it is a rounded tile with the same 1.603 aspect. The headline and lockup are weight 600.


## Stage 21 amendment (D-037, user-directed)
Supersedes H-1. On phones (≤ 734) and touch tablets in portrait, the film is a pinned portrait tile at `100svh` (HERO-VID-02, `aurora-portrait`), 12 px tile gap on phones and 20 px on tablets. The lockup sits on the film at 17 % of its height (34 % on touch landscape), with the desktop scrim fade. Headline 40/44 on phones, 64/68 on touch tablets; logo 19/23. The track is `100svh + 44svh`. The media toggle moves to the bottom right with a 56 px hit area.
