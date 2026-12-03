export const IMG_BASE = '/book-aa-template/img';

export function formatInr(value: number): string {
  return '₹' + Math.round(value).toLocaleString('en-IN');
}

export interface ChapterItem {
  title: string;
  sub: string;
  desc: string;
}

export const CHAPTERS: ChapterItem[] = [
  {
    title: 'Mind Matters',
    sub: 'Mental health and self-care',
    desc: 'Naming feelings, calming a busy mind and asking for help without shame.',
  },
  {
    title: 'Heart-to-Heart',
    sub: 'Talking to the people who matter',
    desc: 'Opening up to parents and friends, and listening back.',
  },
  {
    title: 'Cyber Safe',
    sub: 'Life online',
    desc: 'Privacy, kind scrolling, strangers and what to do when something feels wrong.',
  },
  {
    title: 'Puberty Unplugged',
    sub: 'A changing body',
    desc: 'What changes, why it happens, and why every body runs on its own clock.',
  },
  {
    title: 'The Red Dot Journey – 1',
    sub: 'Periods: the basics',
    desc: 'What a period is, why it happens and what to expect the first time.',
  },
  {
    title: 'The Red Dot Journey – 2',
    sub: 'Periods: managing it',
    desc: 'Products, a period kit for school and handling surprises calmly.',
  },
  {
    title: 'The Red Dot Journey – 3',
    sub: 'Periods: feeling good',
    desc: 'Cramps, moods, cycle tracking and when to see a doctor.',
  },
  {
    title: 'Breaking the Pressure',
    sub: 'Peers, looks and expectations',
    desc: 'Body image, comparison and saying no to a friend.',
  },
  {
    title: 'Smart Choices',
    sub: 'Growing into herself',
    desc: 'Decisions, boundaries and building the confidence to choose for herself.',
  },
];

export const CHAPTER_PALETTES: [string, string][] = [
  ['#FFE3CC', '#9A4A16'],
  ['#FDEFF0', '#A8365A'],
  ['#D8ECF8', '#2F6494'],
  ['#E3DAF5', '#5A4385'],
  ['#FBD3DC', '#A8365A'],
  ['#FBD3DC', '#A8365A'],
  ['#FBD3DC', '#A8365A'],
  ['#FFF4C7', '#8A6410'],
  ['#D4EFE4', '#24735A'],
];

export const SAMPLE_TABS: [string, number][] = [
  ['The book', 8],
  ['The workbook', 10],
];

export const READER_VIDEOS: [string, string, string, string][] = [
  ['Ann Garnier', 'Founder - Lisa Health, US', '#F7C99A', '/uploads/assets/testimonial-1.mp4'],
  ['Priyanka', 'Teacher and Mother', '#CDBDF0', '/uploads/assets/testimonial-2.mp4'],
  ['Vartika', 'Student', '#AEE0C8', '/uploads/assets/testimonial-3.mp4'],
];

export const STANDARD_CARDS = [
  {
    bg: '#D4EFE4',
    stroke: '#14523E',
    tag: 'MEDICAL RIGOUR',
    title: 'Medically accurate',
    desc: 'Every page checked by doctors, child psychologists and counsellors.',
    pill: 'Doctor & counsellor approved',
    icon: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z',
  },
  {
    bg: '#FFE3CC',
    stroke: '#9A4A16',
    tag: 'CULTURAL NUANCE',
    title: 'Culturally aware',
    desc: 'Written for the language and everyday life of modern Indian families.',
    pill: 'Tailored for Indian homes',
    icon: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  },
  {
    bg: '#E3DAF5',
    stroke: '#5A4385',
    tag: 'ACTIVE LEARNING',
    title: 'Interactive growth',
    desc: 'Reflection prompts and guided activities after every chapter.',
    pill: 'Action-driven',
    icon: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
  },
];

export const INSIDE_STATS = [
  {
    icon: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6',
    title: '230 pages',
    sub: 'of illustrated guidance',
  },
  {
    icon: 'M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6',
    title: 'Ages 10–14',
    sub: 'written for this stage',
  },
  {
    icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    title: 'English',
    sub: 'paperback edition',
  },
  {
    icon: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    title: 'Co-created',
    sub: 'with counsellors and teachers',
  },
];

export const ACHIEVE_CARDS = [
  {
    num: '01',
    bg: '#FFF4C7',
    stroke: '#8A6410',
    icon: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
    title: 'Real-world confidence',
    desc: 'Handling emotions, friendships and self-doubt.',
  },
  {
    num: '02',
    bg: '#FDEFF0',
    stroke: '#A8365A',
    icon: 'M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6',
    title: 'A closer parent–child bond',
    desc: 'Questions she brings to you, not the internet.',
  },
  {
    num: '03',
    bg: '#E3DAF5',
    stroke: '#5A4385',
    icon: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    title: 'Self-love and identity',
    desc: 'Liking who she is while she grows.',
  },
  {
    num: '04',
    bg: '#D4EFE4',
    stroke: '#14523E',
    icon: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    title: 'Emotional intelligence',
    desc: 'Naming feelings and understanding others.',
  },
];

export const TRUST_CARDS = [
  {
    bg: '#D4EFE4',
    stroke: '#14523E',
    icon: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z',
    title: 'Medically verified',
    desc: 'Vetted by child psychologists and gynaecologists.',
  },
  {
    bg: '#D8ECF8',
    stroke: '#2F6494',
    icon: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
    title: 'Expert designed',
    desc: 'Developed by educators for how girls grow up today.',
  },
  {
    bg: '#FDEFF0',
    stroke: '#A8365A',
    icon: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    title: 'Empathy first',
    desc: 'A warm, big-sister tone for the sensitive topics.',
  },
];

export const BOOK_FAQS = [
  {
    q: 'Is it right for her age?',
    a: 'It’s written for girls 10 to 14. Read the sample pages above to see the tone and pictures.',
  },
  {
    q: 'Is anything explicit?',
    a: 'No. It uses accurate, age-right words and friendly illustrations, reviewed by doctors and counsellors.',
  },
  {
    q: 'Which language is it in?',
    a: 'English.',
  },
  {
    q: 'Should I read it with her?',
    a: 'She can read it alone, and it works even better when you read a chapter together and talk about it.',
  },
  {
    q: 'What’s the workbook?',
    a: 'Gigi’s Field Guide (₹349) has a mission for every chapter, stickers and talk coupons, so she practises what she reads.',
  },
  {
    q: 'How does delivery work?',
    a: 'It ships in 6–7 days in a plain box. Pay by UPI, card or cash on delivery.',
  },
];

export const FIELD_GUIDE_FEATURES = [
  { title: '9 missions', sub: 'one for every chapter' },
  { title: '36 games & puzzles', sub: 'learning that feels like play' },
  { title: 'Scratch-off myths', sub: 'bust them, one by one' },
  { title: '9 talk coupons', sub: 'tear out, hand to a grown-up' },
  { title: '40 stickers', sub: 'make every page hers' },
  { title: 'Parent Bridge pages', sub: 'for the two of you' },
];
