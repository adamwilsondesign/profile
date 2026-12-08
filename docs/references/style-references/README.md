# Style references (user-supplied, Stage 20)

Three `DESIGN.md` style summaries the user supplied on 2026-12-08. They were generated from Apple product pages: one
light (Duo/foldable), the Watch Ultra (dark) and a dark iPhone page. Each says of itself that its "source
measurements are normalized; roles and recommendations are interpreted". They are text only, with no Apple media,
screenshots or fonts.

**Authority:** a user-supplied reference (MASTER-SPEC §4, item 2). Measured section dossiers (item 3) still win
for anything they measure directly. Where the two disagree, the change and its reason are logged in D-036.

| File | Theme | Used for |
|---|---|---|
| `apple-duo-light.DESIGN.md` | light | White sections: hero, Information, My Book, Leadership, Closing |
| `apple-watch-ultra-dark.DESIGN.md` | dark | History ("close-look" module), dark tiles |
| `apple-iphone-dark.DESIGN.md` | dark | Projects tiles, case-study modal, dark controls |

**Rules adopted from all three** (D-036):
- Media tiles have 28 px corners and no shadows.
- Display headlines are weight 600, never 700, and 80/84 tracks at -1.2 px (-0.015em).
- Dark surfaces use `#f5f5f7` text with `#86868b` for support copy.
- Renders sit edge-free on the canvas, not inside a card.
