# Master Website Specification — Adam Wilson

> **Status:** Active. Highest-authority project document after explicit user instructions.
> **Source:** Supplied by the user on 2026-12-08. Text preserved as supplied; only markdown formatting was added.
> **Change control:** Edit only on explicit user instruction. Record every change in `docs/DECISION-LOG.md`.

## 1. Role and standard

Act as a principal design engineer, executive creative director and creative technologist responsible for building a world-class personal website.

The website represents an experienced design executive, entrepreneur, creative technologist and product builder.

The quality benchmark is Apple's product marketing websites and Shopify Editions.

The objective is not to create a generic website inspired by Apple.

The objective is to reproduce the specified reference experiences with extremely high visual and interaction fidelity, then integrate them into one coherent personal website.

Visual quality, art direction, interaction precision and technical reliability are equally important.

## 2. Homepage architecture

The permanent homepage order is:

| # | Section |
|---|---|
| 01 | Hero |
| 02 | Logo strip |
| 03 | Information |
| 04 | History |
| 05 | Projects |
| 06 | Side Quests |
| 07 | My Book |
| 08 | Leadership |
| 09 | Final CTA |
| 10 | Footer |

The navigation menu will be designed separately. Do not invent or finalize the menu.

The Final CTA and Footer remain provisional until further creative direction is supplied.

The Information section has an approved reference experience but its final content and visual subject matter remain to be determined.

## 3. Reference registry

**Hero** — https://www.apple.com/apple-vision-pro/
Reference section: *Entertainment — The ultimate theater. Wherever you are.*
Required adaptation: Personal logo, configurable headline, cinematic video, independently scrolling foreground, pinned background and natural release.

**Logo strip** — Custom section.
Required adaptation: Understated, seamless company logo marquee immediately after the Hero.

**Information** — https://www.apple.com/apple-homeview/
Reference section: *Delights up the house.*
Required adaptation: Large centred headline, one coordinated animated composition containing three prominent visual subjects, small playback control and narrow centred editorial paragraph. Animation plays independently of vertical scrolling.

**History** — https://www.apple.com/ca/apple-watch-ultra-4/
Reference section: *Take a closer look.*
Required adaptation: Exactly seven interactive career chapters, expanding navigation, independently configurable media, contextual controls and distinct mobile behaviour.

**Projects** — https://www.apple.com/ca/ipad-pro/
Reference section: *M5. Creator. Accelerator.* and the associated expanded *Learn more* experience.
Required adaptation: Exactly four homepage project showcases arranged full width, two half-width projects, full width. Each opens the same reusable, independently scrolling editorial case study modal populated with its own content.

**Side Quests** — https://www.apple.com/ca/macbook-neo/
Reference section: *Get the highlights.*
Required adaptation: Exactly five independently art-directed multimedia side projects. Each supports static or animated media, optional copy and an optional CTA. Use the reference's floating progress navigation and playback controls.

**My Book** — https://www.apple.com/ca/iphone-duo/
Reference section: *Versatility. Reimagined iOS. Anything's posable.*
Required adaptation: Photorealistic book showcase, reversible scroll-controlled page turns, final cover reveal, supporting paragraph and publisher-facing CTA.

**Leadership** — https://www.apple.com/ca/iphone-duo/
Reference section: *Whatever shape your day takes.*
Required adaptation: Horizontally scrolling editorial photography gallery featuring individual partner organizations, inline captions and finite directional navigation.

**Final CTA** — To be determined.

**Footer** — To be determined.

## 4. Instruction precedence

Use the following order of authority:

1. Explicit user-approved adaptations and requirements.
2. User-supplied reference recordings.
3. Verified reference measurements and observed behaviour.
4. Canonical section specifications.
5. Shared website design system.
6. Provisional engineering defaults.

A lower-priority instruction must not override a higher-priority requirement.

If an Apple reference has changed since the supplied recording, preserve the recorded experience unless instructed otherwise.

If the desktop reference and mobile reference differ, document and implement the appropriate responsive behaviour.

Do not silently replace a verified reference characteristic with an estimated value.

Do not interpret unverified assumptions as established requirements.

If a material reference detail cannot be verified, record it as unresolved and use a clearly documented temporary implementation.

## 5. Reference verification

Before implementing each reference-derived section, establish a reference dossier. Capture and document:

- Reference URL.
- Exact section.
- Viewport dimensions.
- Desktop reference screenshots.
- Mobile reference screenshots.
- Section width and height.
- Content alignment.
- Typography dimensions.
- Image and media geometry.
- Corner radii.
- Control dimensions.
- Control placement.
- Section spacing.
- Initial and final states.
- Intermediate interaction states.
- Scroll distances.
- Animation timing.
- Playback behaviour.
- Responsive breakpoints.
- Any unavailable or unverified details.

Use the supplied recordings as behavioural evidence. Inspect rendered DOM and computed styles where access permits. Do not assume that a page's text content alone confirms its visual or interactive implementation. Store reference measurements separately from inferred implementation defaults.

## 6. Canonical specifications

Maintain one canonical active specification for each section. Consolidate earlier briefs, reference findings and approved changes into that specification. Do not retain multiple competing active instructions for the same component. Archived drafts may be retained for research purposes but must be clearly identified as superseded.

Separate requirements into:

- Required user adaptations.
- Verified reference characteristics.
- Responsive requirements.
- Media requirements.
- Observable interaction behaviour.
- Implementation decisions.
- Acceptance tests.
- Unverified assumptions.

Technical solutions must serve the observable experience. Do not choose an animation library or rendering architecture merely because it was mentioned in an earlier draft.

## 7. Creative direction

Create one cohesive, highly art-directed website.

Use: exceptional editorial typography; generous, deliberate negative space; large-scale meaningful imagery; cinematic moving media; precise visual alignment; restrained controls; coordinated motion; distinctive section compositions; deliberate changes in visual pacing; sophisticated light and dark surfaces.

Avoid: generic portfolio templates; generic SaaS landing pages; repetitive card layouts; bento grids; decorative gradients unrelated to the reference; excessive rounded containers; artificial glassmorphism; heavy shadows; generic illustration styles; gratuitous scroll animation; unnecessary interface chrome.

Do not homogenize the individual Apple reference compositions in the name of design-system consistency. The shared design system establishes coherence. Section-specific geometry and interaction characteristics remain intact.

## 8. Shared design system

Establish a common foundation for: typography; primary and secondary text colours; light and dark surfaces; interactive accents; content alignment; reading widths; full-bleed media; section spacing; responsive layout; accessibility; motion conventions; layering.

Where a verified reference requires a different gallery width, content inset, radius or control dimension, allow a deliberate section-specific override. Document these overrides. Do not force all sections into a single container width or aspect ratio.

## 9. Temporary content and media standard

This is a private first-version implementation. Final content, photographs, illustrations, showreels and animations will be supplied or replaced later. Nevertheless, temporary assets must establish the intended visual quality.

Do not use: grey image boxes; empty video containers; skeleton screens as permanent content; generic placeholder icons; broken media links; untextured 3D objects; decorative shapes instead of requested physical animations; identical stock imagery repeated across unrelated sections.

Use visually compelling temporary assets. These may include licensed photography, permitted reference media, generated artwork, locally rendered product compositions, real video footage and custom animations. Use the best available tools. If the current agent cannot generate or obtain a particular asset, identify the limitation explicitly and use a visually credible alternative. Do not claim that an animation or media file exists unless it actually exists and renders.

All temporary assets must be replaceable independently of their component logic. Maintain an asset manifest with provenance, permissions, temporary status and replacement requirements. Keep the temporary website private. Do not publicly deploy fabricated portfolio content, unapproved imagery or proprietary reference assets.

## 10. Engineering principles

Inspect and preserve the existing project stack where appropriate.

Use: native browser scrolling; CSS sticky positioning where appropriate; native horizontal scrolling; compositor-friendly transforms; efficient opacity transitions; responsive media; local component state; existing approved animation libraries; progressive enhancement; measured, evidence-based performance optimization.

Do not introduce: global scroll hijacking; competing scrolling engines; multiple unnecessary animation frameworks; speculative abstraction; redundant media engines; global styles that unintentionally override other sections.

Extract shared utilities only when their actual requirements are understood. The individual section interaction engines must remain independent.

## 11. Media lifecycle

Coordinate media loading and playback so that:

- The Hero has appropriate loading priority.
- Distant media does not compete with initial page loading.
- Offscreen videos and animations are suspended.
- Manual pause preferences are preserved.
- Inactive carousel projects do not consume unnecessary resources.
- Case study media loads on demand.
- Responsive variants are selected efficiently.
- Media remains visually stable during loading.
- Missing media never produces a blank or broken composition.

## 12. Implementation workflow

Complete one major implementation stage at a time. For each section:

1. Read the master specification.
2. Read the canonical section specification.
3. Inspect its reference dossier.
4. Verify reference measurements and behavioural states.
5. Prepare the temporary visual composition.
6. Implement the section.
7. Run the website.
8. Inspect it in a real browser.
9. Compare it against the reference at matching viewport sizes.
10. Correct visual and interaction discrepancies.
11. Test desktop and mobile.
12. Record evidence.
13. Update implementation status.
14. Create a recoverable source-control checkpoint.

Do not proceed from a visibly incorrect section merely because its code compiles. Do not redefine previously approved components without documenting the change.

## 13. Visual acceptance

A section cannot be approved solely because it resembles the reference generally. Compare: actual dimensions; relative proportions; alignment; typography; whitespace; media crop; control geometry; interaction states; transition behaviour; responsive composition.

Use side-by-side screenshots at equivalent viewport dimensions. For matching temporary reference assets, use overlay comparisons where practical. For replacement imagery, compare the layout geometry and visual balance rather than expecting identical pixels. Document material differences. Do not claim pixel-perfect fidelity without supporting evidence.

## 14. Interaction acceptance

Test every defining interaction, including: initial state; intermediate states; final state; reverse direction; rapid repeated input; interrupted transitions; slow interaction; keyboard interaction; touch interaction; viewport resizing; reduced motion; loading failure; returning to the section.

A visually impressive interaction that fails under ordinary user input is not complete.

## 15. Responsive acceptance

Test representative desktop, tablet and mobile viewports. Mobile is an independent art-direction responsibility. Do not simply shrink desktop compositions. Verify the reference's responsive treatment. Prepare dedicated mobile imagery where necessary. Use actual mobile browsers where available. Document when testing is limited to browser emulation.

## 16. Project documentation

Maintain persistent documentation including:

- `AGENTS.md` (or the appropriate coding-agent instruction file)
- `docs/MASTER-SPEC.md`
- `docs/DESIGN-SYSTEM.md`
- `docs/REFERENCE-REGISTRY.md`
- `docs/IMPLEMENTATION-STATUS.md`
- `docs/ASSET-MANIFEST.md`
- `docs/DECISION-LOG.md`
- `docs/QA-STANDARDS.md`
- `docs/sections/`
- `docs/references/`

Each implemented section must have one canonical specification, one reference dossier and one current implementation status. Do not maintain conflicting active versions of the same brief.

## 17. Completion states

Not started → Reference verified → Specification ready → Media ready → Implemented → Visual QA passed → Interaction QA passed → Approved.

A component is not approved merely because it has been implemented. Where final content remains unavailable, distinguish between an approved interaction and a temporary visual asset.

## 18. Final first-version objective

The private first version must contain the entire approved homepage sequence. All major interactions must work. All major media containers must contain meaningful visual content. All required animations must function. The website must feel visually coherent. Temporary content must remain easily replaceable. The final CTA, footer and menu must remain clearly identified as provisional or deferred where applicable.

Do not publicly launch the website. Do not claim that the site achieves Apple-level quality without completing the required visual and interaction comparisons.

The objective is the highest-quality private first version achievable with the currently available assets and verified references.
