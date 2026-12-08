# Reference dossier — 04 History

| | |
|---|---|
| Reference | https://www.apple.com/ca/apple-watch-ultra-4/ |
| Exact section | "Take a closer look." `section.section-product-viewer.theme-dark.background-alt` (≈ docY 2092 at 1440×900), height 1148 px at 1440 |
| Captured | 2026-12-08, all 8 viewports; all 7 chapters opened at 1440, 1024, 390; mobile/tablet follow-up (`data/followup-mobile-chapters.json`) |
| Screenshots (local) | `_captures/history/<vp>-chapter-N.jpg`, `-after-close.jpg`, `390x844-fu-*.jpg`, `768x1024-fu-*.jpg` |
| Recording | None supplied |

## 1. Visual hierarchy (observed)
Dark section. (1) Left-aligned section header on a dark-grey band → (2) a 760 px-tall black stage: product image
right/centre, a vertical list of **seven** pill buttons on the left (each "⊕ Label", the first with a colour-swatch
icon) → on selection (3) the chosen pill expands in place into a text card, the stage media changes to that chapter's
image/video, up/down chevrons appear at the far left and a × close button at top-right.

Apple chapters (7): Finishes · Battery life and fast charging · Health Sensing System · Durability · Water and dust
resistance · Action button · Make it yours. Media per chapter: image, image, **video**, image, image, **video**, image.

## 2. Measurements — desktop (verified)

| Element | 1440×900 | 1024×768 |
|---|---|---|
| Header | 48/52 w600 `#f5f5f7`, x90 (content column), 144 px below section top | 40/44, x64 |
| Stage (`.product-viewer-component`) | 1440×760, starts 244 px below section top | 1024×… |
| Pill (closed) | height **56**, radius **28**, bg `rgba(42,42,45,0.72)`, width = content (150–315 px), label 17/21 w600 −0.374 px `#f5f5f7`, padding-left 14 px | same pill metrics |
| Pill gap | **12 px** (68 px pitch) | 12 px |
| List position | x90; vertically centred in stage (top y≈392 with 7 closed pills, list height 464) | x64 |
| Open card | width **423 px** (1440) / 374 px (1024), height 156–231 px depending on copy, same radius/bg; body 17 px, bold lead-in, optional colour swatches row | |
| List re-centring | When a chapter opens, all pills shift so the list stays vertically centred (e.g. chapter 7 open: first pill moves from y342 to y298) | same |
| Up/down chevrons | at x≈45 (left gutter), vertical pair, prev disabled on chapter 1 | 44×44 at x2 |
| Close × | top-right of stage (x1402, y≈282 @1440) | 44×44 at x964 |

## 3. Measurements — mobile (verified for chapters 1–2, emulated)

| Element | 390×844 | 768×1024 (touch) |
|---|---|---|
| Header | 32/36 w600, x24.4 | 40/44 |
| Stage | 390×640 | 768×720 |
| Landing | pills in **one horizontal row** at the bottom of the stage (y624 within viewport at that scroll), natural widths 146–279 px, 12 px gap; row scrolls horizontally (`scrollWidth` 1504, **no snap**) | vertical list at x48 like desktop |
| Pill label | 14/18 w600 | 17/21 |
| Open state | pills replaced by a **centred card carousel**: card 310 px wide (x40), 10 px gap, height 128–155 px; neighbouring cards peek; 40×88 px prev/next paddles on the card edges | card 374 px wide; 44 px chevrons at left; close 44 px top-right |
| Close × | 36×36, top-right (x334, y200) | 44×44 (x708) |
| Next on last chapter | — (not reached in run) | **disabled** (finite) |
| Close → landing | pill row stays scrolled to the last open chapter | list restored |

## 4. Interaction state diagram
```
[LANDING: 7 closed pills + hero image]
   --tap/click pill N--> [OPEN N: pill N expands to card, media N shown, chevrons + close visible]
[OPEN N] --next--> [OPEN N+1]   (N=7: next disabled — finite, no wrap)
[OPEN N] --prev--> [OPEN N-1]   (N=1: prev disabled)
[OPEN N] --click another pill--> [OPEN M]
[OPEN N] --close ×--> [LANDING]
[OPEN N] --Escape--> no change observed (1024; Escape did NOT close)
keyboard: pills are <button>s; Enter on focused pill opens it (verified 1024)
```
Expansion timing: at 250 ms after click the item is mid-transition; settled by ≤ 1.65 s (sampling limit). Exact
duration/easing unverified.

## 5. Scroll geometry
- Desktop 1440: nothing pins (header, stage and controls all scroll 1:1). The section is a normal-flow block.
- 390: the control row is **sticky** within the stage — pinned at viewport y540 for 320 px of scroll (rel −364..−44),
  so the pills stay reachable while the stage scrolls into view.

## 6. Media
- Per-chapter media are independent elements (images and videos), each centred/positioned in the stage with its own
  crop ("pin-center", "pin-right"); videos have their own small play/pause buttons.
- Chapter 1 media switches between colour variants via the swatches (Black / Natural).

## 7. Technical observations
- Expanding pills are implemented as a background span that changes size + content mask (transform/size
  transitions); separate accessibility containers per item.
- Landing image is a separate `product-viewer-landing-fallback`.

## 8. User-approved adaptations
**Exactly seven** interactive career chapters (matches the reference count) · expanding navigation · independently
configurable media · contextual controls · distinct mobile behaviour (the reference's mobile model is genuinely
different: horizontal pill row → card carousel).

## 9. Unverified
- Mobile chapters 3–7 (advance mechanism verified 1→2; follow-up script mis-targeted later paddles).
- Exact transition durations and easing; media cross-fade timing.
- Swipe gestures on the open mobile carousel (only button navigation tested).
- Whether Escape closes on desktop 1440 (tested only at 1024: it did not).
- Whether the stage pins at any desktop size (not at 1440 or 1024).

## 10. Discrepancies
None against a recording (none supplied).
