/**
 * Homepage content configuration — every field is replaceable without code changes.
 * TEMPORARY: all copy and media below are placeholders for review (see docs/ASSET-MANIFEST.md).
 */
import { bookLqip } from "./book-lqip";

export const BP = {
  small: '(max-width: 734px)',
  medium: '(min-width: 735px) and (max-width: 1068px)',
  large: '(min-width: 1069px)',
  // Reference stacks the hero on touch tablets too (measured at 768×1024 touch).
  heroStacked: '(max-width: 734px), (max-width: 1068px) and (hover: none) and (pointer: coarse)',
} as const;

// D-040 · Nav bar, as specified by the user: "Intro, History, Projects, LOGO, Writing, Leadership, Contact".
// The logo docks in the centre when the hero logo reaches the top of the hero film. Targets are section ids.
export const nav = {
  label: 'Sections',
  left: [{ label: 'Intro', href: '#information' }, { label: 'History', href: '#history' }, { label: 'Projects', href: '#projects' }],
  right: [{ label: 'Writing', href: '#my-book' }, { label: 'Leadership', href: '#leadership' }, { label: 'Contact', href: '#contact' }],
};

export const hero = {
  logo: { label: 'Adam Wilson' },   // D-042: the user's brush signature (src/assets/signature.svg, BRAND-SIG-01)
  headline: ['Designing what', 'comes next.'],
  // D-044 running line in the film's frame. TEMPORARY wording, taken from the body copy below; Adam to confirm.
  running: ['Adam Wilson', 'Products / Brands / Teams'] as string[] | null,
  // Rich paragraph, same treatment as Information's copy: **emphasis** runs render in the primary text colour.
  body: '**I design products, brands and the teams that make them.** From the first sketch to the thing people use every day — and the habits that keep the work good as it grows.',
  video: {
    label: 'aurora video',
    sources: [
      // Stage 21: portrait cut for phones and portrait touch tablets (centre column of the same shot, native resolution)
      { query: `${BP.small}, (max-width: 1068px) and (orientation: portrait) and (hover: none) and (pointer: coarse)`, src: '/media/hero/aurora-portrait.mp4', poster: '/media/hero/aurora-portrait.jpg' },
      { query: '(max-width: 1068px)', src: '/media/hero/aurora-medium.mp4', poster: '/media/hero/aurora-medium.jpg' },
      { query: 'all', src: '/media/hero/aurora-large.mp4', poster: '/media/hero/aurora-large.jpg' },
    ],
  },
  // Media credit lives in docs/ASSET-MANIFEST.md (NASA, public domain); no on-page credit link (user decision, D-035).
  attribution: null as null | { text: string; href: string },
};

/**
 * 02 Logo strip. TEMPORARY: fictional placeholder wordmarks — NOT real companies, NOT affiliations.
 * Replace with approved SVG marks: { name, svg: '<svg…>' , scale? }. `scale` normalises optical weight.
 */
export type LogoMark = { name: string; style: 'sans-bold' | 'sans-light-caps' | 'sans-tight' | 'mono-caps' | 'italic'; glyph?: 'dot' | 'ring' | 'bars' | 'leaf' | 'tri'; scale?: number; svg?: string };
export const logoStrip = {
  label: 'Companies I have worked with',
  // D-041: a static grid of 18 marks (3 rows of 6 on large screens), no animation, no hover. Temporary fictional names.
  logos: [
    { name: 'Northfold', style: 'sans-bold', glyph: 'tri' },
    { name: 'LUMARIS', style: 'sans-light-caps', scale: 0.92 },
    { name: 'oxbow&pine', style: 'sans-tight', glyph: 'leaf' },
    { name: 'HALDEN', style: 'mono-caps', scale: 0.9 },
    { name: 'Brightwell', style: 'italic', glyph: 'ring' },
    { name: 'Kelvar', style: 'sans-bold', glyph: 'bars', scale: 1.04 },
    { name: 'TESSALY', style: 'sans-light-caps', scale: 0.92 },
    { name: 'merrow', style: 'sans-tight', glyph: 'dot' },
    { name: 'Quarrystone', style: 'italic' },
    { name: 'FENWICK LABS', style: 'mono-caps', scale: 0.86 },
    { name: 'Corvane', style: 'sans-bold', glyph: 'dot' },
    { name: 'ALDERWICK', style: 'sans-light-caps', scale: 0.88 },
    { name: 'pellwyn', style: 'sans-tight', glyph: 'ring' },
    { name: 'MARROD', style: 'mono-caps', scale: 0.92 },
    { name: 'Vesterly', style: 'italic', glyph: 'leaf' },
    { name: 'Hollin & Co', style: 'sans-bold', scale: 0.94 },
    { name: 'SOLENNE', style: 'sans-light-caps', glyph: 'tri', scale: 0.9 },
    { name: 'quillmark', style: 'sans-tight', glyph: 'bars' },
  ] as LogoMark[],
};

/** 03 Information. TEMPORARY copy and composition (three crafted objects; subject matter TBD by Adam). */
export type Award = { mark: string[]; noteLines: string[]; title: string; note: string };
export const information = {
  headline: 'Made with care. Built to last.',
  // Rich paragraph: **emphasis** runs render in the primary text colour.
  paragraph: '**I like things that are made well.** Products, teams and companies alike — the quiet details people feel before they can name them. **Care shows in the details** long after the launch.',
  // D-042: three award call-outs beside the paragraph (user-supplied). Rendered as imperfect embossed stamps; the
  // award names are set as type, no third-party logos are used.
  awards: [
    { mark: ['Emmy', 'Award'], noteLines: ['Digital', 'Innovation'], title: 'Emmy Award', note: 'Digital Innovation' },
    { mark: ['Google', 'Play'], noteLines: ['Social', 'Impact'], title: 'Google Play Award', note: 'Social Impact' },
    { mark: ['Cannes', 'Lions'], noteLines: ['Titanium', 'Grand Prix'], title: 'Cannes Lions', note: 'Titanium Grand Prix' },
  ] as Award[],
  video: {
    label: 'three objects animation',
    alt: 'A green linen table lamp, a glazed terracotta vase and a walnut pepper mill rotate places on a white table.',
    sources: [
      // Stage 21: dedicated square composition for phones (objects arranged in depth, front object large) — objects-small kept as fallback asset
      { query: '(max-width: 734px)', src: '/media/information/objects-square.mp4', poster: '/media/information/objects-square.jpg' },
      { query: '(max-width: 1068px)', src: '/media/information/objects-medium.mp4', poster: '/media/information/objects-medium.jpg' },
      { query: 'all', src: '/media/information/objects-large.mp4', poster: '/media/information/objects-large.jpg' },
    ],
  },
};

/** 04 History. TEMPORARY placeholder chapters — no career facts are stated. Exactly seven entries (validated). */
type HistoryMedia = { type: 'image' | 'video'; base: string; alt: string };
const hm = (type: 'image' | 'video', name: string, alt: string): HistoryMedia => ({ type, base: `/media/history/${name}`, alt });
export const history = {
  header: 'The story so far.',
  landing: hm('image', 'landing', 'The station’s robotic arm reaching over city lights at night.'),
  chapters: [
    { id: 'origins', label: 'Where it started', title: 'Where it started.', body: 'The place, the people and the moment the work began.', media: hm('image', 'ch1', 'Islands in a bright blue ocean seen from orbit.') },
    { id: 'craft', label: 'Learning the craft', title: 'Learning the craft.', body: 'What the early years taught — the habits and standards that still shape every project.', media: hm('video', 'ch2', 'Sunrise breaking over the curve of the Earth.') },
    { id: 'first-team', label: 'The first team', title: 'The first team.', body: 'The first time the work became a team effort, and what changed because of it.', media: hm('image', 'ch3', 'A coastline traced in city lights at night.') },
    { id: 'independent', label: 'Going independent', title: 'Going independent.', body: 'The decision to build something of my own, and the risks that came with it.', media: hm('image', 'ch4', 'A robotic arm above a sea of white cloud.') },
    { id: 'scale', label: 'Building at scale', title: 'Building at scale.', body: 'Larger teams, bigger clients and the systems needed to keep the quality high.', media: hm('video', 'ch5', 'Ocean and scattered clouds drifting below the station.') },
    { id: 'leading', label: 'Leading through change', title: 'Leading through change.', body: 'Steering people and products through uncertainty.', media: hm('image', 'ch6', 'The station’s arm framing the curve of the planet.') },
    { id: 'next', label: 'What comes next', title: 'What comes next.', body: 'Where the work is heading now, and what I want to build next.', media: hm('video', 'ch7', 'City lights fading into dawn along the horizon.') },
  ],
};
if (history.chapters.length !== 7) throw new Error('History requires exactly seven chapters');

/**
 * 06 Side Quests. TEMPORARY: five fictional demo side projects with rendered media (ASSET-MANIFEST SQ-01…05).
 * Exactly five. Each card: theme sets caption colour; media is a video (plays once per dwell) or a still; `cta` is
 * optional and only rendered when it has a real destination (none yet).
 */
export type SideQuest = {
  id: string; name: string; theme: 'light' | 'dark'; caption?: string;
  cta?: { label: string; href: string };
  media: { kind: 'video' | 'image'; base: string; alt: string };
};
export const sideQuests = {
  header: 'Side quests.',
  note: '',
  label: 'side quests gallery',
  dwellMs: 6600,             // reference cadence ≈ 6.6 s per card (measured); a longer video extends its card
  items: [
    { id: 'variable', name: 'Variable', theme: 'light', caption: 'Variable. One weight axis, from hairline to black.',
      media: { kind: 'video', base: '/media/sidequests/variable', alt: 'The word Variable, each letter cycling from thin to heavy weight above a weight-axis slider.' } },
    { id: 'weatherbox', name: 'Weatherbox', theme: 'light', caption: 'Weatherbox. An e‑ink forecast that shows only the next twelve hours.',
      media: { kind: 'image', base: '/media/sidequests/weatherbox', alt: 'A wooden-framed e-ink display showing 14 degrees, overcast, and an hourly bar chart.' } },
    { id: 'garden', name: 'Night Garden', theme: 'dark', caption: 'Night Garden. A generative garden that grows a new bed every evening.',
      media: { kind: 'video', base: '/media/sidequests/garden', alt: 'Stems grow and bloom into glowing flowers while fireflies drift in the dark.' } },
    { id: 'smallbatch', name: 'Small Batch', theme: 'dark', caption: 'Small Batch. Coffee labels with one colour per origin.',
      media: { kind: 'image', base: '/media/sidequests/smallbatch', alt: 'Three coffee bags labelled Hill Top, Night Shift and Slow Sun on a terracotta backdrop.' } },
    { id: 'signal', name: 'Signal', theme: 'dark', caption: 'Signal. A pocket synth that draws every note it plays.',
      media: { kind: 'video', base: '/media/sidequests/signal', alt: 'A violet-to-teal equaliser pulses above four turning synth knobs.' } },
  ] as SideQuest[],
};
if (sideQuests.items.length !== 5) throw new Error('Side Quests must have exactly five projects');

/**
 * 07 My Book. TEMPORARY: no title, cover or description has been supplied. The hardback is a rendered mock-up with
 * stand-in artwork ("Working Title", lorem-ipsum pages — BOOK-01). No agent, publisher or email is implied.
 * cta.href is PENDING: while empty, the CTA renders as an inactive button with a "link to come" note.
 */
export const book = {
  eyebrow: 'My Book',
  headline: 'A book,\nin the works.',
  // **emphasis** runs render in the primary text colour.
  paragraph: '**Something longer is being written.** A book about the work, the people and the decisions behind it. **Publishers** can request the proposal below.',
  cta: { label: 'Request the book proposal', href: '' as string, pendingNote: '' },
  alt: 'A hardback book: its pages turn as you scroll, then the book closes on its cover.',
  sequence: {
    frames: 112, ext: 'webp',
    sets: [
      { query: '(max-width: 734px)', base: '/media/book/small/f', w: 682, h: 504, lqip: bookLqip.small },
      { query: 'all', base: '/media/book/large/f', w: 1400, h: 875, lqip: bookLqip.large },
    ],
  },
  /** p = 0 when the frame top reaches 72 % of the viewport; p = 1 when its centre reaches 40 %. Spec 07 §7 proposed
   *  85 %; visual verification showed the first turns happening with the book half below the fold (D-029). */
  progress: { startAt: 0.72, endAt: 0.4 },
};

/**
 * 08 Leadership. TEMPORARY: partner names, descriptions and photographs are placeholders — no participation,
 * partnership or affiliation is stated. Photographs are NASA public-domain documentary images (LEAD-01…04) used
 * only as stand-ins; credits are in docs/ASSET-MANIFEST.md (no on-page captions, D-035). Count is content-driven (reference 4).
 */
export type Partner = { id: string; width: 'wide' | 'narrow'; leadIn: string; body: string; legal?: string;
  image: { base: string; alt: string; focus?: string } };
export const leadership = {
  header: 'Leadership and partners.',
  label: 'Partner organisations',
  partners: [
    { id: 'p1', width: 'wide', leadIn: 'Partner organisation one.', body: 'One of the organisations Adam works alongside, and the part he plays in its work.', image: { base: '/media/leadership/p1', alt: 'Engineers in clean-room suits gather around a rover chassis on a test floor.' } },
    { id: 'p2', width: 'narrow', leadIn: 'Partner two.', body: 'The work, and why it matters.', image: { base: '/media/leadership/p2', alt: 'Two engineers in clean-room suits blast carbon-dioxide snow across a gold-coated test mirror.' } },
    { id: 'p3', width: 'wide', leadIn: 'Partner three.', body: 'A third organisation, and what the partnership makes possible.', image: { base: '/media/leadership/p3', alt: 'Two technicians in clean-room suits assemble hardware at a laboratory bench.' } },
    { id: 'p4', width: 'wide', leadIn: 'Partner four.', body: 'A fourth partner, and the problem the work set out to solve.', image: { base: '/media/leadership/p4', alt: 'Technicians work inside the open fuselage of a large aircraft in a hangar.' } },
  ] as Partner[],
};

export type Link = { label: string; href: string };

/** 09 Contact — PROVISIONAL (D-041, replaces the "More to come." close). The form has no endpoint yet: submitting
 *  validates and reports that nothing was sent. Set `endpoint` once a form service is chosen. */
/** D-042 folios: an editorial running line at the top of each section (typewriter metadata, as in the moodboard). */
export const folios: Record<string, [string, string]> = {
  information: ['Intro', 'Made with care'],
  history: ['History', 'The story so far'],
  projects: ['Projects', 'Selected work'],
  'side-quests': ['Side quests', 'Made for fun'],
  'my-book': ['Writing', 'In the works'],
  leadership: ['Leadership', 'Partners'],
  contact: ['Contact', 'Say hello'],
};

export const contact = {
  header: 'Get in touch.',
  body: 'For projects, speaking and the book, send a note.',
  endpoint: '',
  submit: 'Send message',
  pending: 'The form isn\u2019t connected yet, so nothing was sent.',
};

/** 10 Footer — PROVISIONAL (spec 10). Links render only when configured; no social profiles or contacts are invented. */
export const footer = {
  name: 'Adam Wilson',
  note: '',
  links: [] as Link[],          // filled from the nav (D-040) in footer.ts; no social profiles are invented
};
