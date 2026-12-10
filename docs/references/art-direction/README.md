# Art direction moodboard (D-042)

Source: the user's PDF moodboard "AKW 2027 pinterest" (41 pages, supplied 2026-12-09). **It is not committed:** it is
a collection of third-party photographs and printed pieces. These are our own notes on what was taken from it.

## What the moodboard does (observed)
- **Three type voices.**
  - Heavy, tightly tracked grotesques with close leading for statements ("Skills can be taught.", "be willing to try
    new things", "no risk / no porsche", "The journey changes you.").
  - A newspaper serif for invitations and reading text (the "Contributions / COSE Journal" invitation, Tapas
    captions).
  - Typewriter or mono caps for metadata ("MILAN DESIGN WEEK 24", "COLLECTION 01 … SUNDAY 22ND OCTOBER … 2023",
    "RAMEN / 01", "Future Directive Creator").
- **Handwriting as the brand mark:** brush signatures over paper (Casa Pablo, Passaggi, WGT), notes and annotations.
- **Metadata running lines:** a hairline with three-part captions across the top or foot of a page; numbered items
  ("#2", "#3", "No.").
- **Paper:** off-white pulp stock, halftone and grain, warm-white type on photographs.
- **A single hot accent:** orange-red display type ("TONY", "Skills can be taught."), red fields.

## What was adopted (see DESIGN-SYSTEM §3, D-042)
- Inter Tight 760 at −0.045em for display; Newsreader for reading; Courier Prime caps for metadata, nav, buttons.
- The user's brush signature as the logo (BRAND-SIG-01): brand white over the hero film, brand charcoal in the nav.
- Folio lines at the top of each section (hairline + "No. 0n / Section / Note").
- Brand orange #df5e27 for full stops in display headlines, the current-section marker, progress, folio squares,
  button hovers and selection. It is never used for small text on paper, where it reaches only 3.2:1.
- Award call-outs drawn as imperfect stamps, debossed (pressed into the sheet) since D-043.

The layout, background (pulp paper and bleed-through) and interaction engines are unchanged.

## D-043 (rejected) and D-044: what the moodboard actually does
D-043 added an ink filter to the headlines, marker underlines, scrawled loops and handwritten notes. The user rejected
it outright: "never ever ever do anything like that again". It was decoration on a sterile layout, not design.

Read again, page by page, every piece is built the same way:
- **Rules first, done properly.** A strict structure: centred symmetry (the Contributions invitation, WGT, Cult &
  Culture) or a hard column grid (FRIDAY, Tapas, the '90s quote page). One face per voice. Display type tight and
  solid. Metadata tiny, typewriter caps, set as running lines in the corners or along a hairline.
- **Extreme contrast in scale.** Huge statements against very small metadata, with almost nothing in between.
- **One deliberate break, at full scale.** The *Passaggi* brush signature crashing across a centred serif title.
  The *Tapas* masthead filling the width and cropped by the page edge. *FRIDAY* filling its column. The handwriting
  on the Herman Düne spread is the headline itself, not a note in the margin.
- **The human mark is the content or the composition, never an ornament on top of it.**

D-044 applies this:
- **Hero.** A strictly centred lockup; the signature at poster scale (600 px) crossing the headline's first line, brush
  over type; a running line on a hairline along the film's foot.
- **Projects.** "Projects." as a masthead fitted to the content column. *Removed in D-046: the user did not want a header size used nowhere else.*
- **Statements.** Two-line headlines set solid (0.9) and larger.
- **Awards.** The label is set in the reading serif inside the wreath, readable at every size; no repeated caption.

## D-045: extracted taste
The moodboard has been measured into a taste canvas with the extract-taste skill: `taste/akw-2027-moodboard/index.html`.
Before UI work, read its `:root` values, its header rules and the pieces that match the work. Brand decisions
(DESIGN-SYSTEM §3–4) override it.
