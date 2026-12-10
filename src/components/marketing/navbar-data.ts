export interface NavMenuItem {
  title: string;
  subtitle: string;
  href: string;
}

export interface NavMenuColumn {
  heading: string;
  items: NavMenuItem[];
}

export interface NavFeatureCard {
  badge: string;
  title: string;
  subtitle: string;
  href: string;
  bg: string;
}

export interface NavCategory {
  id: 'parents' | 'girls' | 'schools' | 'res' | 'about';
  label: string;
  offsetClass: string;
  columns: NavMenuColumn[];
  feature?: NavFeatureCard;
  matchPrefixes: string[];
}

export const NAV_CATEGORIES: NavCategory[] = [
  {
    id: 'parents',
    label: 'For parents',
    offsetClass: '-left-[140px]',
    matchPrefixes: ['/parents', '/all-products', '/gigi-the-awkward-age-book', '/gigi-the-awkward-age-ebook', '/products'],
    columns: [
      {
        heading: 'SHOP BY HER AGE',
        items: [
          { title: 'Little Me · 6–8', subtitle: 'Body safety, gently', href: '/parents#age' },
          { title: 'Getting Ready · 8–10', subtitle: 'Before the big changes', href: '/parents#age' },
          { title: 'The Awkward Age · 10–14', subtitle: 'Periods, feelings, phones', href: '/parents#age' },
          { title: 'My Pace · 15–18', subtitle: 'Confidence and choices', href: '/parents#age' },
        ],
      },
      {
        heading: 'PRODUCTS',
        items: [
          { title: 'The Awkward Age book', subtitle: '₹499 · 230 pages', href: '/gigi-the-awkward-age-book' },
          { title: 'The Awkward Age eBook', subtitle: '₹299 · with activities', href: '/gigi-the-awkward-age-ebook' },
          { title: 'GirlHood: HerNext', subtitle: 'Expert-led course · ₹499', href: '/course/girlhood-hernext' },
          { title: 'Gigi’s Field Guide', subtitle: 'Workbook · ₹349', href: '/all-products' },
          { title: 'My Body, My Bubble', subtitle: 'Ages 6–8', href: '/my-body-my-bubble' },
        ],
      },
      {
        heading: 'HELP ME CHOOSE',
        items: [
          { title: 'Find her stage quiz', subtitle: '1 minute', href: '/parents/quiz' },
          { title: 'All products & combos', subtitle: 'Save up to ₹248', href: '/all-products' },
          { title: 'Gifts', subtitle: 'Birthdays, nieces, friends', href: '/parents' },
          { title: 'Coming soon', subtitle: 'Reserve free', href: '/parents' },
        ],
      },
    ],
    feature: {
      badge: 'BEST VALUE',
      title: 'Book + Workbook + HerNext',
      subtitle: '₹1,099 · save ₹248',
      href: '/all-products',
      bg: '#E3DAF5',
    },
  },
  {
    id: 'girls',
    label: 'For girls',
    offsetClass: '-left-[160px]',
    matchPrefixes: ['/course', '/dashboard', '/the-support-circle'],
    columns: [
      {
        heading: 'LEARN & PLAY',
        items: [
          { title: 'GirlHood: HerNext', subtitle: 'Expert-led video course', href: '/course/girlhood-hernext' },
          { title: 'The Awkward Age eBook', subtitle: 'Read it, play it', href: '/gigi-the-awkward-age-ebook' },
          { title: 'Meet Gigi', subtitle: 'Your big sister for growing up', href: '/gigi-the-awkward-age-book' },
        ],
      },
      {
        heading: 'HER SPACE',
        items: [
          { title: 'Log in to her space', subtitle: 'With a parent’s OTP', href: '/login' },
          { title: 'Badges & Her Garden', subtitle: 'Earn petals as you learn', href: '/dashboard/badges' },
          { title: 'Is it private?', subtitle: 'Your diary stays yours', href: '/safety' },
        ],
      },
    ],
    feature: {
      badge: 'ASK ANYTHING',
      title: 'Ask Gigi',
      subtitle: 'Tap the chat bubble, bottom right',
      href: '/parents/quiz',
      bg: '#FBD3DC',
    },
  },
  {
    id: 'schools',
    label: 'For schools',
    offsetClass: '-left-[220px]',
    matchPrefixes: ['/schools'],
    columns: [
      {
        heading: 'THE PROGRAMME',
        items: [
          { title: 'Overview', subtitle: 'Growing Up Together', href: '/schools' },
          { title: 'Programme & curriculum', subtitle: '36 sessions, grades 4–12', href: '/schools/programme' },
          { title: 'Packages & pricing', subtitle: 'With cost estimator', href: '/schools/packages' },
        ],
      },
      {
        heading: 'GET STARTED',
        items: [
          { title: 'Requirements self-check', subtitle: '2 minutes', href: '/schools/requirements' },
          { title: 'Free school health check', subtitle: 'Book a visit', href: '/schools/health-check' },
          { title: 'Parents at partner schools', subtitle: 'What to expect', href: '/schools/parents' },
        ],
      },
    ],
    feature: {
      badge: 'FREE',
      title: 'School health check',
      subtitle: 'See where your school stands',
      href: '/schools/health-check',
      bg: '#D4EFE4',
    },
  },
  {
    id: 'res',
    label: 'Resources',
    offsetClass: '-left-[260px]',
    matchPrefixes: ['/blog', '/experts', '/safety', '/help', '/contact', '/report'],
    columns: [
      {
        heading: 'LEARN',
        items: [
          { title: 'Blog: questions girls ask', subtitle: 'Expert-reviewed reads', href: '/blog' },
          { title: 'Our experts', subtitle: 'Who checks every page', href: '/experts' },
          { title: 'Safety & privacy promise', subtitle: 'What parents see', href: '/safety' },
        ],
      },
      {
        heading: 'SUPPORT',
        items: [
          { title: 'Help centre', subtitle: 'Orders, access, refunds', href: '/help' },
          { title: 'Contact us', subtitle: 'Reply in 1 working day', href: '/contact' },
          { title: 'Report a concern', subtitle: 'Safety comes first', href: '/report' },
        ],
      },
    ],
  },
  {
    id: 'about',
    label: 'About',
    offsetClass: '-left-[120px]',
    matchPrefixes: ['/about', '/impact', '/ecosystem'],
    columns: [
      {
        heading: 'INFANO',
        items: [
          { title: 'Our story', subtitle: 'Every question welcome', href: '/about' },
          { title: 'Our experts', subtitle: 'The expert council', href: '/experts' },
          { title: 'Contact', subtitle: 'Parents, schools, partners', href: '/contact' },
        ],
      },
    ],
  },
];
