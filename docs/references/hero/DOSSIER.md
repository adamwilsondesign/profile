# Reference dossier — 01 Hero

| | |
|---|---|
| Reference | https://www.apple.com/apple-vision-pro/ |
| Exact section | "Entertainment — The ultimate theater. Wherever you are." `section.section-experiences > div.subsection-entertainment.portal-layout` (first subsection of the Experiences section, ≈ docY 4275 at 1440×900) |
| Scope for the homepage | Headline lockup + pinned video ("portal") + release. The drawer gallery that follows on Apple's page (5 cards, paddle nav) is **out of scope** |
| Captured | 2026-12-08, Chromium headless, zoom 100 %, DPR 1, all 8 viewports + breakpoint probes (734/735/1068/1069) |
| Data | `data/<viewport>.json`, `data/followup-breakpoints.json`, generated `MEASUREMENTS.md` |
| Screenshots (local only) | `_captures/hero/<vp>-01-top.jpg`, `-02…-04-step.jpg` (0.75 vh steps), `1440x900-00-element.jpg`, `390x844-00-element.jpg` |
| Recording | None supplied |

## 1. Visual hierarchy (observed)
Desktop/medium: (1) white display headline centred over (2) a full-bleed cinematic video that fills the viewport below
Apple's 52 px local nav; (3) small circular pause control top-right of the video; (4) attribution link bottom-right;
then after release (5) a single 820 px grey body paragraph on white, left-aligned to the 1260 px content column.
Small: eyebrow + dark headline on a light grey band, then a short 16:10 video strip, then the paragraph. No overlay.

## 2. Measurements — desktop (verified)

| Element | 1920×1080 | 1440×900 | 1280×800 | 1024×768 |
|---|---|---|---|---|
| Eyebrow | 24/28 px w700, +0.216 px, white, centred, box 724 px | same | same | 19/23 w700 |
| Headline | 80/84 px **w700**, −1.2 px, white, centred, 724 px box, 2 lines | same | same | 64/68, −0.576 px, 587 px box |
| Sticky media box | 1920×1028 at vt 52 | 1440×848 at vt 52 | 1280×748 at vt 52 | 1024×716 at vt 52 |
| Video | `object-fit: cover`, source 1800×1100 (`large.mp4`), 14.5 s, loop, muted | same | same | `medium.mp4` 1068×668, cover (overflows to 1145 px wide, centred) |
| Pause button | 38×38 circle, top 21 px / right 21 px inside media (x1861) | x1381 y73 | x1221 | x920 |
| Attribution | 17/25, right-aligned, bottom-right, 80 px from bottom of media | y820 | y720 | y708 |
| Body paragraph | 820 px wide at x470 (content-column left) | x230 w820, 4 lines | x150 | 692 px, SF Pro Text |

Height of the whole subsection (incl. Apple's drawer gallery) 2295 px at 1440. Media box = viewport height − 52 px.

## 3. Measurements — mobile (verified in emulation)

| Element | 768×1024 (touch) | 430×932 | 390×844 | 375×667 |
|---|---|---|---|---|
| Surface | light grey band (`#f5f5f7` visually), dark text | same | same | same |
| Eyebrow | 19/23 w700 `#1d1d1f` | same | same | same |
| Headline | 64/68 | 40/44 w700, 3 lines, 376 px | 40/44, 341 px, 3 lines | 40/44, 4 lines |
| Video box | 768×495 | 430×268 | 390×243 | 375×234 |
| Video | `medium.mp4`, `object-fit: contain` | `small.mp4` 734×458 contain | same | same |
| Pause button | 38×38, inset 21 px top-right | same | same | same |
| Attribution | centred over bottom of video, 2 lines | centred | centred | centred |
| Paragraph | 692 px | 376 px | 341 px | 328 px |

## 4. Scroll geometry (verified, `analyze.py hero 1440x900`)
1440×900, section docTop 4275:
- Headline lockup enters with a **translateY parallax 209 px → 0** between rel −920 and rel −360 (≈ 560 px of
  scroll), eased (non-linear values 197 → 174 → … → 2.5 → 0.19 → 0).
- `.sticky-element` (`position: sticky`) **pins at viewport top 52 px for 607 px of pinned travel** (30-px deep trace; 40-px trace read 560) (= scroll-container 1455 px − media 848 px).
- During the pin the headline scrolls upward *over* the stationary video (foreground scrolls independently).
- At rel +240 the media **releases** and scrolls away at 1:1 with the page; the body paragraph follows directly
  beneath (no gap animation, no fade).
- **Correction (deep capture, `data/deep.json`):** a darkening scrim exists on `.video-wrapper::after` — black,
  opacity 0.5 while the headline is over the media, easing (sine-in) to 0 between ≈ 0.106 and ≈ 0.55–0.57 × media
  height of pinned travel; the attribution fades 1 → 0 over ≈ 60 px around the release. No clip-path or scale.
- The scroll container begins 345 px *above* the headline (negative offset), so the video is already pinned/visible
  behind the headline when the headline reaches mid-viewport.

390×844: **no pin** — all elements scroll 1:1. Same on 768×1024 with touch emulation.

## 5. Playback behaviour (verified)
- Time-based playback (`currentTime` advances ~1 s per second regardless of scroll), 14.5 s, `loop=true`, muted.
- Starts when the media enters the viewport (1440: when media top ≈ 614 px, i.e. ~32 % visible; 390: ≈ 551 px).
- Pauses and **resets to 0** once fully off-screen (rel +1120 at 1440, rel +588 at 390).
- Pause control toggles playback (label "pause Entertainment animation"). Whether a manual pause survives leaving
  and returning was **not tested** for this section (it was for Side Quests and Information — see those dossiers).

## 6. Interaction state diagram
```
[below viewport] --enter--> [playing, headline parallax 209→0] --media top reaches 52px--> [PINNED: headline scrolls over video]
      ^                                                                                         |
      |<--------------------------------- reverse scroll (symmetric, no hysteresis seen) -------|
[offscreen: paused, t=0] <--fully exits-- [RELEASED: scrolls 1:1] <--pin distance consumed (560px @1440)
pause button: playing <-> paused (any state while visible)
```

## 7. Breakpoints (verified with non-touch desktop emulation, `followup-breakpoints.json`)
| Width | Layout |
|---|---|
| ≤ 734 | stacked; 40 px headline dark; video `contain`, `small.mp4`; no sticky |
| 735–1068 | overlay; white 64 px headline; sticky video `cover`, `medium.mp4`; media box height = vh − 48/52 |
| ≥ 1069 | overlay; white 80 px headline; `large.mp4` |
| 768×1024 **with touch + iPadOS UA** | stacked (like small) even though width is "medium" → layout choice is **device-class dependent**, not width-only |

## 8. Technical observations (separate from visuals)
- Pinning is native CSS sticky inside a taller scroll container. No scroll-jacking.
- Parallax on the headline is a JS-driven transform (matrix values update with scroll).
- Media stack: `<picture class="start-frame">` poster + `<video>`; poster fades out once playing (`op0`).
- Video selection is by breakpoint (`small/medium/large.mp4`). 2× assets not checked (DPR 1 capture).

## 9. User-approved adaptations (MASTER-SPEC §3)
Personal logo · configurable headline · cinematic video · independently scrolling foreground · pinned background ·
natural release. These match the observed mechanism (sticky video + headline scrolling over it + 1:1 release).
"Personal logo" has no counterpart in the reference: placement is a design decision (see `sections/01-hero.md`).

## 10. Unverified characteristics
- Exact easing function of the headline parallax (sampled every 40 px).
- Behaviour on real iOS Safari / iPadOS (whether real iPads get the stacked layout).
- Whether the overlay headline colour adapts to video content (only white observed).
- Manual-pause persistence across leave/return for this video.
- 2× / high-DPR media variants.

## 11. Reference changes / discrepancies
No recording to compare against. Note that the master-spec wording "pinned background and natural release" fits the
observed desktop behaviour; on small viewports the reference has **no** pinned background — the homepage spec must
decide whether to follow the reference (no pin on phones) or to keep the adaptation on phones (see spec §4).
