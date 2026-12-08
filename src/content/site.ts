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
