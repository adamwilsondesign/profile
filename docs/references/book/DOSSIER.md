# Reference dossier — 07 My Book

| | |
|---|---|
| Reference | https://www.apple.com/ca/iphone-duo/ |
| Exact section | "Versatility — Reimagined iOS. Anything's posable." First block of `section#versatility` (`.media-type-layout`, ≈ docY 6719 at 1440×900). The same Apple section continues with "Whatever shape your day takes." → see Leadership dossier |
| Captured | 2026-12-08, all 8 viewports; clean playback test at 1440 and 390 (`data/followup-playback.json`) |
| Screenshots (local) | `_captures/book/<vp>-01-top.jpg`, `-0N-step.jpg`, `-hold-N.jpg` |
| Recording | None supplied |

## 1. Visual hierarchy (observed)
White surface, centred stack: (1) small eyebrow "Versatility" → (2) two-line display headline → (3) a large centred
media frame (≈ 10 of 12 columns) showing the photorealistic product animating from one pose to another → (4) narrow
centred paragraph, secondary grey with one dark emphasised phrase. No visible control.

## 2. Measurements (verified)

| Element | 1440×900 | 1024×768 | 768×1024 (touch) | 390×844 |
|---|---|---|---|---|
| Eyebrow | 21/21 w600 +0.231 px `#1d1d1f`, centred (y128 from section top) | 21/21 | 21/21 | 19/23 |
| Headline | 80/84 w600 −1.2 px, 667 px, 2 lines | 64/68, 541 px | 64/68 | 40/44, 284 px, 4 lines |
| Media frame | **1050×655** centred (x195) | 896×617 (full content width) | 672×465 | 341×252 |
| Video asset | 1050×648, **3.67 s, loop=false**, muted | 934×636 | 934×636 | 480×344 |
| Paragraph | 840 px centred, 21/29 **w400** +0.231 px `#6e6e73`, dark `<strong>` run | 747 px | 560 px | 341 px, 19/27 |
| Section block height | 1009 px (first block only) | — | — | — |

## 3. Animation behaviour (verified — important)
- The media is a **time-based, play-once video**, not a scroll-controlled sequence:
  - 390×844: playback starts when the media top reaches ≈ 547 px (≈ 35 % into the viewport), runs 3.67 s to the
    end, then the video resets to `currentTime 0` behind its end-frame image.
  - It **does not replay** on scrolling away (2.5 vh) and back, and `currentTime` does **not track scroll** in either
    direction.
  - 1440×900: played on the first pass (`currentTime 1.88`, `paused=false` observed at section top); in a second clean
    run it did not start. Desktop trigger conditions are therefore **not fully determined**.
- No play/pause/replay control was found on this media (the container advertises `with-media-ui-button` but no
  button rendered in any capture).
- Start frame and end frame are separate `<picture>` elements; a separate still (`versatility-hero`) is the fallback.

## 4. Scroll geometry
No pinning, no sticky elements, no extended scroll distance: every element scrolls 1:1 (trace 1440 and 390). The
block is ≈ 1009 px tall at 1440 — roughly one viewport plus.

## 5. Interaction state diagram
```
[below fold, start frame] --media ≈35% visible--> [PLAYING once 3.67s] --> [END FRAME (static)]
[END FRAME] --scroll away / back--> [END FRAME]   (no replay in-session)
```

## 6. Responsive differences
Medium/large: wide landscape frame (≈ 1.6:1); small: frame 341×252 (≈ 1.35:1) with a dedicated small asset;
headline wraps to four lines on 390.

## 7. User-approved adaptations (vs reference)
Photorealistic **book** showcase · **reversible scroll-controlled page turns** · final cover reveal · supporting
paragraph · publisher-facing CTA.

**Conflict:** the reference media is time-based and play-once. "Reversible scroll-controlled page turns" is an
explicit user adaptation (authority 1) and overrides the reference playback model (authority 3). The reference
remains authoritative for composition (eyebrow, headline, centred frame, paragraph), typography and the absence of an
extended pinned scroll distance. The reference has **no CTA** — placement must be designed.

## 8. Unverified
- Desktop playback trigger (played once, then not in a second run).
- Whether a reduced-motion user sees the start or end frame.
- Exact start threshold on desktop.

## 9. Discrepancies
None against a recording (none supplied). Note: any earlier brief describing this reference as "scroll-controlled"
describes the user's adaptation, not the reference.
