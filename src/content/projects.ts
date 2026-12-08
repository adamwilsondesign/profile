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
  caseStudy: { demo: true; title: string; intro: string };  // expanded in Stage 11
}
const img = (n: string, portraitMedium = false) => [
  { query: '(max-width: 734px)', src: `/media/projects/${n}-small.jpg` },
  ...(portraitMedium ? [{ query: '(max-width: 1068px) and (orientation: portrait)', src: `/media/projects/${n}-medium.jpg` }] : []),
  { query: 'all', src: `/media/projects/${n}-large.jpg` },
];
export const projects: Project[] = [
  { id: 'halcyon', name: 'Halcyon', layout: 'full',
    home: { tone: 'dark', cta: 'Learn more about Halcyon', visual: { kind: 'video', playOnce: true, alt: 'Three phones showing the Halcyon money app: balance, spending and savings goals.',
      sources: [{ query: '(max-width: 734px)', src: '/media/projects/halcyon-small.mp4', poster: '/media/projects/halcyon-small.jpg' }, { query: 'all', src: '/media/projects/halcyon-large.mp4', poster: '/media/projects/halcyon-large.jpg' }] } },
    caseStudy: { demo: true, title: 'Halcyon', intro: '' } },
  { id: 'field-notes', name: 'Field Notes Press', layout: 'half',
    home: { tone: 'light', cta: 'Learn more about Field Notes Press', visual: { kind: 'image', alt: 'Three Field Notes Press book jackets in vermilion, navy and saffron.', sources: img('fieldnotes') } },
    caseStudy: { demo: true, title: 'Field Notes Press', intro: '' } },
  { id: 'tidewater', name: 'Tidewater', layout: 'half',
    home: { tone: 'dark', cta: 'Learn more about Tidewater', visual: { kind: 'animation', component: 'tidewater', alt: 'Animated ocean-current streamlines flowing over temperature contours.' } },
    caseStudy: { demo: true, title: 'Tidewater', intro: '' } },
  { id: 'northline', name: 'Northline', layout: 'full',
    home: { tone: 'light', cta: 'Learn more about Northline', visual: { kind: 'image', alt: 'A Northline transit map with a black platform sign for Harbour station.', sources: img('northline', true) } },
    caseStudy: { demo: true, title: 'Northline', intro: '' } },
];
const layouts = projects.map(p => p.layout).join(',');
if (projects.length !== 4 || layouts !== 'full,half,half,full') throw new Error('Projects must be exactly four: full, half, half, full');
