# Stage 08 — Information · QA evidence

Status: **Interaction QA passed — awaiting user approval.** Reference: Apple HomeView "Delights up the house."
(`docs/references/information/DOSSIER.md`). No recording supplied (D-002).

## Implementation
`src/sections/information/` — `<section id="information">` after the Logo strip: centred headline, one full-bleed
media block holding a looping 8 s video centred at its native width (max 1440 px), a small light pause/play control
20 px below the media's right edge, and a narrow centred paragraph with darker emphasis runs. Content:
`src/content/site.ts → information`. Playback uses the shared inline-video controller (`src/lib/inline-video.ts`):
it starts when ≈ 100 px of the media is in view, suspends offscreen, a manual pause persists across leaving and
returning, reduced motion shows the poster with no autoplay, and failed media hides the control. Breakpoint sources
are large 1440×606 / medium 1066×448 / small 632×286 (a centred crop, so the small layout overflows and crops like
the reference instead of scaling down).

**Temporary media (INFO-VID-01):** an original Blender/Cycles render of three crafted objects — a knit speaker, a
glazed vase and a walnut pepper mill — that trade places on an elliptical carousel (3 × [hold 1.4 s + move 1.25 s]).
The motion is a seamless 8 s loop. Scene and assembly scripts: `tools/media/information/`.

## Results (`docs/qa/information/qa.json`)
| Check | Reference | Ours |
|---|---|---|
| Headline | 80/84 w600 (≥ 1069) · 64/68 (1024, 768) · 48/52 two lines (390, 375) | 80/84 · 64/68 · 48/52 (three lines with our copy) |
| Headline → media | 50 px (40 small) | 50 (1440: headline 96–180, stage 230) · 40 small |
| Media block | full-bleed 1920×598 with the video centred at 1440 (240–1680); 1440×598; 1024×425; 768×318; 390×278 | **1920×598, video 240–1680**; 1440×598; 1024×425; 768×319; 390×278 |
| Small crop | 632×285 video, centred, overflowing | 632×285 at x−121 (390), x−128 (375), x−101 (430); no page overflow |
| Pause control | 36 px circle, 20 px inside the video's right edge, 20 px below the media: x1624 (1920), x1384 (1440), x968, x712, x334, x319 | **x1624, x1384, x968, x712, x334, x319**, 20 px below the media |
| Paragraph | 840 px centred, 21/29 w600 `#6e6e73`; 597 (1024); 448 (768); full content width small | 840 / 597 / 448 / 341 (390), 21/29 w600 `#6e6e73` |
| Playback start | ≈ 100 px of the section into view | paused with 60 px in view, playing with 140 px in view |
| Manual pause | persists after leaving 2500 px and returning; resumes from the paused frame | paused at 2.24 s → still paused at 2.24 s after leave/return → resumes forward |
| Offscreen | suspends, resumes on return | paused offscreen, playing on return |
| Loop | seamless (no visible jump) | currentTime wraps 7.67 → 0.06 with no stall; seam frame difference (PSNR 28.4 dB) is smaller than any moving-frame step (15–23 dB) |
| Reduced motion | unverified on reference | poster frame, no autoplay, control shows "play" |
| Failed media | — | `data-media-failed`, control hidden, poster area stays |
| Page horizontal overflow | — | 0 at all 8 viewports (`docs/qa/overflow.json`) |

## Fixes made during QA
1. **Composition spread** — the first render put the three subjects in the middle half of the frame, while the
   reference's row spans ≈ 94 % of the width. The carousel was changed to an ellipse (horizontal radius 2.2, depth
   unchanged) and re-rendered; the subjects now span ≈ 14–93 % at 1440, and the small crop cuts the flanking subjects
   at the screen edges as the reference does.
2. **1920 layout** — the media block was 1440 px wide and left-aligned (aspect-ratio + max-height shrank its width).
   It is now full-bleed with the video centred, matching the reference.
3. **Small viewports** — the global `max-width: 100%` reset scaled the 632 px video down to the viewport; it now keeps
   its width and crops.
4. Odd encode heights (605 / 285) are not encodable in H.264 4:2:0 → encoded at 606 / 286. The element keeps the
   reference aspect, and `object-fit: cover` absorbs the 1 px difference.

## Evidence
- Screenshots: `docs/qa/information/<vp>.jpg` (8 viewports), animation states `1440x900-t{0,2.2,4.8,7.3}.jpg` and
  `390x844-t*.jpg`, `1440x900-reduced-motion.jpg`, `1440x900-failed-media.jpg`.
- Recordings: `docs/qa/recordings/information-1440-scroll-play-pause.mp4` (scroll in → full loop → pause → leave and
  return while paused → resume), `information-390-scroll.mp4`.
- Reference comparison: `docs/qa/_compare/information-{1440,390}.jpg` (gitignored, D-021).

## Discrepancies / open items
1. **Subject matter is a temporary stand-in.** The reference shows three screens whose content changes; ours shows
   three physical objects with no screen content. Final subject matter and copy are yours to decide (dossier §7).
2. Our subjects sit slightly lower in the frame than the reference's devices, and cast softer, longer floor
   shadows (art direction of the temporary render).
3. Copy reveal timing (the reference fades the copy in) is implemented as a one-time fade/translate. The
   reference's timing is unmeasured.
4. The paragraph is 3 lines at 1440 against the reference's 4 because the placeholder copy is shorter.
