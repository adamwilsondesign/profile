# iPad Pro page — motion language, and how ours compares (Stage 18)

User-directed reference (2026-12-08): *"review the timing, fidelity, structure, and prevalence of the UI animations,
animate-in, animate-out, micro interactions and everything else against what Apple is doing here:
https://www.apple.com/ipad-pro/"*. Decision: D-034. This document is the evidence. Every number traces to a file in
`data/` or in `docs/qa/motion-polish/`. Values marked *estimated* or *unverified* are labelled where they appear.

## Method
| Instrument | What it records | Output |
|---|---|---|
| `tools/reference-capture/motion-inventory.js` | Scrolls the page down and back up at reading pace (100 px wheel notch every 90 ms), then hovers and presses up to 60 distinct controls. Init-script instrumentation records `transitionrun`, `animationstart`, `Element.animate`, class and inline-style mutations, and media `play` events, each with element, section and viewport position. | `data/motion-inventory-1440x900.json` |
| `tools/reference-capture/visible-motion.js` | Mechanism-independent: samples the *computed* opacity, translate, scale, clip and filter of every heading, paragraph, media element, card and control at every 50 px of scroll. An element is "moving" if its rendered state changes while it is on screen. | `data/visible-motion-1440x900.json` |
| Frame tracer (same technique as `tools/qa/motion-polish.js`) | Per-`requestAnimationFrame` trace of the floating "pass" (AAP) entrance and exit in two sections: rise, circle scale, visible width, icon scale, label opacity and hint ring. | `data/aap-choreography-1440x900.json` |

The same instruments were run on our build before and after the changes:
`docs/references/our-site/data/{motion-inventory,visible-motion}-1440x900{-before,}.json`.

**Limits.** Measured at 1440×900 in Playwright Chromium only. Apple's mobile behaviour was not captured. Easings are
exact where Apple declares them in CSS, and are fitted from frame samples where Apple drives motion from script (the
pass). Hover colours were not measured. No Apple screenshots or media are committed. The committed inventory files were
captured before a parser fix, so their `ease` fields are cut at the first comma inside `cubic-bezier(…)`. The easings
quoted below were read directly with `getComputedStyle` and are exact.

## 1. Apple's motion language (measured)
**The headline finding is restraint.** Of 1121 text and media elements sampled while scrolling, only **7** move on
screen. Apple does not fade in body copy, paragraphs or cards. Motion is spent on five things:

| Pattern | Measured | Where |
|---|---|---|
| **Section-header entrance** | `transform .5s cubic-bezier(0,0,.5,1)`, `opacity .5s` (same curve), and `visibility`. From `translateY(25px)`, opacity 0. Fires when the header's top reaches ≈ 0.75–0.84 of the viewport. Re-hides once it is scrolled back off the bottom (top ≈ 0.92–1.01 vh), so it replays on the next pass. | Section headlines only |
| **Hero intro** | Eyebrow appears in one step once the film is ready (≈ 2.37 s after load on our connection). Headline: `opacity 1.8s ease-in .25s`, `transform 1.8s ease-out .25s`. | Hero |
| **Media** | Every section film plays **once** (`loop = false`), starting when it is ≈ 0.4–0.8 vh into the viewport. After `ended`, an end-frame picture fades in, `opacity .4s ease-out`. | All films |
| **Floating pass (AAP)** | A choreographed entrance and exit, identical in the two sections traced. t = 0 is the trigger. **Enter:** rise 86 → 0 px, overshooting to −2.4 px at ≈ 400 ms and settled by ≈ 780 ms. The circle scales 0.01 → 1.027 → 1 on the same curve. A hint ring grows to ≈ 1.74× and is gone by ≈ 750 ms. The icon pops 0 → 1.027 → 1 between ≈ 660 and 950 ms. The circle widens 56 → ≈ 384 (overshoot) → 375 px between ≈ 870 and 1450 ms. The label fades in linearly between ≈ 1170 and 1470 ms. **Exit:** the label goes first, the width collapses to 56 px in ≈ 150 ms, then the circle scales 1 → 0.01 over ≈ 450 ms with an ease-in shape. It does not drop back down. | Product sections |
| **Micro-interactions** | Paddles: `background, color, opacity .1s linear`, disabled opacity 0.36. Play/pause: `background-color .1s linear`. Pass: `background-color .25s linear`. Dot nav: `min-width .4s cubic-bezier(.33,0,.67,1)` with `background-color .25s linear`. Modal-trigger cards: hover `scale(1.016)` over `.3s cubic-bezier(0,0,.5,1)`. **Blue buttons and text links are instant** (`transition: all 0s`). | All controls |

Also observed but content-specific (§3): a scroll-linked image fan-in (±180 px, opacity 0 → 1, between ≈ 0.77 and
0.04 vh, smoothed); a colour-picker pop (scale 0.5 → 1.07 → 1); a 3 s linear gradient sweep across a stat headline;
and the local nav background at 0.24 s. These easings are *unverified*.

## 2. Gap matrix: Apple vs ours
| Pattern | Apple | Ours before | Ours after (measured, `docs/qa/motion-polish/after.json`) |
|---|---|---|---|
| Header entrance | 25 px, 0.5 s `(0,0,.5,1)`, trigger ≈ 0.8 vh, replays | Information only (its own dossier values: 24 px, 0.9 s). No other section had an entrance. | History, Side Quests, My Book, Leadership, Closing. Trigger **0.84 vh**, 25 px → 0, settled **457–496 ms**, re-arms only when fully below the viewport (12/12 checks). Information keeps its dossier values. |
| Leadership cards | Dossier: "cards fade/translate in on first reveal" | Never implemented | Same entrance, staggered 80 ms (*stagger provisional*). Card 3 settles at **643 ms** after its 160 ms delay. |
| Hero intro | 1.8 s ease-in after 0.25 s, once the film is ready | Static | Lockup appears when the film is ready (or after 1.2 s, or on first scroll). Headline fades in: trigger → fully visible **2.05 s** (Apple 0.25 + 1.8 s). Only at the top of the page. |
| Pass entrance | §1 | Generic 0.6 s clip-path morph, and the circle was always visible | Same choreography. Against Apple's trace at every 100 ms: rise within **0.36 px**, circle scale within **0.004**, icon pop within **0.005**, label within **0.01**, circle → pill progress within **0.026**. Width overshoot +6 px on a 287 px pill (Apple +9 on 375; 2.1 % vs 2.4 %). |
| Pass exit | Label → width → scale, ≈ 0.6 s | 0.6 s morph back to a visible circle | Same order. Gone at **624 ms**. A collapsed pass takes no pointer events. Keyboard focus always brings it in. |
| Side Quests controls | Same pass entrance and exit | Static, always visible | The pill and play button enter on the pass spring (overshoot −2.4 px, settled **804 ms**) when the gallery is in view, and leave when it is not. Focus keeps them in. |
| Control hover timing | 0.1 s linear (paddles, play/pause), 0.25 s linear (pass, dots) | 0 of 13 control kinds fired a hover transition (hover rules snapped) | Paddles, close buttons and media toggles at 0.1 s linear. Pass and dots at 0.25 s linear. Dot width at 0.4 s `(.33,0,.67,1)`. Dark media toggles gained a hover fill (*tint value provisional*). Blue CTAs stay instant, as Apple's do. |
| Prevalence (elements that move on screen while scrolling) | 7 | **2** | **18**. Section headers, Leadership cards, closing copy and dots. Body copy is still not animated, as on Apple. |

## 3. Not applied, and why
- **Card hover scale (1.016).** Apple applies it only to whole-card modal triggers. Our tiles and cards are not
  whole-card click targets, so a scale would advertise an action that is not there.
- **Hint ring around the pass.** A one-off attention ring. Skipped to keep the CTA quiet. It can be added if wanted.
- **Scroll-linked image fan-in, colour-picker pop, stat gradient sweep.** These are tied to Apple's content
  (product colours, spec numbers). There is no equivalent content on our page, and inventing some would break the
  "no invented content" rule.
- **Play-once films with end-frame fade.** Our Information film loops per its own dossier (MASTER-SPEC §4 authority order:
  the section reference wins). Projects already plays once.
- **`visibility` in the header reveal.** Apple hides unrevealed headers from assistive technology as well. Ours use
  opacity and transform only, so screen-reader and find-in-page users never meet a hidden heading.
- **Hero headline transform.** Apple's headline also rises with `transform 1.8s ease-out`. Our hero lockup is driven
  by the pinned-scroll engine (`hero.ts`; `docs/references/hero/DOSSIER.md`), so only opacity is animated, to keep one engine in
  charge of position.

## 4. Reduced motion
With `prefers-reduced-motion: reduce`: no header entrances (content is visible immediately), no hero intro, and no pass
choreography. The project CTA shows as a static circle that expands without animation, and the Side Quests controls
stay put. Verified in `motion-polish.js` (all headers at opacity 1, pass `translate: none`).
