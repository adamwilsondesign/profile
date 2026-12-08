# Canonical section specifications

One active specification per homepage section (MASTER-SPEC §6). Each file uses the same 12 headings:

1. Objective · 2. User-approved adaptations · 3. Verified reference composition · 4. Measured responsive geometry ·
5. Content architecture · 6. Media requirements · 7. Observable interaction behaviour · 8. Technical implementation
approach · 9. Section-specific accessibility · 10. Acceptance criteria · 11. Required QA evidence · 12. Unresolved
assumptions.

Shared requirements are **referenced, not repeated**: MASTER-SPEC (authority, creative direction, media lifecycle),
DESIGN-SYSTEM (tokens, breakpoints), QA-STANDARDS (matrix, procedures, accessibility baseline).

| File | Section | Reference dossier | Spec status |
|---|---|---|---|
| `01-hero.md` | Hero | `references/hero/` | Specification ready (2 open decisions) |
| `02-logo-strip.md` | Logo strip | `references/logo-strip/` (none) | Specification ready (content needed) |
| `03-information.md` | Information | `references/information/` | Specification ready (subject TBD) |
| `04-history.md` | History | `references/history/` | Specification ready |
| `05-projects.md` | Projects gallery | `references/projects/` | Specification ready (half tile designed) |
| `05b-case-study-modal.md` | Case-study modal (shared component) | `references/projects/` §B | Specification ready |
| `06-side-quests.md` | Side Quests | `references/sidequests/` | Specification ready |
| `07-my-book.md` | My Book | `references/book/` | Specification ready (scroll mapping to verify) |
| `08-leadership.md` | Leadership | `references/leadership/` | Specification ready |
| `09-cta.md` | Final CTA | — | Provisional |
| `10-footer.md` | Footer | — | Provisional |

Coordinate conventions: "vt" = top relative to the viewport; "rel" = scroll offset relative to the section's top
reaching the viewport top. All reference numbers trace to `docs/references/<section>/data/`.

`archive/` holds superseded drafts (see `archive/README.md`).
