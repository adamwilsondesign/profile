# Stage 06 — Hero · QA evidence

Status: **Interaction QA passed — awaiting user approval.** Build: Vite + TypeScript (D-017). Harness:
`tools/qa/hero.js`, `tools/qa/hero-continuity.js`, `tools/qa/record.js` (same viewport matrix, DPR 1, mobile emulation
as the reference harness). Preview: local only (`npm run build && npm run preview`), no deployment.

## Evidence files
| What | File |
|---|---|
| Initial composition, 8 viewports | `docs/qa/hero/<vp>-initial.jpg` |
| Exit states (1920/1440/1024) | `<vp>-exit25.jpg`, `-exit50.jpg`, `-headlineGone.jpg`, `-unobstructed.jpg`, `-release.jpg` |
| Mobile states | `390x844-initial.jpg`, `-video.jpg`, `-release.jpg` |
| Reduced motion / failed media | `1440x900-reduced-motion.jpg`, `1440x900-failed-media.jpg` |
| Full trace down + up, 8 viewports (30 px steps) | `docs/qa/hero/trace.json` |
| Video-time continuity through pin and release | `docs/qa/hero/continuity.json` |
| Recording: down, stop, reverse, pause/resume (1440) | `docs/qa/recordings/hero-1440-down-stop-reverse.mp4` |
| Recording: mobile scroll down/up (390) | `docs/qa/recordings/hero-390-scroll.mp4` |
| Reference vs implementation composites | `docs/qa/_compare/hero-*.jpg` — **local only** (contain Apple captures; gitignored) |

## Geometry comparison (reference `deep.json` vs implementation `trace.json`)
Reference media = viewport − 52 px (Apple local nav); ours = viewport − `--nav-height` (0 until the menu exists, D-006).

| Measure | Reference 1920 / 1440 / 1024 | Implementation 1920 / 1440 / 1024 | Note |
|---|---|---|---|
| Media box | 1028 / 848 / 716 | 1080 / 900 / 768 | +52 (no nav) |
| Pinned travel | 697 / 607 / 521 | 720 / 600 / 510 (±30 sample step) | `67.4vh` |
| Lockup top below media top (at rest) | 436 / 346 / 299 (0.41–0.42 × media) | 441 / 367 / 313 (0.408 × media) | ratio kept |
| Lockup height | 209 / 209 / 170 | 209 / 209 / 172 | logo replaces eyebrow line |
| Headline | 80/84 w700 −1.2 px · 64/68 at 1024 | same metrics, Inter (D-004) | face substituted |
| Darkening scrim | black, 0.5 → 0, starts ≈ 0.106 × media into the pin, clear ≈ 0.55–0.57 × media, sine ease-in | same formula | **newly verified** (video-wrapper `::after`) |
| Attribution | fades 1 → 0 over ≈ 60 px around release | same | |
| Pause control | 38 px, inset 21 / 21, progress ring | 38 px at 21 / 21, ring driven by `currentTime` | |
| Body after media | 80 px gap, 21/29 w600 #86868b, 820 px | same | |
| 768×1024 touch | stacked, video 768×495 | stacked, 768×495 | |
| 390×844 | lockup 110 px below band top, 40/44, video 390×243 contain, body 46 px below | same values | |

Symmetry: for every sampled scroll position the down and up traces are identical (scrim, lockup, media) — 0 mismatches
at all viewports.

## Interaction tests (1440×900 unless noted)
| Test | Result |
|---|---|
| Initial composition (desktop, mobile) | pass — screenshots |
| Slow scroll / stop mid-way / reverse each phase | pass — recording + symmetric trace |
| Rapid wheel input | pass — state consistent with position afterwards |
| Background stationary while pinned (no jump/resize/restart) | pass — media rect constant; `currentTime` monotonic, single source (`continuity.json`) |
| Unobstructed video phase | pass — `unobstructed.jpg` (scrim 0, headline gone, ≈ 90 px of pin left) |
| Release into normal scrolling | pass — media scrolls 1:1 after travel |
| Return to top | pass — identical to initial state |
| Manual pause → leave → return | pass — stays paused; play resumes from same time |
| Offscreen | pause + reset when fully offscreen (reference `pause-on-exit`, `reset-on-exit`) |
| Reduced motion | pass — no autoplay, poster, control still plays on demand |
| Failed media | pass — poster remains, control hidden, `data-media-failed` set |

## Discrepancies / open items
1. **Typeface** — Inter Variable (opsz) substitutes SF Pro; line breaks are authored, widths differ by a few px (D-004).
2. **Entry parallax** — the reference headline enters with translateY 209 → 0 *before* the pin because its section is
   mid-page. Our hero starts the page already at the resting pose, so that phase is not reachable; nothing is invented.
3. **Small-viewport pin (H-1)** — follows the reference (stacked, no pin) pending your decision.
4. **Logo** — a temporary monogram + wordmark in the eyebrow position (H-2 default). Replace `public/brand/`.
5. **Video** — temporary NASA public-domain footage; source 1920×1012 (the reference's large asset is 1800×1100).
6. Real iPhone/iPad Safari not tested (emulation only); headless recordings show actual frame pacing only roughly.
7. A 120 vh development run-out follows the hero in this checkpoint so the release can be evaluated; it is removed in
   Stage 07.
