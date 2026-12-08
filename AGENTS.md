# AGENTS.md — Coding-agent instructions for adamwilsondesign/profile

Personal website for Adam Wilson. Private first version. Read this file first, every session.

## Required reading order before any work
1. `docs/MASTER-SPEC.md` — the master specification (highest written authority).
2. `docs/IMPLEMENTATION-STATUS.md` — what stage each section is at and what is next.
3. `docs/DECISION-LOG.md` — decisions already made; do not re-litigate without new evidence.
4. For section work: `docs/sections/NN-*.md` (canonical spec) and `docs/references/<section>/DOSSIER.md` (evidence).
5. `docs/DESIGN-SYSTEM.md`, `docs/QA-STANDARDS.md`, `docs/ASSET-MANIFEST.md`, `docs/CAPABILITIES.md` as relevant.

## Authority order (from MASTER-SPEC §4)
1. Explicit user-approved adaptations → 2. user-supplied reference recordings → 3. verified reference measurements →
4. canonical section specs → 5. design system → 6. provisional engineering defaults.
A lower item never overrides a higher one. If unsure where an instruction sits, record it as unresolved.

## Hard rules
- **The GitHub repository is public.** Never commit Apple screenshots, Apple media, Apple fonts, or any proprietary
  reference asset. Reference captures live in `docs/references/_captures/` which is gitignored. Only our own
  measurements (JSON/markdown) are committed.
- **Do not deploy publicly.** No public Vercel/Netlify/Pages deployment. Private previews only, with user approval.
- Do not invent the navigation menu. Final CTA and Footer stay provisional.
- Do not fabricate measurements, computed styles or test results. Every number in a dossier must trace to a capture
  file in `docs/references/<section>/data/` or be labelled *estimated* / *unverified*.
- One canonical spec per section. Superseded drafts go to `docs/sections/archive/` with a SUPERSEDED banner.
- Section interaction engines stay independent. No global scroll hijacking, no second scrolling engine.
- Temporary media must be real, rendered and compelling (MASTER-SPEC §9). Log every asset in `docs/ASSET-MANIFEST.md`.
- Follow the 14-step workflow (MASTER-SPEC §12). Do not advance from a visibly incorrect section.
- Use the completion states in MASTER-SPEC §17 exactly; update `docs/IMPLEMENTATION-STATUS.md` when they change.
- Commit a recoverable checkpoint at the end of each stage.

## Repository layout
```
AGENTS.md                     this file (CLAUDE.md points here)
docs/                         specification + evidence (see MASTER-SPEC §16)
  references/<section>/       DOSSIER.md + data/*.json (committed measurements)
  references/_captures/       screenshots of Apple pages (gitignored, local only)
  sections/                   canonical section specs (01-hero.md … 10-footer.md)
tools/reference-capture/      Playwright harness that produced the reference data
```
Application source does not exist yet; the stack decision is recorded in `docs/DECISION-LOG.md` when made.

## Re-running reference capture
```
cd tools/reference-capture && NODE_PATH=$(npm root -g) node capture.js <section> [viewport ...]
```
Sections: hero, information, history, projects, sidequests, book, leadership. Viewports are listed in `lib.js`.
