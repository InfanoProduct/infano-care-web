export interface StageProductLink {
  title: string;
  subtitle: string;
  href: string;
  slug?: string;
}

export interface JourneyStage {
  key: string;
  name: string;
  ages: string;
  bg: string;
  deep: string;
  ink: string;
  herQuestion: string;
  youQuestion: string;
  answer: string;
  imageSrc: string;
  imageAlt: string;
  mtDesktop: string;
  products: StageProductLink[];
}

export interface ExpertMember {
  name: string;
  role: string;
  imageSrc: string;
  bg: string;
  objectPosition: string;
}

export interface VoiceTestimonial {
  who: 'parent' | 'girl' | 'school';
  quote: string;
  name: string;
  city: string;
  bg: string;
  rotation: string;
}

export interface BlogPreviewItem {
  category: string;
  categoryBg: string;
  title: string;
  meta: string;
  imageSrc: string;
  href: string;
}

export const EXPERTS_LIST: ExpertMember[] = [
  {
    name: 'Dr. Isha Kapoor',
    role: 'Menstrual Health Specialist',
    imageSrc: '/home-template/img/expert-isha.webp',
    bg: '#FBD3DC',
    objectPosition: '50% 20%',
  },
  {
    name: 'Ms. Gazal Luthra',
    role: 'Counselling Psychologist & Psychotherapist',
    imageSrc: '/home-template/img/expert-gazal.webp',
    bg: '#D4EFE4',
    objectPosition: '50% 18%',
  },
  {
    name: 'Jasika Makhija',
    role: 'Clinical Nutritionist',
    imageSrc: '/home-template/img/expert-jasika.webp',
    bg: '#D8ECF8',
    objectPosition: '50% 15%',
  },
  {
    name: 'Ms. Shipra Chawla',
    role: 'Soft Skills & Communication Coach',
    imageSrc: '/home-template/img/expert-shipra.webp',
    bg: '#FDEFF0',
    objectPosition: '50% 14%',
  },
];

export const MARQUEE_ROW_1 = [
  { text: 'Is this normal?', bg: '#FFFFFF' },
  { text: 'Why do I cry so much?', bg: '#FBD3DC' },
  { text: 'Can I swim on my period?', bg: '#E3DAF5' },
  { text: 'How do I say no to my best friend?', bg: '#FFF4C7' },
  { text: 'Why is my body changing?', bg: '#D4EFE4' },
  { text: 'Who can I ask?', bg: '#FFFFFF' },
  { text: 'Is it okay to feel jealous?', bg: '#FBD3DC' },
  { text: 'What do I pack for school?', bg: '#E3DAF5' },
  { text: 'Why does everyone look perfect online?', bg: '#FFF4C7' },
  { text: 'Am I growing too slow?', bg: '#D4EFE4' },
];

export const MARQUEE_ROW_2 = [
  { text: 'When do I start the period talk?', bg: '#3D2C4A', dark: true },
  { text: 'How do I keep her safe online?', bg: '#FFFFFF', dark: false },
  { text: 'Is she ready for this?', bg: '#D8ECF8', dark: false },
  { text: 'What if I say it wrong?', bg: '#3D2C4A', dark: true },
  { text: 'Why won’t she talk to me?', bg: '#FFFFFF', dark: false },
  { text: 'Who can she trust?', bg: '#D8ECF8', dark: false },
];

export const JOURNEY_STAGES: JourneyStage[] = [
  {
    key: '1',
    name: 'Little Me',
    ages: '6–8',
    bg: '#FFE3CC',
    deep: '#F2B98C',
    ink: '#9A4A16',
    herQuestion: 'Whose body is it?',
    youQuestion: 'How do I teach body safety without scaring her?',
    answer:
      'Body-safety words, trusted grown-ups and No, Go, Tell, through Tara’s picture story.',
    imageSrc: '/home-template/img/cover-bb.webp',
    imageAlt: 'My Body, My Bubble cover',
    mtDesktop: '40px',
    products: [
      {
        title: 'My Body, My Bubble eBook',
        subtitle: 'With interactive activities',
        href: '/my-body-my-bubble',
        slug: 'my-body-my-bubble-ebook',
      },
      {
        title: 'Picture book + workbook',
        subtitle: 'Coming soon · reserve free',
        href: '/parents',
      },
    ],
  },
  {
    key: '2',
    name: 'Getting Ready',
    ages: '8–10',
    bg: '#D4EFE4',
    deep: '#9ED6BE',
    ink: '#24735A',
    herQuestion: 'Why is my body starting to change?',
    youQuestion: 'Is it too early to talk about puberty?',
    answer:
      'Gentle first talks about growing up, feelings and friendships, before the big changes arrive.',
    imageSrc: '/home-template/img/prd-01.webp',
    imageAlt: 'A girl reading on her bed',
    mtDesktop: '0px',
    products: [
      {
        title: 'Getting Ready guide',
        subtitle: 'Coming soon · reserve free',
        href: '/parents',
      },
      {
        title: 'Parent talk cards',
        subtitle: 'Conversation starters for home',
        href: '/parents',
      },
    ],
  },
  {
    key: '3',
    name: 'The Awkward Age',
    ages: '10–14',
    bg: '#E3DAF5',
    deep: '#C2B0EA',
    ink: '#5A4385',
    herQuestion: 'Is this normal?',
    youQuestion: 'Periods, crushes, phones, moods: where do I even start?',
    answer:
      'Gigi’s book, an interactive eBook, a workbook and the HerNext course, all reviewed by experts.',
    imageSrc: '/home-template/img/aa-reading.webp',
    imageAlt: 'A girl reading The Awkward Age',
    mtDesktop: '30px',
    products: [
      {
        title: 'The Awkward Age book',
        subtitle: '230 illustrated pages',
        href: '/gigi-the-awkward-age-book',
        slug: 'the-awkward-age-book',
      },
      {
        title: 'The Awkward Age eBook',
        subtitle: 'With interactive activities',
        href: '/gigi-the-awkward-age-ebook',
        slug: 'the-awkward-age-ebook',
      },
      {
        title: 'GirlHood: HerNext',
        subtitle: 'Expert-led video course',
        href: '/course/girlhood-hernext',
        slug: 'girlhood-hernext-foundation',
      },
    ],
  },
];

export const VOICES_TESTIMONIALS: VoiceTestimonial[] = [
  {
    who: 'parent',
    quote:
      'I’d been dreading the period talk for a year. Gigi did half the work, and my daughter came to me with questions. That never happened before.',
    name: 'Parent of a 12-year-old',
    city: 'Pune',
    bg: '#FBD3DC',
    rotation: '-1deg',
  },
  {
    who: 'girl',
    quote:
      'The quizzes are actually fun and I got the Cycle Queen badge. Also nobody can read my diary, not even Mumma.',
    name: 'Girl, 11',
    city: 'Bangalore',
    bg: '#E3DAF5',
    rotation: '1deg',
  },
  {
    who: 'school',
    quote:
      'Girls who never spoke up in class were asking questions by the third session. Parents asked us to run it again next year.',
    name: 'Principal, CBSE school',
    city: 'Raipur',
    bg: '#D4EFE4',
    rotation: '-0.5deg',
  },
  {
    who: 'parent',
    quote:
      'I liked that I could see what she finished without reading her private answers. It made her trust it more.',
    name: 'Parent of a 10-year-old',
    city: 'Delhi',
    bg: '#FFF4C7',
    rotation: '-1deg',
  },
  {
    who: 'girl',
    quote:
      'Gigi is so funny. I read the cyber safe chapter twice and then told my friends about the troll thing.',
    name: 'Girl, 13',
    city: 'Raipur',
    bg: '#D8ECF8',
    rotation: '1deg',
  },
];

export const BLOG_PREVIEWS: BlogPreviewItem[] = [
  {
    category: 'Periods',
    categoryBg: '#FBD3DC',
    title: 'How to explain periods to a 9-year-old (without the panic)',
    meta: 'Reviewed by our expert council · 4 min read',
    imageSrc: '/home-template/img/sch-09.webp',
    href: '/blog',
  },
  {
    category: 'Online life',
    categoryBg: '#D8ECF8',
    title: 'Her first phone: 7 rules to agree together',
    meta: 'Reviewed by our expert council · 4 min read',
    imageSrc: '/home-template/img/prd-03.webp',
    href: '/blog',
  },
  {
    category: 'Feelings',
    categoryBg: '#E3DAF5',
    title: 'Mood swings or something more? A psychologist explains',
    meta: 'Reviewed by our expert council · 4 min read',
    imageSrc: '/home-template/img/aa-reading.webp',
    href: '/blog',
  },
];
