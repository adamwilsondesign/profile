# Stage 17 — Motion design & interaction precision audit · evidence

Status: **Corrections implemented and re-measured — awaiting the motion-design approval gate.** Decision: D-033.

## Method and limits
- **References.** No reference recordings were supplied (D-002), so the reference values are the live-page
  measurements in each `docs/references/<section>/DOSSIER.md`. Where a dossier marks a value *estimated* or
  *unverified* (most easings), it is quoted as such and was not used as a pass/fail threshold.
- **Harness.** `tools/qa/motion.js <label> [tests]` drives the built site in Playwright Chromium and samples the page
  on every `requestAnimationFrame`, inside the page, so all durations are the page's own clock (≈ 60 Hz, ±17 ms
  resolution). Raw data, including traces: `before*.json` / `after*.json` in this folder. Durations below are from
  those files. Nothing is estimated unless it says so.
- **Recordings.** `tools/qa/motion-record.sh <before|after>` runs the same plans against the code before and after
  the fixes (fixes stashed and the site rebuilt for "before"). Output: `docs/qa/recordings/motion-{before,after}-*.mp4`.
- **Limits.** Chromium emulation only, with no real iPhone or iPad Safari and no physical trackpad. Synthetic
  horizontal wheel events in headless Chromium are snapped tick by tick, which real trackpads are not (see
  Side Quests). Inertial touch flicks cannot be synthesised faithfully. These need a device pass (QA-STANDARDS,
  L9).

## Findings by section
P1 means a visible defect against the brief; P2 an edge case or interruption defect; "—" means the behaviour was
verified and kept.

| # | Section | Test | Before (measured) | After (measured) | Action |
|---|---|---|---|---|---|
| 1 | History | Rapid chapter switching (4 × next chevron, 180 ms apart) | Stage coverage fell to **0.90**: the image dipped toward the black stage on 7 frames (941–1175 ms) | Coverage **1.00** on every frame | **P1 fixed.** Each selection used to start its own 650 ms timer that removed `was-active`. An earlier timer could therefore strip a figure that was still covering a newer, half-faded one. Now there is one timer, restarted by each selection. |
| 2 | History | Contextual controls (chevrons) on open/close | Chevron group popped 0 → 1 in a single frame (64 ms), while pill, card and media moved over 0.5 s | Fades over 250 ms (76 → 326 ms), alongside the pill fade | **P2 fixed.** Added `transition: opacity .3s` to the group. The buttons already had it, but the container that is hidden in the landing state did not. |
| 3 | Leadership | Horizontal swipe/wheel during a paddle step (1440 and 390) | The engine wrote `scrollLeft` every frame against the user: **10 direction reversals**, and the user's gesture was discarded (ended at the paddle target, 853 / 331) | **1 reversal** (the user's own). The step yields at once, snap is restored, and the track lands where the user went (stop 0) | **P1 fixed.** Wheel (horizontal or shift), pointerdown and touchstart on the track cancel the step. |
| 4 | Side Quests | Swipe/wheel during a dot jump | The user's gesture was swallowed: the jump finished on card 4 and kept playing | The jump stops when touched. The gallery settles on the card the user moved to (card 3, snapped) and **pauses**, as a user takeover | **P1 fixed** (same mechanism as #3). The trace's later reversals are Chromium snapping each synthetic wheel tick after our animation has stopped; the engine writes no frames after the cancel. |
| 5 | Side Quests | Advance timing with slow media (every film response delayed 4 s) | Film 1 was **cut at 5.83 s of 6.50 s**, and the progress ring ran up to **0.12** ahead of the picture. The dwell clock ran while the film had not started. | Film plays to **6.50 / 6.50** and the card advances 0.75 s later than the clock would have. Ring vs film desync **0.00** | **P1 fixed.** Film cards now take progress from `currentTime / duration` and advance once the film has ended (holding ≈ 0.1 s on the last frame, as before). Stills keep the 6.6 s clock. A failed film falls back to the clock, and a film that never starts gives up after 12 s more so the gallery cannot stall. |
| 6 | Side Quests | Normal media | Advances at 6.64 / 13.26 / 19.88 / 26.49 s; motion 933 ms ease-out; 0 duplicate advances; state stays `playing` after each auto-advance | Same timings (6.64 / 13.26 / 19.86 / 26.48 s); 0 duplicates; 0 spurious takeovers | — (reference: dwell ≈ 6.6 s, advance ≈ 1.0 s ease-out). |
| 7 | Side Quests | Dot spam (4 dots in 360 ms), pause → leave → return | Lands exactly on the last-chosen card (x = 2560 = expected). Stays paused after leave/return | Same | — |
| 8 | My Book | Resting spread duration | Spreads 2, 3 and 4 were fully open for **5 px** of scroll (1440) and **0–5 px** (390): the four turns are back to back in the render, so the page never rested | Spreads 2–5 rest **40–45 px** (1440) and **25–30 px** (390). Cover rest 55 → 80 px | **P1 fixed.** A monotonic piecewise-linear map from scroll progress to frame (`pace()` in `book.ts`) holds each open spread. The hold time is taken from the turns, so total distance is **unchanged (616 / 396 px, D-029)** |
| 9 | My Book | Determinism (same scroll y gives the same frame): down, up and shuffled order, every 5 px | 0 mismatches | **0 mismatches** | — The map is a pure function of p, so mid-turn reversal retraces the same poses. |
| 10 | My Book | Release | Last frame at 615 px of 616; no pin; section scrolls on | Last frame at 610 px; no pin | — |
| 11 | Hero (1440) | Pin, 1:1 travel, release, reverse | Media drift while pinned **0 px**. Lockup travel error **0 px**. Release error 0.41 px (sub-pixel). Reverse path identical (max diff 0). Scrim monotonic, max step 0.03 per 15 px; clear at y 510, release at 607, so the unobstructed cinematic phase lasts **97 px** | Not changed | — Matches the dossier mechanics (scrim fade 0.106 → 0.56 of media height, sine ease-in). |
| 12 | Hero (390) | Stacked layout | No pin by design (media scrolls with the page; "drift" 180 px = normal scroll); scrim 0 | Not changed | — Reference stacks on small screens. |
| 13 | Logo strip | Speed, loop boundary, resize, offscreen | 34.01 px/s (1440) and 26.00 px/s (390); per-frame deviation ≤ 0.8 px/s. Set pitch equals loop distance exactly (0.00 px), and speed is continuous across an observed wrap (≤ 0.8 px/s). A resize re-layout mid-run jumped 0.02 px. Offscreen: `paused`, 0 px moved | Not changed | — No visible reset. |
| 14 | Information | Not pinned, not scrubbed, pause/resume | Section moves 1:1 with scroll (error 0 px). Film plays at 1.00× while the page is still (independent of scroll). Plays in view, pauses out of view | Not changed | — |
| 15 | Case-study modal | Open/close, restore, layout shift | Open settles **1081 / 1067 ms**, close **793 / 807 ms** (1440 / 390); reference ≈ 0.9–1.1 s and ≈ 0.8 s. Page shift 0 px open and close. Scroll restored exactly (4569 → 4569; 3056 → 3056), with no scroll jump during close | Not changed | — |
| 16 | Leadership | Single step, rapid input, boundaries | Step 667 ms (1440) / 733 ms (390); reference ≈ 600–900 ms. Six clicks in 360 ms advance stop by stop to the end with 0 backwards frames and 0 px overshoot; Next disabled at the end | Same | — The pending-target stepping (D-030) is kept. |
| 17 | All | Reduced motion | Logo strip static; hero, Information and Side Quests do not autoplay; Book shows a static cover | Same | — |

### History open choreography (1440, measured, after)
Pill label fade 76 → 259 ms · item width/height 76 → 576 / 542 ms · list re-centre 76 → 526 ms · media cross-fade
92 → 592 ms · card text 292 → 676 ms · chevrons 76 → 326 ms. The media and the navigation start in the same frame
and settle within 50 ms of each other; the text arrives once the box is ≈ 80 % open. Dossier: mid-transition at
250 ms, settled ≤ 1.65 s (easing unverified). The timings are kept.

## Intentional deviations (unchanged, documented)
- **My Book is scroll-driven, not time-based** (D-008; the reference plays a 3.67 s video). The resting holds above
  are a pacing correction within that model, not a new distance.
- **Leadership advances from the pending target** under rapid input (D-030). The reference partly ignores rapid
  clicks. Ours is deterministic and never overshoots.
- **Direct manipulation cancels programmatic motion** (Leadership, Side Quests). No reference evidence exists either
  way. It is the brief's "responsive" requirement and platform convention.
- **Side Quests films drive their own progress.** On a fast connection timings are identical to the reference dwell
  (films are 6.5 s, plus the 0.1 s hold). On a slow one the card waits for the film rather than cutting it.
- Easings without measured references (History, Leadership, modal) are unchanged and remain *unverified*.

## Recordings (same plan before and after)
| Interaction | Before | After |
|---|---|---|
| History: four rapid next-chapter clicks | `motion-before-history-rapid.mp4` | `motion-after-history-rapid.mp4` |
| Leadership: swipe back during a paddle step | `motion-before-leadership-swipe-during-step.mp4` | `motion-after-leadership-swipe-during-step.mp4` |
| Side Quests: swipe back during a dot jump | `motion-before-sidequests-swipe-during-jump.mp4` | `motion-after-sidequests-swipe-during-jump.mp4` |
| My Book: slow wheel through and back (1440 / 390) | `motion-before-book-scroll{,-390}.mp4` | `motion-after-book-scroll{,-390}.mp4` |

The slow-media Side Quests case has no recording (it needs network throttling inside the harness); its evidence is
`before-leadership-sidequests.json` against `after-sidequests.json`.

## Regression (after the corrections)
- `homepage.js` **90 / 90** · `sidequests.js` **71 / 71** · `leadership.js` **75 / 75** · `modal.js` **171 / 171** ·
  `book.js` **60 / 60**. The book suite's frame assertion was updated from `round(p·111)` to the D-033 pacing map;
  2 checks failed against the old assertion and none against the new one.
- `history.js` and `hero.js` observation logs were re-recorded with no behavioural change: in every state only the
  open chapter's video plays, and the stage and list geometry are unchanged.
- `overflow.js`: 0 unclipped elements at all 8 viewports.
