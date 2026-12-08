# Stage 15 — Provisional Final CTA + Footer · complete homepage · QA evidence

Status: **Interaction QA passed — awaiting user approval (complete-homepage gate).** Both sections are
**provisional** (MASTER-SPEC §2; specs 09 and 10). There is no reference, so the composition is designed and
deliberately quiet. The **navigation menu remains deferred.** Decision: D-031.

## What was built
- **09 Final CTA** (`src/sections/closing/closing.{ts,css}`, content `site.ts → closing`):
  - A typography-led centred close: the statement **"More to come."** (80 / 64 / 40 px) and one honest
    secondary line saying the site is a working draft.
  - It uses the site's existing type scale, matching the My Book headline and body. There is no media.
  - `closing.action` is optional: `{ label, href }`. **Both are empty, so no action renders.** There is no invented
    contact destination, booking, services, form or sales section. A configured action renders as the site's
    standard pill.
  - The statement was first drafted as "That's the story so far.". It was changed because the History section
    already uses "The story so far.".
- **10 Footer** (`src/sections/footer/footer.{ts,css}`, content `site.ts → footer`):
  - A minimal `<footer>` placed after `<main>`, so it is the page's `contentinfo` landmark. It contains:
    - the name
    - "Copyright © {current year} Adam Wilson. All rights reserved."
    - the note "Private working draft."
  - `footer.links` is configurable and **empty**, so no nav element renders. No social profiles, email or address
    are invented.
  - Small secondary type on the light band surface: on desktop the name is left and the legal line right; on phones
    they stack.
- **Menu deferred:** no header, hamburger, sticky header or overlay. All section anchors are preserved, and
  `#closing` is new.
- **The development run-out was removed:** `<main>` now ends with the closing section, and the footer ends the page.

## Homepage order (verified at all 8 viewports)
Hero → Logo strip → Information → History → Projects → Side Quests → My Book → Leadership → Final CTA → Footer
(`#hero`, `#logos`, `#information`, `#history`, `#projects`, `#side-quests`, `#my-book`, `#leadership`,
`#closing`, `footer`).

The case-study dialog is attached to `<body>` and is not part of the flow.

## Leadership → closing transition (`qa.json → transition`)
| Viewport | Paddles → statement | Body → footer | Statement | Footer height |
|---|---|---|---|---|
| 1440×900 | 172 px | 200 px | 80 px, 840 px measure | 66 px |
| 390×844 | 156 px | 120 px | 40 px, 341 px measure | 102 px |

- Both sections are on the white surface, so the transition is whitespace only.
- Leadership's provisional 160 px bottom padding plus the closing's 40 / 24 px top gives the gap above. It leaves
  roughly one heading's worth of air, similar to the measured gaps between the earlier blocks (128–144 px), slightly
  larger to mark the end.
- All of this spacing is designed (provisional).

## Acceptance tests: 90 / 90 passed (`docs/qa/homepage/qa.json`)
- [x] At each of the 8 viewports:
  - section order exactly as above
  - no run-out (main ends with `#closing`)
  - the footer follows `<main>` as contentinfo
  - the footer bottom is the page end
  - the footer shows the name and the current year's copyright
  - the footer has no links
  - the closing statement is present and centred, with no interactive element while the action is unconfigured
  - no `header`, `nav` or banner, and nothing fixed at the top (menu deferred)
  - no `mailto:` or `tel:` links anywhere on the page
- [x] At 1440 and 390, `/#<id>` for all nine section anchors lands on its section. `#closing` is at the page end,
  where no further scroll is possible.
- [x] Page overflow (`docs/qa/overflow.json`): 0 unclipped at all 8 viewports.

## Evidence (`docs/qa/homepage/`)
- `{1440x900,390x844}-overview.jpg`: the whole homepage, shrunk to 480 / 390 px wide.
  - A full-page capture renders the Projects and Side Quests sticky pills at their in-flow position, so they
    appear over content in the overview. Live scrolling is unaffected.
- `{1440x900,390x844}-transition.jpg`: Leadership into the closing.
- `{1440x900,390x844}-closing.jpg`: the page end, with the closing and the footer.

## Provisional / deferred (for the user)
1. **Final CTA:**
   - the message
   - whether there is an action at all, and its destination (email, booking or other)
   - the visual treatment
   All are open (spec 09 §12). The current copy is a placeholder.
2. **Footer:**
   - content and links
   - the legal wording
   - the relationship to the future menu
   All are open (spec 10 §12).
3. **Menu:** deferred (D-006). Section anchors exist for it.
4. **Spacing** around the closing (Leadership 160 px bottom, closing 40 / 200 px) is designed, not measured.
