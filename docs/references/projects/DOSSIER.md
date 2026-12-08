# Reference dossier — 05 Projects (showcase + case-study modal)

| | |
|---|---|
| Reference | https://www.apple.com/ca/ipad-pro/ |
| Exact section | "M5. Creator. Accelerator." `section.section-themes > section.subsection-chip` (≈ docY 3575 at 1440), height 1807 px; plus the modal opened by its floating "Learn how M5 powers performance" control (`#aap-chip button`) |
| Captured | 2026-12-08, all 8 viewports; modal open/scroll/close at 1920, 1440, 1024, 768, 390 (`data/followup-modal.json`) |
| Screenshots (local) | `_captures/projects/<vp>-0N-*.jpg`, `-modal-top.jpg`, `-modal-scroll-1…8.jpg`, `-modal-closed.jpg` |
| Recording | None supplied |

## A. Showcase (homepage tile reference)

### Visual hierarchy (observed)
Black surface. (1) Very large product video (iPad rendered at an angle, screen content animating) that bleeds past the
content column → (2) centred display headline in near-white → (3) centred 735 px lead paragraph, grey with white
emphasis → (4) three "touts" (icon + two stats, 48 px numerals) → floating (5) "Learn how M5 powers performance ⊕"
pill, sticky near the viewport bottom while the subsection is on screen.

### Measurements (verified)
| Element | 1440×900 | 390×844 |
|---|---|---|
| Video | 1752×1392 box, centred (x −156), **overflows the 1440 viewport** horizontally (clipped), 5.47 s, **plays once** (`loop=false`) | 438×350, overflow −24 px |
| Hero area | 980×948 (content column of the 12-col grid at 980) | 341×338 |
| Headline | 80/84 w600 −1.2 px `#f5f5f7`, centred, 980 px box; on small it is moved **above** the media | 40/44 −0.8 px, left-aligned, above media |
| Lead paragraph | 735 px (9 of 12 cols) centred, 21/29 w600 `#86868b`, white `<strong>` emphasis | 341 px, 19/27 |
| Touts row | 836 px centred: 72 px icon + stat blocks (48/52 w600 numerals) | stacked, 32/36 numerals |
| Floating pill | 375×56, radius ~28–32, label 17 px w600, trailing 36 px circular blue ⊕ icon; **sticky** at vt 814 (= 30 px above viewport bottom) for 1280 px of scroll; width animates **56 → 375 px** as the section enters and back to 56 as it leaves | 324×56 at vt 758 (= 30 px above bottom), pinned for 1160 px |

## B. Case-study modal ("Learn more" expanded experience)

### Observed sequence
Click pill → page becomes non-scrollable (`html{overflow:hidden}`) → a full-viewport dialog layer appears:
transparent scrim with `backdrop-filter: blur(20px)` over the page → a black content panel rises into place
62 px below the viewport top (58 px on touch) → **the floating pill morphs into a 56 px circular × close button at the
same bottom-centre position** → content scrolls inside the dialog (scrollHeight 6802 px at 1440).

### Measurements (verified)
| Element | 1920 | 1440 | 1024 | 768 (touch) | 390 (touch) |
|---|---|---|---|---|---|
| Panel (`.modal-content-wrapper`) | x260 w**1400** (max) y62, bg #000 | x20 w1400 y62 | x10 w1004 (10 px gutters) | x10 w748 y58 | x8 w375 y58 |
| Panel corner radius | rounded top corners visible in screenshots; computed radius on the wrapper = 0 → radius is on another element, **value unverified** | | | | |
| H2 (repeats section title) | 56/60 w600 −0.28 px `#f5f5f7`, **centred**, 979 px | same | 48/52, 703 px | 48/52 | **32/36, left-aligned** |
| H3 chapter heads | 48/52 w600 | same | 40/44 −0.8 px | 40/44 | 32/36 |
| Lead paragraphs | 21/29 w600 `#86868b` with white emphasis, 653 px column at x312 | same | 634 px | 634 | 19/27, 273 px |
| H4 sub-heads | 28/32 w600 | same | same | same | same |
| Media | near full-panel width images (1416–1420 px at 1440), some animated | | | | |
| Close | 56×56 circle at trigger position (x932 y994 @1920; x692 y814 @1440); on touch bg `rgba(73,73,76,.725)` | | | | |
| Scroll height | 6802 | 6802 | 5859 | 5855 | 5547 |

Content structure inside the modal (Apple): title → hero media → repeating blocks of [H3, lead paragraph(s), media or
data visualisation (bar charts), H4 sub-sections] → ~5 chapters ("Extreme performance by design.", "AI by the power of
M5.", "Graphics at light speed.", "Watch and work in high resolution.", …).

### Modal behaviour (verified)
- `role="dialog"`, `aria-modal`. On open, focus moves to the dialog ("Modal"). Tab cycles within the dialog (11 of
  12 Tab presses stayed inside; one left — trap is near-complete, cause not determined).
- **Escape closes** (1440). **Close button closes** (verified on touch 768/390: scrim opacity 1 → 0 by ≈ 800 ms).
  On desktop my close-button click did not register within 800 ms (selector ambiguity) — desktop button close is
  unverified, Escape is verified.
- After close: page scroll position preserved exactly; focus returns to the trigger pill (`aap-base`).
- Open: panel settles at y62 after ≈ 0.9–1.1 s (sampled at 80 ms). Easing unverified.
- Page underneath is locked during the modal (page scrollY constant while dialog scrolled 0 → 5902).

## Interaction state diagram
```
[section offscreen: pill collapsed 56px or hidden] --section enters--> [pill expands to 375px, sticky 30px above bottom]
[pill visible] --click/Enter--> [OPENING ~1s: scrim blur, panel rises, pill→close] --> [OPEN: dialog scrolls, page locked]
[OPEN] --Esc / × --> [CLOSING ~0.8s] --> [pill visible, scroll restored, focus on pill]
```

## Responsive differences
Large: headline below media, centred; small: headline above media, left-aligned; modal headline centred (large) →
left (small); modal gutters 20 → 10 → 8 px; close button gains a dark translucent fill on touch.

## User-approved adaptations
Exactly four project showcases arranged **full width, half, half, full width** — **no reference exists for the half-
width tile**: every iPad Pro theme subsection is a full-width stacked block (9 subsections measured, all 1440 wide).
Each showcase opens the **same reusable, independently scrolling editorial case-study modal** — matches the
reference mechanism (one dialog component, content per trigger).

## Unverified
- Panel corner radius value; open/close easing curves; whether the panel slides or scales in.
- Desktop close-button timing (Escape verified instead).
- One Tab-escape from the focus trap.
- The half-width tile geometry (no reference — must be designed).

## Discrepancies
None against a recording (none supplied).
