/**
 * Projects — ONE dataset shared by the homepage gallery (05) and the case-study modal (05b).
 * TEMPORARY DEMO DATA: all four projects are fictional; names, people and results are placeholders and must not be
 * read as real work, clients or outcomes. Replace with real projects before any public use.
 */
export type Visual =
  | { kind: 'video'; sources: { query: string; src: string; poster: string }[]; alt: string; playOnce?: boolean }
  | { kind: 'image'; sources: { query: string; src: string }[]; alt: string }
  | { kind: 'animation'; component: 'tidewater'; alt: string };
export interface Project {
  id: string; name: string; layout: 'full' | 'half';
  home: { visual: Visual; cta: string; tone: 'dark' | 'light' };
  caseStudy: CaseStudy;
}
/** Case-study content (Stage 11). One template, any project. `**x**` in copy marks white emphasis. */
export interface Pic { src: string; alt: string }
export type CaseBlock =
  | { type: 'intro'; heading: string; lead: string; visual: Pic }
  | { type: 'comparison'; heading: string; unit: string; rows: { label: string; value: number; display: string }[]; stats: { value: string; label: string }[] }
  | { type: 'asym'; side: 'right' | 'left'; heading: string; text: string; visual: Pic }
  | { type: 'showcase'; heading: string; lead: string; visual: Pic }
  | { type: 'pair'; heading: string; items: [{ visual: Pic; text: string }, { visual: Pic; text: string }] };
export interface CaseStudy { demo: true; title: string; hero: Pic; heroFocus?: string; blocks: CaseBlock[] }  // heroFocus: object-position for the portrait crop
/** Shown in every comparison block: the numbers are layout placeholders, never results. */
export const DEMO_DATA_NOTE = 'Demonstration data — placeholder values for layout review, not project results.';
const pic = (p: string, n: string, alt: string): Pic => ({ src: `/media/case/${p}-${n}.jpg`, alt });
const img = (n: string, portraitMedium = false) => [
  { query: '(max-width: 734px)', src: `/media/projects/${n}-small.jpg` },
  ...(portraitMedium ? [{ query: '(max-width: 1068px) and (orientation: portrait)', src: `/media/projects/${n}-medium.jpg` }] : []),
  { query: 'all', src: `/media/projects/${n}-large.jpg` },
];
export const projects: Project[] = [
  { id: 'halcyon', name: 'Halcyon', layout: 'full',
    home: { tone: 'dark', cta: 'Learn more about Halcyon', visual: { kind: 'video', playOnce: true, alt: 'Three phones showing the Halcyon money app: balance, spending and savings goals.',
      sources: [{ query: '(max-width: 734px)', src: '/media/projects/halcyon-small.mp4', poster: '/media/projects/halcyon-small.jpg' }, { query: 'all', src: '/media/projects/halcyon-large.mp4', poster: '/media/projects/halcyon-large.jpg' }] } },
    caseStudy: { demo: true, title: 'Halcyon.\nMoney, made calm.',
      hero: pic('halcyon', 'hero', 'Three phones showing Halcyon’s balance, spending and goals screens on a deep-blue field.'),
      blocks: [
        { type: 'intro', heading: 'A quieter way\nto look at money.', visual: pic('halcyon', 'detail', 'The Halcyon app icon: two white wave lines on a blue rounded square.'),
          lead: 'Halcyon is a fictional personal-finance app used here to demonstrate the case-study layout. Its premise: **show fewer numbers, more clearly**, so a balance reads like weather rather than a warning.' },
        { type: 'comparison', heading: 'Halcyon type scale, by role', unit: 'pt',
          rows: [{ label: 'Balance display', value: 56, display: '56 pt' }, { label: 'Screen title', value: 34, display: '34 pt' }, { label: 'Row label', value: 17, display: '17 pt' }, { label: 'Caption', value: 13, display: '13 pt' }],
          stats: [{ value: '4', label: 'type sizes in the demo system' }, { value: '6', label: 'colour roles' }] },
        { type: 'asym', side: 'right', heading: 'Goals that\nkeep pace.', visual: pic('halcyon', 'wide-r', 'Halcyon goals screen with a 72 percent progress ring and two floating notifications.'),
          text: 'Each goal is a ring, not a ledger. Round-ups and transfers arrive as short notifications that **say what moved and why**, then get out of the way.' },
        { type: 'asym', side: 'left', heading: 'Spending, by the week.', visual: pic('halcyon', 'wide-l', 'Halcyon spending screen with a weekly bar chart and four categories.'),
          text: 'One chart per week and four categories at most. **The busiest day is the only colour** that changes.' },
        { type: 'showcase', heading: 'One system, every screen.', visual: pic('halcyon', 'showcase', 'Halcyon design system sheet: type specimen, buttons, toggle, progress ring and six colour swatches.'),
          lead: 'Type, colour and a handful of components carry the whole product. **Night, Halcyon blue and Ember** do most of the work; Mint is reserved for good news.' },
        { type: 'pair', heading: 'Before the app is even open.',
          items: [{ visual: pic('halcyon', 'pair-a', 'A lock screen showing two Halcyon notifications about a payday plan and a coffee budget.'), text: 'Lock-screen notifications are written as **plans, not alerts**: what has already been set aside, and what is left.' },
                  { visual: pic('halcyon', 'pair-b', 'Halcyon onboarding screen reading “Set your first goal” with a Get started button.'), text: 'Onboarding asks for **one goal and one date**. Everything else can wait until the second week.' }] },
      ] } },
  { id: 'field-notes', name: 'Field Notes Press', layout: 'half',
    home: { tone: 'light', cta: 'Learn more about Field Notes Press', visual: { kind: 'image', alt: 'Three Field Notes Press book jackets in vermilion, navy and saffron.', sources: img('fieldnotes') } },
    caseStudy: { demo: true, title: 'Field Notes Press.\nA shelf with one voice.',
      hero: pic('fieldnotes', 'hero', 'Five Field Notes Press book jackets in vermilion, sage, navy, saffron and ink on warm paper.'),
      blocks: [
        { type: 'intro', heading: 'Five series,\none stamp.', visual: pic('fieldnotes', 'detail', 'The F/N stamp: navy circle with saffron letters.'),
          lead: 'Field Notes Press is a fictional small publisher used to demonstrate the layout. The identity gives every series its own colour and shape, and **ties them together with a single round stamp**.' },
        { type: 'comparison', heading: 'Text measure by format', unit: 'characters per line',
          rows: [{ label: 'Catalogue', value: 72, display: '72' }, { label: 'Hardback', value: 66, display: '66' }, { label: 'Paperback', value: 60, display: '60' }, { label: 'Pocket edition', value: 52, display: '52' }],
          stats: [{ value: '5', label: 'colour-coded series' }, { value: '1', label: 'stamp on every spine' }] },
        { type: 'asym', side: 'right', heading: 'Pages that\nstay calm.', visual: pic('fieldnotes', 'wide-r', 'An open book spread with a vermilion chapter numeral and justified text.'),
          text: 'Chapters open on a **vermilion numeral**. Running heads are small and tracked wide, so the text block is the only thing that asks for attention.' },
        { type: 'asym', side: 'left', heading: 'Readable from across the shop.', visual: pic('fieldnotes', 'wide-l', 'Seven book spines on a shelf, each ending in the F/N mark.'),
          text: 'Spines are set in one heavy weight and **every one ends in the stamp**, so a run of titles reads as a family at a glance.' },
        { type: 'showcase', heading: 'The identity, in one grid.', visual: pic('fieldnotes', 'showcase', 'Identity grid: wordmark, stamp, type specimen, saffron and sage swatches and series rules.'),
          lead: 'A wordmark, a stamp, two weights of one typeface and five colours. **Series rules** decide the jacket shape: essays get a circle, fiction gets lines, poetry gets a sun.' },
        { type: 'pair', heading: 'Small things, same rules.',
          items: [{ visual: pic('fieldnotes', 'pair-a', 'Three tall bookmarks in vermilion, navy and saffron.'), text: 'Bookmarks reuse the jacket colours and carry **one short line each**.' },
                  { visual: pic('fieldnotes', 'pair-b', 'A spring catalogue cover with two overlapping circles on cream.'), text: 'The seasonal catalogue is **a jacket of its own**, built from the same shapes.' }] },
      ] } },
  { id: 'tidewater', name: 'Tidewater', layout: 'half',
    home: { tone: 'dark', cta: 'Learn more about Tidewater', visual: { kind: 'animation', component: 'tidewater', alt: 'Animated ocean-current streamlines flowing over temperature contours.' } },
    caseStudy: { demo: true, title: 'Tidewater.\nThe sea, made legible.',
      hero: pic('tidewater', 'hero', 'Streamlines of simulated ocean currents flowing between two dark coastlines.'),
      blocks: [
        { type: 'intro', heading: 'Currents you\ncan read.', visual: pic('tidewater', 'detail', 'A yellow buoy with a teal beacon above two wave lines.'),
          lead: 'Tidewater is a fictional ocean-data viewer used to demonstrate the layout. Every field shown is **simulated, not observed**: the point is how motion, colour and annotation make a moving surface readable.' },
        { type: 'comparison', heading: 'Simulated current speed by station', unit: 'm/s',
          rows: [{ label: 'Station 1 · harbour mouth', value: 0.42, display: '0.42' }, { label: 'Station 2 · north channel', value: 0.31, display: '0.31' }, { label: 'Station 3 · outer bank', value: 0.18, display: '0.18' }],
          stats: [{ value: '3', label: 'demo stations' }, { value: '12 h', label: 'tide window per view' }] },
        { type: 'asym', side: 'right', heading: 'A map that\nmoves on cue.', visual: pic('tidewater', 'wide-r', 'Tidewater dashboard with a currents layer, speed legend and timeline scrubber.'),
          text: 'Streamlines show direction; **brightness shows speed**. A single timeline scrubs the whole field so nothing on screen falls out of step.' },
        { type: 'asym', side: 'left', heading: 'Temperature against its baseline.', visual: pic('tidewater', 'wide-l', 'A simulated sea-surface temperature chart with a seasonal line and a dashed baseline.'),
          text: 'Charts carry **their own disclaimer** in the title: simulated series, demonstration only.' },
        { type: 'showcase', heading: 'The coast, station by station.', visual: pic('tidewater', 'showcase', 'A coastline over animated currents with three illustrative station markers.'),
          lead: 'Stations are placed on the map **where a reader would look for them**, not where a database lists them. Positions here are illustrative.' },
        { type: 'pair', heading: 'In the hand and on the wall.',
          items: [{ visual: pic('tidewater', 'pair-a', 'A phone showing harbour-mouth currents beside a large “0.42” demo reading.'), text: 'The phone view leads with **one number and its direction**, then the tide curve for the next twelve hours.' },
                  { visual: pic('tidewater', 'pair-b', 'A printed poster of flowing contour lines titled Tidewater Field Guide.'), text: 'A printed field guide reuses the contour drawing **without any data at all**.' }] },
      ] } },
  { id: 'northline', name: 'Northline', layout: 'full',
    home: { tone: 'light', cta: 'Learn more about Northline', visual: { kind: 'image', alt: 'A Northline transit map with a black platform sign for Harbour station.', sources: img('northline', true) } },
    caseStudy: { demo: true, title: 'Northline.\nFind your way, first time.',
      heroFocus: '18% 50%', hero: pic('northline', 'hero', 'The Northline system map with a black platform sign for Harbour station.'),
      blocks: [
        { type: 'intro', heading: 'Four lines,\nfour colours.', visual: pic('northline', 'detail', 'Four round line badges: N in vermilion, 2 in teal, C in yellow and 4 in green.'),
          lead: 'Northline is a fictional transit wayfinding system used to demonstrate the layout. Each line is **a colour and a single character**, and the badge is the same on the map, the platform and the phone.' },
        { type: 'comparison', heading: 'Sign text height by viewing distance', unit: 'mm cap height',
          rows: [{ label: 'Platform sign · 30 m', value: 300, display: '300' }, { label: 'Concourse sign · 20 m', value: 200, display: '200' }, { label: 'Wall map · 5 m', value: 50, display: '50' }, { label: 'Departure screen · 3 m', value: 30, display: '30' }],
          stats: [{ value: '4', label: 'lines in the demo network' }, { value: '8', label: 'pictograms' }] },
        { type: 'asym', side: 'right', heading: 'The sign says\nwhere, then how.', visual: pic('northline', 'wide-r', 'A hanging platform sign: arrow, N and 2 badges, “Northgate”, platforms 1–2 and lifts.'),
          text: 'Direction first, then the line badges, then the destination in the largest type. **Platforms and lifts** sit underneath in a quieter grey.' },
        { type: 'asym', side: 'left', heading: 'Eight pictograms, one stroke.', visual: pic('northline', 'wide-l', 'A grid of eight transit pictograms: lift, stairs, metro, bike, exit, information, train and person.'),
          text: 'Every pictogram is drawn on the **same grid with the same stroke**, so none of them shouts louder than the others.' },
        { type: 'showcase', heading: 'The map on the wall.', visual: pic('northline', 'showcase', 'The Northline map framed as a poster on a dark station wall.'),
          lead: 'Lines run at **45 and 90 degrees only**. Interchanges are larger rings, and every station name sits on the same side of its line wherever it can.' },
        { type: 'pair', heading: 'From the gate to the platform.',
          items: [{ visual: pic('northline', 'pair-a', 'A black travel card with vermilion, teal and yellow stripes.'), text: 'The travel card carries the **three trunk colours** as stripes, nothing more.' },
                  { visual: pic('northline', 'pair-b', 'A phone departures board for Harbour with four lines and wait times.'), text: 'Departures on the phone use **the platform sign’s order**: badge, destination, minutes.' }] },
      ] } },
];
const layouts = projects.map(p => p.layout).join(',');
if (projects.length !== 4 || layouts !== 'full,half,half,full') throw new Error('Projects must be exactly four: full, half, half, full');
