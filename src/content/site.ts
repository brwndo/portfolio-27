// Site copy and data. Text in [brackets] is placeholder copy from the mockups.

export const profile = {
  name: 'Brandon Arthur',
  role: 'Forward deployed designer / Boulder, CO',
  headline: ['Products,', 'shaped by brand.'],
  whyLabel: 'Why work with me',
  why: 'I’ve co-founded two startups, so I design like an owner. I take a product from rough idea to shipped, covering strategy, UX, UI and brand in one pass, with AI tools doing the heavy lifting from prototype to production. You get fewer handoffs, faster decisions and a product that looks and feels like one company, from the first pitch deck to the live app.',
  status: 'Product Design @ Enertiv',
  focus: 'Product + brand',
  intro: {label: 'Intro', duration: '1:30', mediaKey: 'intro'},
  // Boulder, CO, for the live weather in the header.
  location: {lat: 40.015, lon: -105.2705},
};

export type CaseStudy = {
  slug: string;
  index: string;
  name: string;
  tagline: string;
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
  index: string;
  caption: string;
  kind: 'product' | 'brand';
  /** Image or loop key from media/manifest.json, once uploaded. */
  mediaKey?: string;
};

// Order and sizes follow the D8 bento: items 000 and 008 are the large tiles.
// [Check each kind: these were guessed from the captions.]
export const highlights: Highlight[] = [
  {index: '000', caption: 'Sparkswap · UI/UX, brand', kind: 'product'},
  {index: '001', caption: 'Laser Wallet', kind: 'product'},
  {index: '002', caption: 'Webflow', kind: 'product'},
  {index: '003', caption: 'Pulse AI', kind: 'product'},
  {index: '004', caption: 'Codelab 303', kind: 'brand'},
  {index: '005', caption: 'Maiven Energy', kind: 'brand'},
  {index: '006', caption: 'Avicast', kind: 'product'},
  {index: '007', caption: 'Palaidin', kind: 'brand'},
  {index: '008', caption: 'New Belgium · Art direction', kind: 'brand'},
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
