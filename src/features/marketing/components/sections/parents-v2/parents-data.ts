export type CoverKind = 'book' | 'wb' | 'land' | 'phone';

export interface ParentCoverItem {
  img: string;
  kind: CoverKind;
}

export interface ParentCatalogItem {
  id: string;
  backendSlug?: string;
  covers?: ParentCoverItem[];
  title: string;
  sub: string;
  cover: string;
  bg: string;
  ink: string;
  inside: string[];
  price: number;
  sep?: number;
  kind: 'add' | 'reserve' | 'link';
  ribbon?: string;
  detail?: string;
  href?: string;
  when?: string;
  stage: number;
  digital?: boolean;
  note?: string;
}

export type StageItemPreview =
  | {
      kind: 'db';
      slug: string;
    }
  | {
      kind: 'reserve';
      id: string;
      title: string;
      bg: string;
      meta: string;
    };

export interface StageDef {
  n: number;
  name: string;
  ages: string;
  bg: string;
  ink: string;
  tag: string;
  qs: string[];
  href: string;
  status: string;
  flex: number;
  items: StageItemPreview[];
}

export const IMG_BASE = '/all-products-template/img';

export function formatInr(value: number): string {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export const PARENT_CATALOG: Record<string, ParentCatalogItem> = {
  'gigi-hernext': {
    id: 'gigi-hernext',
    backendSlug: 'complete-growth-bundle',
    covers: [
      { img: `${IMG_BASE}/cover-aa.webp`, kind: 'book' },
      { img: `${IMG_BASE}/cover-fg.webp`, kind: 'wb' },
      { img: `${IMG_BASE}/hernext-screen.webp`, kind: 'phone' },
    ],
    title: 'Gigi set + GirlHood: HerNext',
    sub: 'Book, workbook and the online course',
    cover: 'Gigi + HerNext',
    bg: '#F7B4C3',
    ink: '#7A1F3D',
    inside: [
      'Everything in the Starter Set',
      'HerNext: 15 video lessons, games, badges',
      'She starts today, before the box arrives',
    ],
    price: 1099,
    sep: 1347,
    kind: 'add',
    ribbon: 'Best value',
    detail: '/gigi-the-awkward-age-book',
    stage: 3,
  },
  'gigi-set': {
    id: 'gigi-set',
    backendSlug: 'print-reader-bundle',
    covers: [
      { img: `${IMG_BASE}/cover-aa.webp`, kind: 'book' },
      { img: `${IMG_BASE}/cover-fg.webp`, kind: 'wb' },
    ],
    title: 'Gigi: The Awkward Age + Gigi Field Guide',
    sub: 'Awkward Age Starter Set · ages 10–14',
    cover: 'Gigi',
    bg: '#CDBDF0',
    ink: '#3F2C6E',
    inside: [
      '230-page illustrated book, 9 chapters',
      'Gigi Field Guide: 90-page workbook',
      'Free first lesson of HerNext',
    ],
    price: 799,
    sep: 848,
    kind: 'add',
    detail: '/gigi-the-awkward-age-book',
    stage: 3,
  },
  'bubble-set': {
    id: 'bubble-set',
    backendSlug: 'my-body-my-bubble-ebook',
    covers: [{ img: `${IMG_BASE}/cover-bb.webp`, kind: 'land' }],
    title: 'My Body, My Bubble + Tara’s workbook',
    sub: 'Little Me Starter Set · ages 6–8',
    cover: 'My Body, My Bubble',
    bg: '#FFD2B0',
    ink: '#7A3A10',
    inside: [
      'Picture book: her body, safe touch, who to tell',
      'Tara’s workbook to practise it',
      'Start-here card, a card for her, stickers',
    ],
    price: 599,
    sep: 648,
    kind: 'add',
    detail: '/all-products',
    stage: 1,
  },
  'bday-bubble': {
    id: 'bday-bubble',
    backendSlug: 'my-body-my-bubble-ebook',
    covers: [{ img: `${IMG_BASE}/cover-bb.webp`, kind: 'land' }],
    title: 'Birthday Stage Gift · Little Me',
    sub: 'For girls turning 6, 7 or 8',
    cover: 'Happy Birthday',
    bg: '#FFD2B0',
    ink: '#7A3A10',
    inside: [
      'Little Me Starter Set',
      'Gift wrap and a ribbon',
      'A “Welcome to 6, 7 or 8” card',
    ],
    price: 698,
    kind: 'add',
    stage: 1,
  },
  'bday-gigi': {
    id: 'bday-gigi',
    backendSlug: 'print-reader-bundle',
    covers: [
      { img: `${IMG_BASE}/cover-aa.webp`, kind: 'book' },
      { img: `${IMG_BASE}/cover-fg.webp`, kind: 'wb' },
    ],
    title: 'Birthday Stage Gift · The Awkward Age',
    sub: 'For girls turning 10 to 14',
    cover: 'Welcome to 10',
    bg: '#CDBDF0',
    ink: '#3F2C6E',
    inside: [
      'Gigi Starter Set',
      'Gift wrap and a ribbon',
      'A “Welcome to 10” card (or 11 to 14)',
    ],
    price: 898,
    kind: 'add',
    ribbon: 'Most gifted',
    stage: 3,
  },
  's3-kit': {
    id: 's3-kit',
    title: 'Awkward Age Stage Kit',
    sub: 'Ages 10–14',
    cover: 'Awkward Age Kit',
    bg: '#C2B0EA',
    ink: '#3F2C6E',
    inside: ['Gigi Starter Set', 'First Period Care Kit', 'Before You Talk to Her'],
    price: 1899,
    sep: 2196,
    kind: 'reserve',
    when: 'Mar 2027',
    stage: 3,
  },
  btth: {
    id: 'btth',
    title: 'Before You Talk to Her',
    sub: 'For parents of girls 6–14',
    cover: 'Before You Talk to Her',
    bg: '#F3E6C8',
    ink: '#6B4A12',
    inside: [
      'A book for you, not for her',
      'What to say at each age, in plain words',
    ],
    price: 449,
    kind: 'reserve',
    when: 'Feb 2027',
    stage: 0,
  },
  'roadmap-set': {
    id: 'roadmap-set',
    title: 'My Body, My Roadmap + workbook',
    sub: 'Getting Ready Starter Set · ages 8–10',
    cover: 'My Body, My Roadmap',
    bg: '#AEE0C8',
    ink: '#14523E',
    inside: [
      'Illustrated book on body changes and periods',
      'Workbook to make it hers',
    ],
    price: 699,
    sep: 748,
    kind: 'reserve',
    when: 'Mar 2027',
    stage: 2,
  },
  carekit: {
    id: 'carekit',
    title: 'First Period Care Kit',
    sub: 'For girls 8–14',
    cover: 'Care Kit',
    bg: '#F7B4C3',
    ink: '#7A1F3D',
    inside: [
      'Pouch, teen pads and a heat patch',
      'Spare-underwear pouch, disposal bags',
      '“What to expect” card and a note from you',
    ],
    price: 899,
    kind: 'reserve',
    when: 'Mar 2027',
    stage: 0,
  },
  pace: {
    id: 'pace',
    title: 'Love, Pressure and Your Pace',
    sub: 'Ages 15–18',
    cover: 'Your Pace',
    bg: '#A9CFEA',
    ink: '#1F4F7A',
    inside: ['Relationships, pressure, independence', 'Written for older teens'],
    price: 449,
    kind: 'reserve',
    when: '2028',
    stage: 4,
  },
};

export const LOVED_IDS = ['gigi-hernext', 'gigi-set', 'bubble-set'];
export const SOON_IDS = ['btth', 'roadmap-set', 'carekit', 's3-kit'];

export const STAGES: StageDef[] = [
  {
    n: 1,
    name: 'Little Me',
    ages: '6–8',
    bg: '#FFE3CC',
    ink: '#9A4A16',
    tag: 'Her body belongs to her. Let’s say it out loud, early.',
    qs: [
      'Whose body is it?',
      'What is safe touch?',
      'Who do I tell?',
      'Can I keep a secret from Mumma?',
    ],
    href: '/all-products',
    status: 'Available now',
    flex: 2,
    items: [
      {
        kind: 'db',
        slug: 'my-body-my-bubble-ebook',
      },
      {
        kind: 'reserve',
        id: 'bubble-print-set',
        title: 'My Body, My Bubble Book + Tara’s Workbook',
        bg: '#FFD2B0',
        meta: 'Coming soon · reserve free',
      },
    ],
  },
  {
    n: 2,
    name: 'Getting Ready',
    ages: '8–10',
    bg: '#D4EFE4',
    ink: '#24735A',
    tag: 'Changes are coming. Let her hear it from you first.',
    qs: [
      'Why is my body changing?',
      'What is a period?',
      'Will it hurt?',
      'Why is my friend taller than me?',
    ],
    href: '#coming-soon',
    status: 'Coming soon',
    flex: 2,
    items: [
      {
        kind: 'reserve',
        id: 'roadmap-ebook',
        title: 'My Body, My Roadmap eBook',
        bg: '#AEE0C8',
        meta: 'Coming soon · reserve free',
      },
      {
        kind: 'reserve',
        id: 'roadmap-set',
        title: 'My Body, My Roadmap Book + Workbook',
        bg: '#9ED6BE',
        meta: 'Coming soon · reserve free',
      },
    ],
  },
  {
    n: 3,
    name: 'The Awkward Age',
    ages: '10–14',
    bg: '#E3DAF5',
    ink: '#5A4385',
    tag: 'Periods, feelings, friends, phones. She has questions she won’t ask.',
    qs: [
      'Is this normal?',
      'What if it starts at school?',
      'Why do I feel like this?',
      'How do I say no to a friend?',
    ],
    href: '/gigi-the-awkward-age-book',
    status: 'Most loved',
    flex: 4,
    items: [
      {
        kind: 'db',
        slug: 'the-awkward-age-book',
      },
      {
        kind: 'db',
        slug: 'print-reader-bundle',
      },
      {
        kind: 'db',
        slug: 'girlhood-hernext-foundation',
      },
      {
        kind: 'db',
        slug: 'the-awkward-age-ebook',
      },
    ],
  },
];

export const BOX_ITEMS = [
  'A discreet outer box, with a neutral sender name if you like',
  '“Start here” card for you, with the first 10-minute conversation',
  'A card for her, written by Gigi or Tara',
  'A sticker sheet that makes the workbook hers',
  'A QR code to start HerNext’s first lesson free',
  'An invoice without prices, for gifts',
];

export const TRUST_PROMISES = [
  {
    title: 'Expert-reviewed',
    desc: 'Every fact is checked by doctors, child psychologists and counsellors.',
    bg: '#D8ECF8',
    icon: 'shield' as const,
  },
  {
    title: 'Nothing explicit',
    desc: 'Age-right words and pictures. Look inside every book before you buy.',
    bg: '#FDEFF0',
    icon: 'heart' as const,
  },
  {
    title: 'Her privacy, respected',
    desc: 'In HerNext you see her progress, never her private answers or diary.',
    bg: '#E3DAF5',
    icon: 'lock' as const,
  },
  {
    title: 'Right for her age',
    desc: 'If it turns out to be the wrong stage, swap it within 15 days.',
    bg: '#D4EFE4',
    icon: 'check' as const,
  },
];

export const PARENT_REVIEWS = [
  {
    quote: '“Reading this with my daughter turned awkward questions into honest chats.”',
    by: 'Ananya S., parent of a 12-year-old · Mumbai',
    bg: '#FFF4C7',
    rot: '-1.5deg',
  },
  {
    quote: '“My Body, My Bubble gave us simple, gentle words to talk about safe touch without fear.”',
    by: 'Meera K., parent of a 7-year-old · Bengaluru',
    bg: '#E3DAF5',
    rot: '1deg',
  },
  {
    quote: '“She loved the HerNext activities and finally came to me with her period questions.”',
    by: 'Pooja N., parent of an 11-year-old · Delhi',
    bg: '#FFE3CC',
    rot: '-1deg',
  },
];

export const PARENT_FAQS = [
  {
    q: 'Is it too early for her?',
    a: 'Take the 2-minute stage quiz, or look inside each book. Every product is written for one age band, and our experts explain why that age.',
  },
  {
    q: 'Is it accurate and safe?',
    a: 'Every page is reviewed by doctors, child psychologists and counsellors. There is nothing explicit.',
  },
  {
    q: 'Will it be embarrassing when it arrives?',
    a: 'It comes in a plain outer box. You can choose a neutral sender name, and gifts ship with an invoice without prices.',
  },
  {
    q: 'Will she actually use it?',
    a: 'The workbooks and HerNext are hands-on, and your start-here card has the first 10-minute conversation ready.',
  },
  {
    q: 'Can I pay cash on delivery?',
    a: 'Yes, for orders up to ₹2,000, with a small COD fee. UPI and cards ship faster.',
  },
  {
    q: 'What can I see in HerNext?',
    a: 'Her progress and topics, never her private answers or diary.',
  },
];

export const QUIZ_QUESTIONS = [
  {
    k: 'age',
    text: 'How old is she?',
    help: 'Her age now, in years.',
    multi: false,
    opts: ['6', '7', '8', '9', '10', '11', '12', '13', '14'],
  },
  {
    k: 'mind',
    text: 'What’s on your mind?',
    help: 'Pick everything that fits.',
    multi: true,
    opts: [
      'Body safety',
      'Body changes',
      'First period',
      'Moods and feelings',
      'Friends and online life',
      'Relationships and pressure',
    ],
  },
  {
    k: 'period',
    text: 'Has her period started?',
    help: 'This only changes what we suggest first.',
    multi: false,
    opts: ['Not yet', 'Yes', 'Not sure'],
  },
  {
    k: 'who',
    text: 'Who is it for?',
    help: 'Gifts get wrap, a card and a price-free invoice.',
    multi: false,
    opts: ['My daughter', 'A gift'],
  },
] as const;

export const GIFT_AGES = [
  {
    label: 'Turning 6–8',
    ids: ['bday-bubble', 'bubble-set'],
    note: 'A Birthday Stage Gift with a “Welcome to 6, 7 or 8” card.',
  },
  {
    label: 'Turning 8–10',
    ids: ['roadmap-set'],
    note: 'Her book arrives in March 2027. Reserve it free, or send a Gift a Stage card now.',
  },
  {
    label: 'Turning 10–14',
    ids: ['bday-gigi', 'gigi-hernext'],
    note: 'The most gifted set, with a “Welcome to 10” card.',
  },
  {
    label: 'Turning 15–18',
    ids: ['pace'],
    note: 'Her book arrives in 2028. A Gift a Stage card works today.',
  },
] as const;

export const GIFT_PERKS = [
  {
    title: 'Gift wrap and ribbon',
    desc: 'Wrapped in our pastel paper, with a ribbon.',
    bg: '#FDEFF0',
  },
  {
    title: 'Your note, handwritten-style',
    desc: 'Type your message; we print it on a card.',
    bg: '#FFF4C7',
  },
  {
    title: 'Invoice without prices',
    desc: 'The price stays between you and us.',
    bg: '#D4EFE4',
  },
  {
    title: 'Discreet outer box',
    desc: 'A plain box, with a neutral sender name if you like.',
    bg: '#D8ECF8',
  },
  {
    title: 'Ship to her door',
    desc: 'Send it straight to her family, anywhere in India.',
    bg: '#E3DAF5',
  },
];

export const FALLBACK_STAGE_PRODUCTS = [
  {
    id: 'fallback-my-body-my-bubble-ebook',
    slug: 'my-body-my-bubble-ebook',
    title: 'My Body, My Bubble eBook',
    subtitle: 'Ages 6–10 · Digital flipbook',
    description: 'Body safety, boundaries and safe touch for ages 6 to 10.',
    type: 'EBOOK' as const,
    format: 'DIGITAL' as const,
    price: 299,
    mrp: 399,
    imageUrl: `${IMG_BASE}/bubble-book.jpg`,
    landingPageUrl: '/all-products',
    stock: 99,
    isActive: true,
  },
  {
    id: 'fallback-the-awkward-age-book',
    slug: 'the-awkward-age-book',
    title: 'The Awkward Age (Paperback)',
    subtitle: 'Ages 10–14 · 230 illustrated pages',
    description: 'Puberty, periods, feelings and friendships with Gigi.',
    type: 'BOOK' as const,
    format: 'PHYSICAL' as const,
    price: 399,
    mrp: 499,
    imageUrl: `${IMG_BASE}/gigi-book.jpg`,
    landingPageUrl: '/gigi-the-awkward-age-book',
    stock: 99,
    isActive: true,
  },
  {
    id: 'fallback-print-reader-bundle',
    slug: 'print-reader-bundle',
    title: 'Paperback Reader Bundle',
    subtitle: 'Book + Field Guide Workbook · Ages 10–14',
    description: 'The Awkward Age print book paired with the Field Guide workbook.',
    type: 'COMBO' as const,
    format: 'PHYSICAL' as const,
    price: 649,
    mrp: 698,
    imageUrl: `${IMG_BASE}/gigi-book.jpg`,
    landingPageUrl: '/gigi-the-awkward-age-book',
    bundleItems: [
      { slug: 'the-awkward-age-book', title: 'The Awkward Age', type: 'BOOK' as const, format: 'PHYSICAL' as const },
    ],
    stock: 99,
    isActive: true,
  },
  {
    id: 'fallback-girlhood-hernext-foundation',
    slug: 'girlhood-hernext-foundation',
    title: 'Girlhood: HerNext Course',
    subtitle: 'Ages 10–14 · Gamified course + private diary',
    description: 'Interactive lessons, badges and a private space just for her.',
    type: 'COURSE' as const,
    format: 'DIGITAL' as const,
    price: 499,
    mrp: 699,
    imageUrl: `${IMG_BASE}/hernext.jpg`,
    landingPageUrl: '/course',
    stock: 99,
    isActive: true,
  },
  {
    id: 'fallback-the-awkward-age-ebook',
    slug: 'the-awkward-age-ebook',
    title: 'The Awkward Age eBook',
    subtitle: 'Ages 10–14 · Instant digital access',
    description: 'Read The Awkward Age on any phone, tablet or laptop.',
    type: 'EBOOK' as const,
    format: 'DIGITAL' as const,
    price: 299,
    mrp: 399,
    imageUrl: `${IMG_BASE}/gigi-book.jpg`,
    landingPageUrl: '/gigi-the-awkward-age-ebook',
    stock: 99,
    isActive: true,
  },
];
