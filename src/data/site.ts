// All site copy lives here. Edit this file to change text; the components only lay it out.

export const site = {
  name: 'Alexandre Chamoun',
  first: 'Alexandre',
  last: 'Chamoun',
  url: 'https://alexchamoun.netlify.app',
  title: 'Alexandre Chamoun: software, then I try to break it',
  description:
    'Software engineering co-op student at Concordia and cybersecurity intern at Air Canada. I build products, then I try to break them.',
  location: 'Montréal, Canada',
  email: 'alexandrechamoun@gmail.com',
  github: 'https://github.com/alexandrechamoun',
  githubUser: 'alexandrechamoun',
  linkedin: 'https://www.linkedin.com/in/alexandre-chamoun-474243295/',
  resume: '/resume.pdf',
  // Hero thesis: plain part, then the italic part.
  thesis: ['I build software, then', 'try to break it.'],
  roles: [
    'Software Engineering Co-op, Concordia University',
    'Cybersecurity Engineering Intern, Air Canada',
    'Founder, Tally',
  ],
};

// Side A / side B numbering, like a record sleeve.
export const photo = {
  alt: 'Alexandre from behind at a Pioneer DJ controller, facing a crowded dance floor lit in blue and pink. The crowd is blurred.',
  caption: 'Watch the floor, not the decks.',
  meta: 'Behind the decks, January 2024',
};

export const chapters = [
  { id: 'start', label: 'Start', idx: '00' },
  { id: 'work', label: 'Work', idx: 'A1' },
  { id: 'experience', label: 'Experience', idx: 'A2' },
  { id: 'certs', label: 'Credentials', idx: 'B1' },
  { id: 'about', label: 'About', idx: 'B2' },
  { id: 'contact', label: 'Contact', idx: 'B3' },
];

export type Project = {
  id: string;
  year: string;
  lang: string;
  title: string;
  short: string;
  blurb: string;
  tag: string;
  result: string;
  built: string;
  why: string;
  stats: { n: string; l: string }[];
  links: { label: string; href: string }[];
  diagram: 'agent' | 'tally' | 'lockedin' | 'fraud';
  shot?: { name: string; w: number; h: number; alt: string };
  logo?: string;
};

export const projects: Project[] = [
  {
    id: 'vuln-agent',
    year: '2026',
    lang: 'React · Claude API',
    title: 'AI Vulnerability Finder',
    short: 'AI Vulnerability Finder · Air Canada',
    blurb: 'Claude agent that ranks OT assets against known CVEs',
    tag: 'An AI agent that matches aircraft, cargo and building systems to known CVEs. Built for Air Canada’s OT security team.',
    result:
      'Across the first rollout of +700 assets, the agent matched each asset’s firmware to known CVEs, ranked them by CVSS severity, asset criticality and exposure, and wrote each finding up in plain language with remediation steps, ready for the report. Checked side by side against a standard AI search, it matched every confirmed finding and surfaced 2–3× more confirmed vulnerabilities.',
    built:
      'React (JSX) on the Claude API with tool calling. The agent decides which source to query: the Nozomi Networks asset inventory, cloud findings, or the NVD/CVE database.',
    why:
      'OT findings are only useful if someone can act on them. The agent only confirms a CVE when the evidence supports it, and marks the rest as needing review instead of guessing. Measured against a standard AI search, it caught everything that search confirmed, and more.',
    stats: [
      { n: '+700', l: 'assets in first rollout' },
      { n: '2–3×', l: 'more confirmed CVEs' },
      { n: '3', l: 'data sources as tools' },
    ],
    links: [],
    diagram: 'agent',
    logo: '/img/logos/air-canada.png',
  },
  {
    id: 'tally',
    year: '2026 →',
    lang: 'TypeScript · Supabase',
    title: 'Tally',
    short: 'Tally',
    blurb: 'Time tracking and invoicing SaaS, in production',
    tag: 'Multi-tenant time tracking and invoicing for Canadian firms. In daily production.',
    result:
      '25+ people log their time in Tally every day. Each company’s data is isolated at the database level, billing runs on Stripe per seat, and a lapsed account turns read-only instead of losing its data.',
    built:
      'React and TypeScript on PostgreSQL/Supabase: authentication, organizations and role-based access, with Row-Level Security enforcing organization-level isolation. Stripe webhooks keep subscription status in sync; nightly encrypted pg_dump backups run on GitHub Actions with 30-day retention.',
    why:
      'It started as an internal tool to replace third-party SaaS, saving about ten hours a week of spreadsheet work. Then it became a product other firms can use.',
    stats: [
      { n: '25+', l: 'daily users' },
      { n: 'RLS', l: 'per-organization isolation' },
      { n: '30', l: 'days of encrypted backups' },
    ],
    links: [{ label: 'tallycanada.ca', href: 'https://tallycanada.ca' }],
    diagram: 'tally',
    logo: '/img/logos/tally.png',
    shot: { name: 'tally', w: 1566, h: 625, alt: 'The Tally homepage: a timesheet with a day of entries across four client projects, totalling six hours.' },
  },
  {
    id: 'lockedin',
    year: '2025',
    lang: 'React · TypeScript',
    title: 'LockedIn AI',
    short: 'LockedIn AI',
    blurb: 'Fantasy football assistant built on league data',
    tag: 'A fantasy football assistant that reads your league and recommends a lineup.',
    result:
      'Shipped to production on a custom domain with auth, Postgres and Stripe subscriptions, and reached 100+ organic visitors without paid promotion.',
    built:
      'Ingests league data from the Sleeper and ESPN APIs and generates lineup recommendations through the OpenAI API. Supabase handles auth and Postgres; Stripe handles subscriptions.',
    why:
      'Most fantasy advice is generic. The point was advice that starts from your roster, your league’s scoring and this week’s matchups.',
    stats: [
      { n: '100+', l: 'organic visitors' },
      { n: '2', l: 'league APIs ingested' },
      { n: '1', l: 'custom domain in production' },
    ],
    links: [{ label: 'lockedinsports.dev', href: 'https://lockedinsports.dev' }],
    diagram: 'lockedin',
    logo: '/img/logos/lockedin.png',
    shot: { name: 'lockedin', w: 1576, h: 804, alt: 'LockedIn AI tools page, showing Draft Guru with league size, draft position, scoring and roster format inputs.' },
  },
  {
    id: 'fraud',
    year: '2026',
    lang: 'Python · scikit-learn',
    title: 'Fraud detection',
    short: 'Fraud detection',
    blurb: 'ML pipeline for imbalanced card transactions',
    tag: 'A machine-learning pipeline that finds fraudulent card transactions in a heavily imbalanced dataset.',
    result:
      'On 284,807 real transactions, where fraud is a tiny fraction of the rows, the Random Forest caught 82% of fraud with 82% precision.',
    built:
      'pandas and scikit-learn. SMOTE oversampling to rebalance the training set, a Random Forest classifier, and evaluation on held-out data.',
    why:
      'With imbalanced data, a model can score high accuracy by never predicting fraud at all. The project is about measuring the right thing.',
    stats: [
      { n: '284,807', l: 'transactions' },
      { n: '82%', l: 'precision and recall' },
      { n: 'SMOTE', l: 'class rebalancing' },
    ],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/alexandrechamoun/fraud-detection' }],
    diagram: 'fraud',
  },
];

export const about = {
  lede:
    'I am a software engineering co-op student at Concordia, a cybersecurity intern at Air Canada, and the founder of Tally. Before any of that, I was behind the decks.',
  body:
    'DJing taught me the standard: the mix cannot drop, because the room hears every mistake. I build software the same way, then I try to break it before anyone else does. An agent that checks its own findings against analysts. A billing system that fails safe. A model scored on what actually matters.',
  dims: [
    { t: 'Engineer', d: 'Full-stack. TypeScript, React, Python, Java, SQL. Happiest when the database enforces the rules.' },
    { t: 'Security', d: 'OT and cloud security at Air Canada: Nozomi Networks, Orca Security, Akamai DNS, Cortex XSIAM.' },
    { t: 'Founder', d: 'Tally: time tracking and invoicing, built, sold and supported by me.' },
    { t: 'Coordinator', d: 'Two years running translation pipelines at Centrik. Deadlines are a feature.', more: false },
    { t: 'DJ', d: 'Self-employed in Montréal from 2022 to 2025. Weddings, parties, live events.', more: true },
  ],
  history: [
    { org: 'Air Canada', mono: 'AC', logo: '/img/logos/air-canada.png', role: 'Cybersecurity Engineering / Analyst Intern', when: 'Aug 2026 – Dec 2026', note: 'OT and cloud security. Built the vulnerability finder.' },
    { org: 'Torchia Communications', mono: 'TC', logo: '/img/logos/torchia.png', role: 'Software Development Intern, Internal Tools', when: 'May 2025 – Aug 2025', note: 'Replaced third-party SaaS with an in-house time and project platform.' },
    { org: 'Concordia University', mono: 'CU', logo: '/img/logos/concordia.png', role: 'B.Eng. Software Engineering, Co-op', when: '2025 – 2029', note: 'Gina Cody School of Engineering and Computer Science.' },
    { org: 'Centrik Translations', mono: 'CT', logo: '/img/logos/centrik.png', role: 'Project Coordinator', when: 'May 2023 – Apr 2025', note: 'End-to-end translation pipelines, on-time delivery.' },
    { org: 'John Abbott College', mono: 'JA', logo: '/img/logos/john-abbott.png', role: 'DEC, Social Science with Math', when: '2023 – 2025', note: 'Honour Roll.' },
    { org: 'Self-employed', mono: '', logo: '', role: 'DJ', when: '2022 – 2025', note: 'Live events across Montréal.' },
  ],
};

export const certs = {
  intro: 'In security, trust is something you verify. These are the ones I have earned, newest first.',
  items: [
    { date: '2026.12', name: 'Generative AI Essentials: Using LLMs to Work with Data', issuer: 'IBM SkillsBuild', group: 'AI', status: 'passed', logo: '/img/logos/ibm-skillsbuild.png', href: 'https://www.credly.com/badges/5f66afba-07b7-4430-b6e9-2f93b1d39b91' },
    { date: '2026.11', name: 'Fortinet Certified Fundamentals, NSE 2', issuer: 'Fortinet', logo: '/img/logos/fortinet.png', group: 'Security', status: 'passed' },
    { date: '2026.10', name: 'Fortinet Certified Fundamentals, NSE 1', issuer: 'Fortinet', logo: '/img/logos/fortinet.png', group: 'Security', status: 'passed' },
    { date: '2026.05', name: 'AWS Cloud Practitioner Essentials', issuer: 'Amazon Web Services', group: 'Cloud', status: 'completed' },
    { date: 'next', name: 'AWS Certified Solutions Architect – Associate', issuer: 'Amazon Web Services', group: 'Cloud', status: 'in progress' },
  ],
};

export const sets = {
  lede:
    'Before the code there were the decks. A set is judged live: no undo, no second take, and the room tells you right away whether it worked. Still the most honest test I know.',
  cards: [
    { t: 'DJing', d: 'Self-employed from 2022 to 2025, playing parties and live events across Montréal.' },
    { t: 'Building', d: 'Most of what is on this page started as a side project after class or after work.' },
  ],
};

export const contact = {
  lede:
    'If any of this is useful to you, or you are hiring for Summer 2027 in software, security or anything technical, write to me. Open to relocating anywhere in Canada or the US.',
  elsewhere: [
    { label: 'Tally', href: 'https://tallycanada.ca' },
    { label: 'LockedIn AI', href: 'https://lockedinsports.dev' },
  ],
};
