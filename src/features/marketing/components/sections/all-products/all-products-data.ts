export type FormatKey = 'all' | 'print' | 'ebook' | 'course' | 'combo';
export type ProductFormat = 'print' | 'ebook' | 'course';
export type ProductKind = 'book' | 'wb' | 'set' | 'ebook' | 'course';
export type AgeFilter = 'all' | '6–10' | '10–14';

export type IconName =
  | 'play'
  | 'star'
  | 'lock'
  | 'book'
  | 'heart'
  | 'globe'
  | 'tablet'
  | 'tap'
  | 'bolt'
  | 'shield'
  | 'users'
  | 'pencil'
  | 'cal'
  | 'card';

export interface ProductItem {
  id: string;
  slug: string;
  img: string;
  detail?: string;
  fmt: ProductFormat;
  kind: ProductKind;
  age: '6–10' | '10–14';
  title: string;
  sub: string;
  cover: string;
  bg: string;
  ink: string;
  price: number | null;
  note?: string;
  confirm?: boolean;
  soon?: boolean;
  rank: number;
  ribbon?: string;
  pts: [IconName, string][];
  look: [string, string][];
}

export interface ComboItem {
  id: string;
  slug: string;
  img: string;
  title: string;
  sub: string;
  items: string[];
  price: number | null;
  bg: string;
  ink: string;
  ribbon?: string;
  tag: string;
}

export const IMG_BASE = '/all-products-template/img';

export const PRODUCTS: ProductItem[] = [
  {
    id: 'hernext',
    slug: 'girlhood-hernext-foundation',
    img: `${IMG_BASE}/hernext-screen.webp`,
    detail: '/course/girlhood-hernext',
    fmt: 'course',
    kind: 'course',
    age: '10–14',
    title: 'Girlhood: HerNext (Foundation)',
    sub: 'Gamified expert course',
    cover: 'HerNext',
    bg: '#F4A3B4',
    ink: '#5E1630',
    price: null,
    note: 'Launch price',
    rank: 1,
    ribbon: 'Most loved',
    pts: [
      ['play', '4 worlds · 15 Hinglish video lessons'],
      ['star', 'Games, badges and a certificate'],
      ['lock', 'A private diary · lifetime access'],
    ],
    look: [
      ['What she gets', 'Short expert videos, a game after every lesson, badges and her own garden to grow.'],
      ['Format', 'Online course · any device · lifetime access.'],
      ['Parents see', 'Progress, scores and badges in your parent space, never her diary.'],
    ],
  },
  {
    id: 'aa-book',
    slug: 'the-awkward-age-book',
    img: `${IMG_BASE}/cover-aa.webp`,
    detail: '/gigi-the-awkward-age-book',
    fmt: 'print',
    kind: 'book',
    age: '10–14',
    title: 'The Awkward Age Book',
    sub: 'Gigi’s illustrated book',
    cover: 'Gigi',
    bg: '#CDBDF0',
    ink: '#3F2C6E',
    price: null,
    rank: 2,
    pts: [
      ['book', '230 illustrated pages, 9 chapters'],
      ['heart', 'Periods, feelings, friends, online life'],
      ['globe', 'English edition'],
    ],
    look: [
      ['What she gets', 'The full book in paperback, to keep on her shelf and read alone or with you.'],
      ['Format', 'Paperback · English · ships across India in 6–7 days · cash on delivery.'],
      ['Pairs with', 'The Awkward Age Workbook in our Paperback Reader Bundle.'],
    ],
  },
  {
    id: 'aa-ebook',
    slug: 'the-awkward-age-ebook',
    img: `${IMG_BASE}/cover-aa.webp`,
    detail: '/gigi-the-awkward-age-ebook',
    fmt: 'ebook',
    kind: 'ebook',
    age: '10–14',
    title: 'The Awkward Age eBook',
    sub: 'With interactive activities',
    cover: 'Gigi',
    bg: '#CDBDF0',
    ink: '#3F2C6E',
    price: null,
    rank: 3,
    pts: [
      ['tablet', 'The full book on phone, tablet or laptop'],
      ['tap', 'Tap-to-do activities after each chapter'],
      ['bolt', 'Opens the minute you pay'],
    ],
    look: [
      ['What she gets', 'The whole book to read online, with activities she does right on the screen.'],
      ['Format', 'Read online in her Infano space · any device · instant access.'],
      ['Parents see', 'Which chapters she has finished, never her private answers.'],
    ],
  },
  {
    id: 'bb-ebook',
    slug: 'my-body-my-bubble-ebook',
    img: `${IMG_BASE}/cover-bb.webp`,
    detail: '/my-body-my-bubble',
    fmt: 'ebook',
    kind: 'ebook',
    age: '6–10',
    title: 'My Body, My Bubble eBook',
    sub: 'With interactive activities',
    cover: 'My Body, My Bubble',
    bg: '#FFD2B0',
    ink: '#7A3A10',
    price: null,
    rank: 4,
    pts: [
      ['shield', 'Tara’s picture story about body safety'],
      ['tap', 'Practise No, Go, Tell with tap activities'],
      ['users', 'Made to read together, any device'],
    ],
    look: [
      ['What she gets', 'A gentle picture story with activities to practise saying no and telling a grown-up.'],
      ['Format', 'Read online · any device · instant access.'],
      ['Read it with her', 'Made for ages 6 to 10, best read side by side.'],
    ],
  },
  {
    id: 'aa-wb',
    slug: 'the-awkward-age-workbook',
    img: `${IMG_BASE}/cover-fg.webp`,
    detail: '/products/the-awkward-age-workbook',
    fmt: 'print',
    kind: 'wb',
    age: '10–14',
    title: 'The Awkward Age Workbook',
    sub: 'Gigi Field Guide',
    cover: 'Field Guide',
    bg: '#B9D8F2',
    ink: '#1F4F7A',
    price: null,
    rank: 5,
    pts: [
      ['pencil', '90 pages of hands-on activities'],
      ['cal', 'Period planner, mood tracker, calm grid'],
      ['book', 'Best with the book'],
    ],
    look: [
      ['What she gets', 'Pages she writes, draws and sticks in, so the book becomes hers.'],
      ['Format', 'Paperback workbook · ships across India in 6–7 days.'],
      ['Pairs with', 'The Awkward Age Book in our Paperback Reader Bundle.'],
    ],
  },
];

export const COMBOS: ComboItem[] = [
  {
    id: 'aa-trio',
    slug: 'complete-growth-bundle',
    img: '/Products/book+ebook+course.png',
    title: 'Complete Growth Bundle',
    sub: 'The Awkward Age Book + Workbook + Girlhood: HerNext (Foundation)',
    items: ['aa-book', 'aa-wb', 'hernext'],
    price: null,
    bg: '#FBD3DC',
    ink: '#7A1F3D',
    ribbon: 'Best value',
    tag: 'HYBRID · PAPERBACK + COURSE',
  },
  {
    id: 'aa-set',
    slug: 'print-reader-bundle',
    img: '/Products/book+workbook.png',
    title: 'Paperback Reader Bundle',
    sub: 'The Awkward Age Book + The Awkward Age Workbook',
    items: ['aa-book', 'aa-wb'],
    price: null,
    bg: '#E3DAF5',
    ink: '#5A4385',
    tag: 'PAPERBACK COMBO',
  },
  {
    id: 'digital-starter',
    slug: 'digital-starter-bundle',
    img: '/Products/ebook+course.png',
    title: 'Digital Starter Bundle',
    sub: 'The Awkward Age eBook + Girlhood: HerNext (Foundation)',
    items: ['aa-ebook', 'hernext'],
    price: null,
    bg: '#D8ECF8',
    ink: '#1F4F7A',
    tag: 'DIGITAL COMBO',
  },
];

export const FORMAT_BADGE: Record<ProductFormat, { label: string; bg: string; color: string }> = {
  print: { label: 'PAPERBACK', bg: '#FFF4C7', color: '#8A6410' },
  ebook: { label: 'eBOOK', bg: '#D8ECF8', color: '#2F6494' },
  course: { label: 'COURSE', bg: '#FDEFF0', color: '#A8365A' },
};

export const SHELF_BG: Record<ProductFormat, string> = {
  print: '#FFF6DC',
  ebook: '#E7F2FB',
  course: '#FDE8EE',
};

export const SHELF_DOT: Record<ProductFormat, string> = {
  print: '#F2CF6B',
  ebook: '#8EC0E6',
  course: '#F4A3B4',
};

export const CHIP_BG: Record<ProductFormat, string> = {
  print: '#FFF4C7',
  ebook: '#D8ECF8',
  course: '#FDEFF0',
};

export const CHIP_INK: Record<ProductFormat, string> = {
  print: '#8A6410',
  ebook: '#2F6494',
  course: '#A8365A',
};

export const PRODUCT_ICONS: Record<IconName, string> = {
  play: 'M8 5v14l11-7z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  lock: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  tablet: 'M6 3h12v18H6zM11 18h2',
  tap: 'M9 11V6a2 2 0 0 1 4 0v5l4 1a2 2 0 0 1 1.5 2.3L18 19H10l-3-4a1.7 1.7 0 0 1 2.5-2.2L9 11',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z',
  users: 'M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6',
  pencil: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
  cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  card: 'M4 5h16v14H4zM8 9h8M8 13h5',
};

export function formatInr(value: number): string {
  return '₹' + Math.round(value).toLocaleString('en-IN');
}

export const COMPARISON_ROWS = [
  {
    icon: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 8a2 2 0 1 0 0 .1',
    label: 'Where she uses it',
    print: 'In her hands, on her shelf',
    ebook: 'Phone, tablet or laptop',
    course: 'Phone, tablet or laptop',
  },
  {
    icon: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1',
    label: 'How it arrives',
    print: 'Ships in 6–7 days',
    ebook: 'Opens the minute you pay',
    course: 'Opens the minute you pay',
  },
  {
    icon: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
    label: 'Activities',
    print: 'In the printed workbook',
    ebook: 'Tap-to-do, after each chapter',
    course: 'A game after every lesson',
  },
  {
    icon: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    label: 'Learning style',
    print: 'Read at her own pace',
    ebook: 'Read and try',
    course: 'Watch, play, earn badges',
  },
  {
    icon: 'M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6',
    label: 'You see',
    print: 'What she shows you',
    ebook: 'Chapters finished',
    course: 'Progress, scores, badges',
  },
  {
    icon: 'M4 5h16v14H4zM8 9h8M8 13h5',
    label: 'Price',
    print: 'Book + workbook',
    ebook: 'eBook edition',
    course: 'Launch price',
  },
];

export const USE_CASES = [
  {
    img: '/book-aa-template/img/aa-reading.webp',
    alt: 'Girl curled up with the paperback book and workbook',
    bg: '#FFF4C7',
    objPos: 'center',
    icon: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6',
    title: 'Curled up with a book',
    desc: 'For quiet reading and a workbook she fills in herself.',
  },
  {
    img: `${IMG_BASE}/prd-02.webp`,
    alt: 'Girl tapping through the eBook on a tablet',
    bg: '#D8ECF8',
    objPos: '55% 45%',
    icon: 'M6 3h12v18H6zM11 18h2',
    title: 'Tapping through the eBook',
    desc: 'For girls who live on a screen: read, then try it.',
  },
  {
    img: `${IMG_BASE}/prd-03.webp`,
    alt: 'Girl with headphones playing a HerNext lesson on a laptop',
    bg: '#FBD3DC',
    objPos: '40% 40%',
    icon: 'M8 5v14l11-7z',
    title: 'Playing the course',
    desc: 'For learners who like videos, games and badges.',
  },
  {
    img: `${IMG_BASE}/prd-04.webp`,
    alt: 'Mother and 7-year-old reading the Bubble eBook together',
    bg: '#FFE3CC',
    objPos: '50% 40%',
    icon: 'M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6',
    title: 'Reading Bubble together',
    desc: 'For little ones, best side by side with you.',
  },
];

export const TRUST_PILLARS = [
  {
    bg: '#D8ECF8',
    icon: 'M13 2L4 14h7l-1 8 9-12h-7z',
    title: 'Instant and private',
    desc: 'Digital items open the minute you pay, in her own Infano space. No ads, ever.',
  },
  {
    bg: '#D4EFE4',
    icon: 'M6 3h12v18H6zM11 18h2',
    title: 'Any device',
    desc: 'Phone, tablet or laptop. Sign in with the phone number you bought with, plus an OTP.',
  },
  {
    bg: '#E3DAF5',
    icon: 'M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6',
    title: 'You see progress',
    desc: 'Chapters and lessons finished, scores and badges. Never her private answers or diary.',
  },
  {
    bg: '#FFF4C7',
    icon: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z',
    title: 'Expert-reviewed',
    desc: 'Every page and lesson is checked by doctors, child psychologists and counsellors.',
  },
];

export const ALL_PRODUCTS_FAQS = [
  {
    q: 'Paperback or eBook: which should I choose?',
    a: 'Paperback is lovely to keep and read away from screens, and the workbook makes it hers. The eBook opens instantly and has the activities built in. Many families start with paperback and add HerNext.',
  },
  {
    q: 'Which language is the book in?',
    a: 'The Awkward Age is in English.',
  },
  {
    q: 'Do the eBooks include activities?',
    a: 'Yes. After each chapter she does short tap-to-do activities on the screen.',
  },
  {
    q: 'How do we open an eBook or the course?',
    a: 'Right after payment, sign in on any device with the phone number you used and an OTP. Her eBooks and course are waiting in her Infano space.',
  },
  {
    q: 'Can I pay cash on delivery?',
    a: 'For paperback books, yes (up to ₹2,000, ₹49 fee). eBooks and the course need online payment so they can open instantly.',
  },
  {
    q: 'When will the paperback Bubble set arrive?',
    a: 'It’s coming soon. Reserve it free and we’ll WhatsApp you before it ships. The eBook is ready today.',
  },
  {
    q: 'What can I see as a parent?',
    a: 'Progress, chapters and lessons finished, scores and badges. Never her private answers, diary or journal.',
  },
];
