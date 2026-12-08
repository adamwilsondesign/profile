/**
 * Homepage content configuration — every field is replaceable without code changes.
 * TEMPORARY: all copy and media below are placeholders for review (see docs/ASSET-MANIFEST.md).
 */
export const BP = {
  small: '(max-width: 734px)',
  medium: '(min-width: 735px) and (max-width: 1068px)',
  large: '(min-width: 1069px)',
  // Reference stacks the hero on touch tablets too (measured at 768×1024 touch).
  heroStacked: '(max-width: 734px), (max-width: 1068px) and (hover: none) and (pointer: coarse)',
} as const;

export const hero = {
  logo: { src: '/brand/logo-temporary.svg', label: 'Adam Wilson', temporary: true },
  headline: ['Designing what', 'comes next.'],
  body: 'I design products, brands and the teams that make them. This is a working draft of my site — the words and pictures here are placeholders while the real story is written.',
  video: {
    label: 'aurora video',
    sources: [
      { query: BP.small, src: '/media/hero/aurora-small.mp4', poster: '/media/hero/aurora-small.jpg' },
      { query: '(max-width: 1068px)', src: '/media/hero/aurora-medium.mp4', poster: '/media/hero/aurora-medium.jpg' },
      { query: 'all', src: '/media/hero/aurora-large.mp4', poster: '/media/hero/aurora-large.jpg' },
    ],
  },
  attribution: { text: 'Aurora australis seen from the ISS — NASA', href: 'https://images.nasa.gov/details/jsc2022m000172_Earth_in_4K_Expedition_65_Edition' },
};

/**
 * 02 Logo strip. TEMPORARY: fictional placeholder wordmarks — NOT real companies, NOT affiliations.
 * Replace with approved SVG marks: { name, svg: '<svg…>' , scale? }. `scale` normalises optical weight.
 */
export type LogoMark = { name: string; style: 'sans-bold' | 'sans-light-caps' | 'sans-tight' | 'mono-caps' | 'italic'; glyph?: 'dot' | 'ring' | 'bars' | 'leaf' | 'tri'; scale?: number; svg?: string };
export const logoStrip = {
  label: 'Companies I have worked with (temporary placeholders)',
  speed: { desktop: 34, small: 26 },  // px per second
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
  ] as LogoMark[],
};
