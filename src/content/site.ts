// Site copy and data. Text in [brackets] is placeholder copy from the mockups.

// Stands in for the intro and every case study film. Swap a video by giving its entry its own key.
const PLACEHOLDER_VIDEO = 'work/rune/walkthrough';

export const profile = {
  name: 'Brandon Arthur',
  role: 'Forward deployed designer',
  headline: ['Products,', 'shaped by brand.'],
  whyLabel: 'Why work with me',
  why: 'I’ve co-founded two startups, so I design like an owner. I take products from rough idea to shipped, covering strategy, UX, UI and brand, with AI speeding up the build. You get fewer handoffs, faster decisions and one cohesive product.',
  status: 'Product Design @ Enertiv',
  focus: 'Product + brand',
  // `scene` is the scan behind the hero; `still` replaces it where 3D can't run.
  intro: {label: 'Intro', duration: '1:30', mediaKey: PLACEHOLDER_VIDEO, scene: '/scenes/hero.glb', still: '/scenes/hero.webp'},
  // Shown in the header with its live weather.
  location: {label: 'Boulder, CO', lat: 40.015, lon: -105.2705},
};

export type CaseStudy = {
  slug: string;
  index: string;
  name: string;
  tagline: string;
  /** Shown until there is a video; then its real length is. */
  duration: string;
  logoLabel: string;
  problem: string;
  whatIDid: string;
  outcome: string;
  facts: {label: string; value: string}[];
  /** Media keys from media/manifest.json, once uploaded. */
  videoKey?: string;
  imageKeys?: string[];
  /** Shown as a card on the homepage. */
  featured: boolean;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: 'openpage',
    index: '001',
    name: 'OpenPage',
    tagline: 'Web3 community management',
    duration: '2:40',
    videoKey: PLACEHOLDER_VIDEO,
    logoLabel: 'OpenPage logo',
    problem: '[About 40 words. What was broken, for whom, and why it mattered to the business.]',
    whatIDid: '[About 60 words. The key decisions you made, and where your brand background changed the outcome.]',
    outcome: 'Raised a $1.1M seed round. [Add what shipped and what changed.]',
    facts: [
      {label: 'Company', value: 'OpenPage'},
      {label: 'Role', value: 'Co-founder, design'},
      {label: 'Team', value: '[Team]'},
      {label: 'Year', value: '[Year]'},
    ],
    featured: true,
  },
  {
    slug: 'radar-relay',
    index: '002',
    name: 'Radar Relay',
    tagline: '[One-line description]',
    duration: '3:00',
    videoKey: PLACEHOLDER_VIDEO,
    logoLabel: 'Radar Relay logo',
    problem: '[About 40 words. What was broken, for whom, and why it mattered to the business.]',
    whatIDid: '[About 60 words. The key decisions you made, and where your brand background changed the outcome.]',
    outcome: 'Acquired in 2020. [Add what shipped and what changed.]',
    facts: [
      {label: 'Company', value: 'Radar Relay'},
      {label: 'Role', value: '[Role]'},
      {label: 'Team', value: '[Team]'},
      {label: 'Year', value: '[Year]'},
    ],
    featured: true,
  },
  {
    slug: 'newform',
    index: '003',
    name: 'Newform',
    tagline: '[One-line description]',
    duration: '2:15',
    videoKey: PLACEHOLDER_VIDEO,
    logoLabel: 'Newform logo',
    problem: '[About 40 words. What was broken, for whom, and why it mattered to the business.]',
    whatIDid: '[About 60 words. The key decisions you made, and where your brand background changed the outcome.]',
    outcome: '[What shipped and what changed.]',
    facts: [
      {label: 'Company', value: 'Newform'},
      {label: 'Role', value: '[Role]'},
      {label: 'Team', value: '[Team]'},
      {label: 'Year', value: '[Year]'},
    ],
    featured: false,
  },
];

export const outcomes = {big: '$1.1M', bigLabel: 'raised in seed funding', note: '+ 1 acquisition', noteRight: 'Radar Relay, 2020'};

export const skills = [
  {name: 'AI prototyping + build', value: 40},
  {name: 'Product UX', value: 20},
  {name: 'Brand', value: 15},
  {name: 'UI', value: 15},
  {name: 'Strategy', value: 10},
];

export const industries = [
  {name: 'Web3 / crypto', projects: 14},
  {name: 'Consumer apps', projects: 8},
  {name: 'Dev tools', projects: 6},
  {name: 'Energy', projects: 5},
  {name: 'Health', projects: 4},
  {name: 'Food + beverage', projects: 3},
];

export type Highlight = {
  client: string;
  industry: string;
  kind: 'product' | 'brand';
  /** Image or loop key from media/manifest.json, once uploaded. */
  mediaKey?: string;
};

// Order and sizes follow the D8 bento: the first and last items are the large tiles.
// [Check each kind and industry: these were guessed from the client names.]
export const highlights: Highlight[] = [
  {client: 'Sparkswap', industry: 'Web3 / crypto', kind: 'product'},
  {client: 'Laser Wallet', industry: 'Web3 / crypto', kind: 'product'},
  {client: 'Webflow', industry: 'Dev tools', kind: 'product'},
  {client: 'Pulse AI', industry: '[Industry]', kind: 'product'},
  {client: 'Codelab 303', industry: '[Industry]', kind: 'brand'},
  {client: 'Maiven Energy', industry: 'Energy', kind: 'brand'},
  {client: 'Avicast', industry: '[Industry]', kind: 'product'},
  {client: 'Palaidin', industry: '[Industry]', kind: 'brand'},
  {client: 'New Belgium', industry: 'Food + beverage', kind: 'brand'},
];

export const about = {
  statement:
    'I help early-stage teams turn rough ideas into shipped, on-brand products, scoping design to the stage the company is in. Two-time co-founder.',
  facts: [
    {label: 'Role', value: 'Forward deployed designer'},
    {label: 'Background', value: 'Brand + product'},
    {label: 'Based', value: 'Boulder, CO'},
    {label: 'Tools', value: 'AI agents, Figma, Webflow'},
  ],
};

export const contactLinks = [
  {label: 'hi@brandonarthur.xyz', href: 'mailto:hi@brandonarthur.xyz'},
  {label: 'LinkedIn', href: 'https://www.linkedin.com/in/brandonarthurroth'},
  {label: 'Résumé / CV', href: '#'},
  {label: 'GitHub', href: 'https://github.com/brwndo'},
];
