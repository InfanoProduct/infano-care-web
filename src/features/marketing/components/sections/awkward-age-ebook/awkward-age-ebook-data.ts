export const IMG_BASE = '/ebook-aa-template/img';

export function formatInr(value: number): string {
  return '₹' + Math.round(value).toLocaleString('en-IN');
}

export const EBOOK_OPTIONS = [
  {
    slug: 'the-awkward-age-ebook',
    title: 'The Awkward Age eBook',
    sub: 'Interactive eBook with activities',
  },
  {
    slug: 'digital-starter-bundle',
    title: 'eBook + GirlHood: HerNext',
    sub: 'Add 15 expert video lessons, games and badges',
  },
];

export const EBOOK_STEPS = [
  {
    step: 'STEP 1',
    title: 'Read',
    desc: 'A chapter of Gigi’s story, illustrated and easy to read.',
    bg: '#E3DAF5',
    stroke: '#5A4385',
    icon: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6',
  },
  {
    step: 'STEP 2',
    title: 'Try',
    desc: 'Activities right after the chapter, so it sticks.',
    bg: '#FFF4C7',
    stroke: '#8A6410',
    icon: 'M9 11V6a2 2 0 0 1 4 0v5l4 1a2 2 0 0 1 1.5 2.3L18 19H10l-3-4a1.7 1.7 0 0 1 2.5-2.2L9 11',
  },
  {
    step: 'STEP 3',
    title: 'Reflect',
    desc: 'A private check-in to make it about her life.',
    bg: '#D4EFE4',
    stroke: '#24735A',
    icon: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  },
];

export const ACTIVITY_TABS: [string, string, string, string, string, string][] = [
  ['myth', 'Myth or fact', 'Tap to bust a myth', '#FDEFF0', '#A8365A', '5'],
  ['sort', 'Sort it', 'Pack her period kit', '#FFF4C7', '#8A6410', '6'],
  ['mood', 'Mood check-in', 'Name a feeling, find a tip', '#D4EFE4', '#24735A', '1'],
  ['scene', 'What would you do?', 'Choose, then hear Gigi', '#E3DAF5', '#5A4385', '3'],
];

export const MYTH_QUESTIONS: [string, 'myth' | 'fact', string][] = [
  [
    'You shouldn’t move or exercise during your period.',
    'myth',
    'Gentle movement, like a walk or stretching, can actually ease cramps.',
  ],
  [
    'Every girl’s body changes at a different time.',
    'fact',
    'Some start at 9, some at 14. Every body runs on its own clock.',
  ],
  [
    'A period is something to hide or feel ashamed of.',
    'myth',
    'Periods are a normal, healthy part of growing up. No shame needed.',
  ],
];

export const SORT_ITEMS: [string, boolean][] = [
  ['Pads', true],
  ['Spare underwear', true],
  ['Lip gloss', false],
  ['Wet wipes', true],
  ['A comic book', false],
  ['Small bag for disposal', true],
];

export const MOODS: [string, string, string][] = [
  ['Happy', '#FFE08A', 'Write down one thing that made you smile, so you can come back to it on a hard day.'],
  ['Worried', '#B9D8F2', 'Try box breathing: in for 4, hold for 4, out for 4, hold for 4. Then tell one trusted grown-up.'],
  ['Angry', '#F7B4C3', 'Take ten steps away, squeeze a cushion, then say what you need in one sentence.'],
  ['Low', '#C2B0EA', 'Be gentle with yourself. A walk, a song or a hug can help. Feelings pass.'],
  ['Excited', '#AEE0C8', 'Share it! Excitement grows when you tell someone you love.'],
];

export const SCENARIOS: [string, [string, string, boolean][]][] = [
  [
    'Your friend has a period stain on her skirt in class. What do you do?',
    [
      ['Laugh and point it out to others', 'Ouch. That would really hurt her. Gigi would never!', false],
      ['Quietly tell her and lend her your sweater', 'Yes! That’s what a true friend does. You just made her day.', true],
      ['Pretend you didn’t see', 'Kind, but she might not know. A quiet word helps more.', false],
    ],
  ],
  [
    'Someone you don’t know messages you online and asks for a photo. What do you do?',
    [
      ['Send one, they seem nice', 'Never share photos with strangers online. Not even “nice” ones.', false],
      ['Block, don’t reply, and tell a grown-up', 'Exactly right. You stayed safe and got help.', true],
      ['Reply and ask who they are', 'Better not to reply at all. Block and tell a grown-up.', false],
    ],
  ],
];

export const WHATS_INSIDE_STATS = [
  {
    bg: '#E3DAF5',
    stroke: '#5A4385',
    icon: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6',
    title: '9',
    sub: 'chapters of Gigi’s story',
  },
  {
    bg: '#FFF4C7',
    stroke: '#8A6410',
    icon: 'M9 11V6a2 2 0 0 1 4 0v5l4 1a2 2 0 0 1 1.5 2.3L18 19H10l-3-4a1.7 1.7 0 0 1 2.5-2.2L9 11',
    title: '[30+]',
    sub: 'activities',
  },
  {
    bg: '#D8ECF8',
    stroke: '#2F6494',
    icon: 'M6 3h12v18H6zM11 18h2',
    title: 'Any device',
    sub: 'phone, tablet or laptop',
  },
  {
    bg: '#D4EFE4',
    stroke: '#24735A',
    icon: 'M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6',
    title: 'You see progress',
    sub: 'never her private answers',
  },
];

export const CHOOSE_CARDS = [
  {
    slug: 'the-awkward-age-ebook',
    kick: 'eBOOK',
    title: 'The Awkward Age eBook',
    defaultNote: 'One-time · yours to keep',
    pts: [
      'The full illustrated story, 9 chapters',
      'Myth busters, sorting games, mood check-ins and scenarios',
      'Any device, instant access',
      'You see progress, not her private notes',
    ],
    bg: '#FFFFFF',
    ink: '#2F6494',
    best: false,
  },
  {
    slug: 'digital-starter-bundle',
    kick: 'eBOOK + COURSE',
    title: 'eBook + GirlHood: HerNext',
    defaultNote: 'Lifetime access to both',
    pts: [
      'Everything in the eBook',
      '15 expert video lessons in Hinglish',
      'Games, badges, a private diary, a certificate',
      'Lifetime access to both',
    ],
    bg: '#FDEFF0',
    ink: '#A8365A',
    best: true,
  },
];

export const EBOOK_FAQS = [
  {
    q: 'How does she get it?',
    a: 'Right after payment, sign in on any device with the phone number you used and an OTP. The eBook is waiting in her Infano space.',
  },
  {
    q: 'Is it the same as the paperback book?',
    a: 'Same story and chapters, plus interactive activities after each chapter.',
  },
  {
    q: 'What can I see as a parent?',
    a: 'Chapters and activities finished. Never her private notes or answers.',
  },
  {
    q: 'Can I pay cash on delivery?',
    a: 'eBooks need online payment (UPI, card or net banking) so they open instantly.',
  },
];
