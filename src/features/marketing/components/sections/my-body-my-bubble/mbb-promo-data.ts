export interface CrewMember {
  name: string;
  sub: string;
  badge: string;
  img: string;
  face: string;
  alt: string;
  ink: string;
  panel: string;
  text: string;
  factBg: string;
  tagline: string;
  stats: [string, number][];
  fact: string;
  teach: string;
}

export const CREW: CrewMember[] = [
  {
    name: 'Tara',
    sub: 'age 8 · Player 1',
    badge: '★ PLAYER 1',
    img: '/my-body-my-bubble/promo/assets/09832e925264e2f8695d7cf02dc3d4d0.webp',
    face: '/my-body-my-bubble/promo/assets/43276614dbb886171775486abb784de9.webp',
    alt: 'Tara, 8, waving in her purple star dungarees',
    ink: '#E8574A',
    panel: '#FFF1EC',
    text: '#3D2C4A',
    factBg: '#FFFFFF',
    tagline: 'Curious, kind, and getting braver!',
    stats: [
      ['CURIOSITY', 5],
      ['BRAVE VOICE', 2],
    ],
    fact: 'Loves drawing and dancing, and wears her sneakers with everything. Yes, even party dresses!',
    teach:
      'Over one year, Tara finds out her body belongs to her, and that her voice can be soft, strong or LOUD.',
  },
  {
    name: 'Bubbli',
    sub: 'Bubble buddy',
    badge: 'BUBBLE BUDDY',
    img: '/my-body-my-bubble/promo/assets/475a3a73b8fd3982477bab2119bb782b.webp',
    face: '/my-body-my-bubble/promo/assets/2a96ac10db120b281134df8213b7478a.webp',
    alt: 'Bubbli, a shimmering rainbow bubble with a happy face',
    ink: '#2F86B8',
    panel: '#EAF6FC',
    text: '#3D2C4A',
    factBg: '#FFFFFF',
    tagline: 'Bloop! Pops up when Tara needs a friend.',
    stats: [
      ['BOUNCINESS', 5],
      ['WOBBLE ALERT', 4],
    ],
    fact: 'Popped out of Tara’s birthday bubble machine. Goes all wobbly when something feels not-okay.',
    teach: 'Her bubble: the invisible space around her body that belongs only to her. It glows when she is safe.',
  },
  {
    name: 'Jugnu',
    sub: 'Glow guide',
    badge: 'GLOW GUIDE',
    img: '/my-body-my-bubble/promo/assets/171cf8153f82b2edc7ee460d9b40b5b1.webp',
    face: '/my-body-my-bubble/promo/assets/2614890e156ee7fa5941650b77cd8d83.webp',
    alt: 'Jugnu, a tiny smiling firefly with a glowing golden tail',
    ink: '#B8860B',
    panel: '#FFF8E1',
    text: '#3D2C4A',
    factBg: '#FFFFFF',
    tagline: 'A tiny firefly with a big, bright heart.',
    stats: [
      ['GLOW POWER', 4],
      ['GOOD LISTENER', 5],
    ],
    fact: 'His tail shines brighter every time Tara speaks up, and goes dim when she hides a worry.',
    teach: 'To notice the tummy feeling that says “something’s wrong”, and to trust it.',
  },
  {
    name: 'Gigi',
    sub: 'age 13 · Big cousin',
    badge: 'BIG COUSIN · GUIDE',
    img: '/my-body-my-bubble/promo/assets/2ac684dd9dfece82c4a6f2d1bb88a26b.webp',
    face: '/my-body-my-bubble/promo/assets/d7041ab438149e32c1d0cccba8fdd44b.webp',
    alt: 'Gigi, 13, with curly red hair and glasses, holding the Bubble Map',
    ink: '#C2456A',
    panel: '#FDEFF4',
    text: '#3D2C4A',
    factBg: '#FFFFFF',
    tagline: 'Big-sister advice, any time of day.',
    stats: [
      ['BIG-SIS ADVICE', 5],
      ['MAP SKILLS', 5],
    ],
    fact: 'Sends Tara voice notes full of tips, and drew the Bubble Map herself (it’s inside the cover!).',
    teach: 'That there’s always someone to ask, and no question is too silly or too big.',
  },
  {
    name: 'Chupchap',
    sub: 'The sneaky shadow',
    badge: 'LOCKED · LEVEL 4',
    img: '/my-body-my-bubble/promo/assets/c8df483094229152e72c81ab6db8e11c.webp',
    face: '/my-body-my-bubble/promo/assets/bcbeba12c03cedbf5be32ca737c45b6e.webp',
    alt: 'Chupchap, a grey cloud-shadow peeking around a curtain',
    ink: '#B9B4D6',
    panel: '#2E2A45',
    text: '#FFFFFF',
    factBg: 'rgba(255,255,255,.08)',
    tagline: '“Shhh… stay quiet.”',
    stats: [
      ['SNEAKINESS', 4],
      ['POWER WHEN YOU SPEAK UP', 0],
    ],
    fact: 'He whispers “good girls don’t make a fuss” and hides in the corner of the pictures. Can she spot him?',
    teach: 'To recognise the voice that says “keep it secret”, and to answer back: “No! I’m telling!”',
  },
];

export const FAMILY_GROWNUPS: [string, string, string][] = [
  ['Mumma', 'always listens & believes', '/my-body-my-bubble/promo/assets/7031d1482a88bc1676b25951489e2637.webp'],
  ['Papa', 'plays games & protects', '/my-body-my-bubble/promo/assets/7e79f1f977f3226aa2f8c203d7fca4af.webp'],
  ['Dadi', 'stories & shadow-puppets', '/my-body-my-bubble/promo/assets/c50f1ebffbdb2c2bb5f86b9e0f9f4452.webp'],
  ['Kabir', 'little brother, 5', '/my-body-my-bubble/promo/assets/136cff048b1c637bfa9f992f09e1bd6c.webp'],
  ['Zoya', 'best friend, 8', '/my-body-my-bubble/promo/assets/5fb3ae06328e2a6788d4d08da47c041e.webp'],
];

export interface MapLevel {
  n: string;
  kick: string;
  title: string;
  lesson: string;
  desc: string;
  pts: string[];
  power: string;
  img: string;
  bg: string;
  ink: string;
  c: string;
}

export const LEVELS: MapLevel[] = [
  {
    n: '1',
    kick: 'LEVEL 1 · MARCH',
    title: 'Birthday Morning',
    lesson: 'My body belongs to me',
    desc: 'Tara turns eight, and a bubble machine gift brings Bubbli to life. She learns about her bubble, and real names for every body part, from head to toe.',
    pts: ['My body belongs to me', 'Real names for body parts'],
    power: 'Glow',
    img: '/my-body-my-bubble/promo/assets/afc4b6dec07a748f647f0f1b95dfa033.webp',
    bg: '#FDE3DF',
    ink: '#D9483C',
    c: '#E8574A',
  },
  {
    n: '2',
    kick: 'LEVEL 2 · APRIL',
    title: 'Doctor Day at School',
    lesson: 'The Three Doors',
    desc: 'A school check-up and a PE period teach the Three Doors: green is safe, yellow means ask, red means stop and tell.',
    pts: ['Safe and unsafe touch', 'Not sure? Tell a grown-up'],
    power: 'Colours',
    img: '/my-body-my-bubble/promo/assets/bae5efce516f97f85b6b05e4a1d81b40.webp',
    bg: '#DDF0F8',
    ink: '#2F86B8',
    c: '#3A9AD0',
  },
  {
    n: '3',
    kick: 'LEVEL 3 · MAY',
    title: 'Bade Mama’s Wedding',
    lesson: 'Finding my voice',
    desc: 'At a big family wedding, Tara listens to her tummy and learns she can say no to a hug kindly, even with family.',
    pts: ['Saying no to hugs and photos', 'Asking others first'],
    power: 'Shield',
    img: '/my-body-my-bubble/promo/assets/e7b2affdaec8759c83ee3c7d134e544a.webp',
    bg: '#FBE0EC',
    ink: '#B83A78',
    c: '#C9488A',
  },
  {
    n: '4',
    kick: 'LEVEL 4 · JUNE',
    title: 'Guests to Stay',
    lesson: 'Kind and brave',
    desc: 'Guests stay for a whole month. Tara spots red flags, learns which secrets must be told, and finds her big Elephant Voice.',
    pts: ['Kind AND brave with elders', 'My calm, strong voice'],
    power: 'Elephant Trumpet',
    img: '/my-body-my-bubble/promo/assets/126d017ebdbf81aead52b442d2d954e5.webp',
    bg: '#DDF2EA',
    ink: '#24735A',
    c: '#2F9A78',
  },
  {
    n: '★',
    kick: 'FINALE · MONSOON',
    title: 'Family Bubble Night',
    lesson: 'We listen, we believe you, always',
    desc: 'The lights go out on a rainy night, and the whole family makes promises together, and builds Tara’s Helping Hand.',
    pts: ['Remember it all, together', 'Helping Hand and promises'],
    power: 'Full glow!',
    img: '/my-body-my-bubble/promo/assets/76b6527ecaeb30d7ebddb26da5fad678.webp',
    bg: '#FFF1D6',
    ink: '#B8860B',
    c: '#F2B544',
  },
];

export const LEVEL_POSITIONS: [number, number][] = [
  [5, 63],
  [29, 50],
  [51, 47],
  [73, 47],
  [95, 40],
];

export const ACTIVITY_TABS: [string, string, string, string, string, string][] = [
  ['door', 'Door Detective', 'Green, yellow or red?', '#DDF2EA', '#24735A', 'LEVEL 2 · DOOR DETECTIVE'],
  ['dial', 'The Voice Dial', 'Soft, strong, LOUD', '#FDE3DF', '#D9483C', 'LEVEL 3 · VOICE DIAL'],
  ['secret', 'Secret or Surprise?', 'Will everyone find out soon?', '#FFF1D6', '#B8860B', 'LEVEL 4 · SECRET OR SURPRISE'],
  ['hand', 'My Helping Hand', 'Five grown-ups she can tell', '#E6DDFA', '#5A4385', 'FINALE · MY HELPING HAND'],
];

export const ACTIVITY_SCREENS = [
  'linear-gradient(180deg, #DDF2EA, #E6F4FB)',
  'linear-gradient(180deg, #FFE9E4, #FFF4D6)',
  'linear-gradient(180deg, #FFF4D6, #FCE6EF)',
  'linear-gradient(180deg, #E6DDFA, #DDF2EA)',
];

export const DOOR_SITUATIONS: [string, number, string][] = [
  [
    'The school nurse checks your ears, and your teacher is right there in the room.',
    0,
    'A normal check-up, with a grown-up you trust in the room. Safe!',
  ],
  [
    'A new uncle at a party wants a big hug, and your tummy feels wobbly.',
    1,
    'You can say “No thank you” and give a high-five instead. Check with Mumma.',
  ],
  [
    'Someone touches you and says, “Let’s keep this our little secret.”',
    2,
    'Stop, get away and tell a grown-up you trust. Always. It’s never your fault.',
  ],
];

export const DOORS: [string, string, string][] = [
  ['GREEN', 'safe', '#3FA673'],
  ['YELLOW', 'ask', '#E6A417'],
  ['RED', 'stop & tell', '#E8574A'],
];

export const SECRET_SITUATIONS: [string, 'surprise' | 'secret', string][] = [
  [
    'We’re making a birthday card for Papa. Shh, we’ll give it to him on Sunday!',
    'surprise',
    'Papa finds out on Sunday, so it’s a happy surprise.',
  ],
  [
    '“Don’t tell Mumma or Dadi, okay? Good girls keep secrets.”',
    'secret',
    'Nobody will ever find out. That’s a secret that must be told to a grown-up.',
  ],
  [
    'Kabir hid Dadi’s present under the bed for her party tomorrow.',
    'surprise',
    'Dadi finds out tomorrow, so it’s a surprise. Fun!',
  ],
];

export const HAND_PEOPLE: [string, number, number][] = [
  ['Mumma', 30.5, 39],
  ['Papa', 40.5, 25],
  ['Dadi', 50.5, 18],
  ['Gigi Didi', 60.5, 22],
  ['Rao Ma’am', 77, 45],
];

export const DIAL_LEVELS: [string, string, number, string, string, string][] = [
  ['Soft', 'No thank you.', -60, '26px', '#24735A', '#3FA673'],
  ['Strong', 'Please stop.', 0, '34px', '#8A6410', '#E6A417'],
  ['LOUD', 'STOP. NOW.', 60, '46px', '#D9483C', '#E8574A'],
];

export const WHY_CARDS: [string, string, string, string, string][] = [
  [
    'Read to me, or read together',
    'A cast of real voices reads every page with words that glow, or you read aloud and she taps to hear.',
    'M3 18v-6a9 9 0 0 1 18 0v6M3 18a2 2 0 0 0 2 2h1v-6H5a2 2 0 0 0-2 2zM21 18a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2z',
    '#FDE3DF',
    '#D9483C',
  ],
  [
    '10–15 minutes a level',
    'One level per sitting, stopping while she’s still enjoying it. Her place is saved.',
    'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
    '#FFF1D6',
    '#B8860B',
  ],
  [
    'Grown-up notes built in',
    'Talk-about-it questions in every level and a parent guide, so you always know what to say next.',
    'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6M9 8h6M9 12h4',
    '#E6DDFA',
    '#5A4385',
  ],
  [
    'Gentle, never scary',
    'Real body-part names, no frightening scenes. Every hard moment ends with Tara safe, heard and believed.',
    'M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 5.5-7 10-7 10z',
    '#FBE0EC',
    '#B83A78',
  ],
  [
    'Made for Indian homes',
    'Dadi and Nani, a big family wedding, guests who stay a month, and Indian voices.',
    'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
    '#DDF2EA',
    '#24735A',
  ],
  [
    'Private by design',
    'Voice games only measure how loud she is. Nothing is ever recorded or sent.',
    'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
    '#DDF0F8',
    '#2F86B8',
  ],
];

export const PEEK_PAGES: [string, string][] = [
  ['/my-body-my-bubble/promo/assets/3d5c1990dc02e6603939026b3a067981.webp', 'Gigi’s letter to Tara at the start of the book'],
  ['/my-body-my-bubble/promo/assets/e1a937b6fb3772e312e9a7a66e8acf26.webp', 'Tara’s Bubble Map contents page'],
  ['/my-body-my-bubble/promo/assets/afc4b6dec07a748f647f0f1b95dfa033.webp', 'Tara meets Bubbli'],
  ['/my-body-my-bubble/promo/assets/bae5efce516f97f85b6b05e4a1d81b40.webp', 'PE period: Stop. Now.'],
  ['/my-body-my-bubble/promo/assets/e7b2affdaec8759c83ee3c7d134e544a.webp', 'Gigi’s Voice Dial'],
  ['/my-body-my-bubble/promo/assets/126d017ebdbf81aead52b442d2d954e5.webp', 'The Mouse, the Tiger and the Elephant'],
  ['/my-body-my-bubble/promo/assets/35d74131afe5f83022bd8c1066e9da8a.webp', 'My Helping Hand'],
  ['/my-body-my-bubble/promo/assets/af45815823dca955039d92d91ee1cfa4.webp', 'A child who is heard grows up brave'],
];

export const FAQS: { q: string; a: string; defaultOpen?: boolean }[] = [
  {
    q: 'Is it right for my child’s age?',
    a: 'It is written for ages 6 to 10. Six- and seven-year-olds enjoy it most with a grown-up beside them; older children can read it on their own.',
    defaultOpen: true,
  },
  {
    q: 'Will it scare her?',
    a: 'No. It uses real body-part names but no frightening scenes. Every hard moment ends with Tara safe, heard and believed.',
  },
  {
    q: 'Do I need to read it to her?',
    a: 'You don’t have to: the cast reads every page aloud, with the words glowing as they’re spoken. Reading together is lovely though, and the talk-about-it questions help you know what to say next.',
  },
  {
    q: 'What devices does it work on?',
    a: 'Phone, tablet and laptop, in the browser. Her place is saved, so she can pick up where she left off.',
  },
  {
    q: 'Does it record my child’s voice?',
    a: 'No. Voice games only measure how loud she is. Nothing is ever recorded or sent.',
  },
];
