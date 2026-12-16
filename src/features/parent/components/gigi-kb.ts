export interface GigiLocalMatch {
  safety?: boolean;
  lines: string[];
  cta?: { label: string; href: string };
  chips: string[];
}

interface KBEntry {
  id: string;
  keys: string[];
  a: string[];
  cta: [string, string] | null;
  chips: string[];
}

export const GIGI_START_CHIPS = [
  'I’m a parent',
  'I’m a girl',
  'I’m from a school',
  'About Infano',
  'Who are the experts?',
  'What is HerNext?',
];

const SAFETY_KEYS = [
  'hurt myself',
  'kill myself',
  'suicide',
  'want to die',
  'self harm',
  'self-harm',
  'cut myself',
  'abuse',
  'touched me',
  'touches me',
  'unsafe touch',
  'someone hurt',
  'hit me',
  'beats me',
  'forced',
  'blackmail',
  'nude',
];

const KB: KBEntry[] = [
  {
    id: 'hello',
    keys: ['hi', 'hello', 'hey', 'namaste', 'hii'],
    a: [
      'Hi bestie! I’m Gigi. I can help with growing-up questions (periods, body changes, feelings, friends, online life) and anything about Infano: our story, our experts, our books, eBook, course and school programme.',
      'Who am I chatting with?',
    ],
    cta: null,
    chips: ['I’m a parent', 'I’m a girl', 'I’m from a school'],
  },
  {
    id: 'parent',
    keys: ['parent', 'mother', 'mom', 'mum', 'father', 'dad', 'my daughter'],
    a: ['Welcome! Lots of parents start here. Tell me her age and I’ll show you exactly where to begin.'],
    cta: null,
    chips: ['She’s 6–8', 'She’s 8–10', 'She’s 10–14'],
  },
  {
    id: 'girl',
    keys: ['i am a girl', 'i’m a girl', "i'm a girl", 'student', 'teen'],
    a: [
      'Yay! Ask me anything, nothing is too awkward. Pick a topic or type your question.',
      'Psst: your questions here aren’t shown to anyone.',
    ],
    cta: null,
    chips: ['Periods', 'My body is changing', 'Feelings & moods', 'Friends & online'],
  },
  {
    id: 'age68',
    keys: ['6–8', '6-8', 'age 6', 'age 7', 'age 8', '6 year', '7 year', '8 year'],
    a: [
      'At 6 to 8, the big topic is body safety: whose body it is, safe and unsafe touch, and which grown-ups to tell.',
      'My friend Tara’s picture story, My Body, My Bubble, teaches No, Go, Tell with tap-along activities.',
    ],
    cta: ['See My Body, My Bubble · ₹199 eBook', '/all-products'],
    chips: ['Is it age-appropriate?', 'How do I read it with her?', 'Delivery & COD'],
  },
  {
    id: 'age810',
    keys: ['8–10', '8-10', 'age 9', '9 year', '10 year'],
    a: [
      '8 to 10 is the getting-ready stage: early body changes, first conversations about periods, and friendships getting complicated.',
      'The Getting Ready books are coming soon, and you can reserve them free. Many parents of 9 and 10 year olds also start The Awkward Age a little early.',
    ],
    cta: ['Explore stages for parents', '/parents'],
    chips: ['Tell me about The Awkward Age', 'Take the stage quiz'],
  },
  {
    id: 'age1014',
    keys: ['10–14', '10-14', 'age 11', 'age 12', 'age 13', '11 year', '12 year', '13 year', '14 year', 'awkward age'],
    a: [
      '10 to 14 is my stage, The Awkward Age! Periods, crushes, phones, moods, all of it.',
      'Most families pick one of these: the 230-page book (₹499), the interactive eBook (₹299), or GirlHood: HerNext, the expert-led video course (₹499). The best value is Book + Workbook + HerNext together.',
    ],
    cta: ['Compare all Awkward Age options', '/all-products'],
    chips: ['What is HerNext?', 'Book or eBook?', 'Is it safe & private?'],
  },
  {
    id: 'hernext',
    keys: ['hernext', 'course', 'video', 'lesson', 'expert-led', 'expert led'],
    a: [
      'GirlHood: HerNext is our expert-led course for girls aged 10 to 14: 15 Hinglish video lessons in 4 worlds, built with our expert council, including a menstrual health specialist and a counselling psychologist.',
      'After every lesson there’s a game. She earns badges, grows a garden and keeps a diary that only she can read. You see her progress in your parent space.',
    ],
    cta: ['Explore HerNext · ₹499', '/course/girlhood-hernext'],
    chips: ['Can I see her diary?', 'Who are the experts?', 'Refunds'],
  },
  {
    id: 'bookvs',
    keys: ['book or ebook', 'ebook', 'e-book', 'print', 'difference', 'which one'],
    a: [
      'Both have the same 9 chapters. The paperback book (₹499) is for her shelf and ships in 6–7 days. The eBook (₹299) opens instantly on any device and adds tap-to-play activities and badges after every chapter.',
      'Lots of families get the book for reading and the course for doing.',
    ],
    cta: ['Try the eBook demo', '/gigi-the-awkward-age-ebook'],
    chips: ['Book + Workbook combo', 'Delivery & COD'],
  },
  {
    id: 'book',
    keys: ['the awkward age book', 'tell me about the awkward age', 'gigi book', 'chapters', 'what is in the book'],
    a: [
      'The Awkward Age is my book: 230 illustrated pages, 9 chapters, from Mind Matters and Cyber Safe to three Red Dot Journey chapters on periods and Smart Choices.',
      'It’s reviewed by our expert council, and written like a big sister talking, not a textbook.',
    ],
    cta: ['See inside the book · ₹499', '/gigi-the-awkward-age-book'],
    chips: ['Book or eBook?', 'Book + Workbook combo'],
  },
  {
    id: 'combo',
    keys: ['combo', 'bundle', 'workbook', 'field guide', 'save'],
    a: [
      'The Book + Workbook set is ₹799. Add HerNext and the whole set is ₹1,099, which saves ₹248 compared with buying each one separately.',
    ],
    cta: ['See the combos', '/all-products'],
    chips: ['Delivery & COD', 'Refunds'],
  },
  {
    id: 'price',
    keys: ['price', 'cost', 'how much', '₹', 'rupees', 'offer', 'discount'],
    a: [
      'Here’s the shelf: The Awkward Age book ₹499 · eBook ₹299 · Workbook ₹349 · HerNext course ₹499 · My Body, My Bubble eBook ₹199. Combos start at ₹799.',
      'The price you see is the price you pay. Delivery is free over ₹599.',
    ],
    cta: ['Shop all products', '/all-products'],
    chips: ['Book + Workbook combo', 'Delivery & COD'],
  },
  {
    id: 'ship',
    keys: ['delivery', 'shipping', 'cod', 'cash on delivery', 'track', 'when will', 'packaging'],
    a: [
      'Paperback books ship across India and usually arrive in 6 to 7 days, in plain, discreet packaging. Cash on delivery works on orders up to ₹2,000, and delivery is free over ₹599.',
      'eBooks and HerNext open the minute you pay.',
    ],
    cta: ['Shipping policy', '/legal#shipping'],
    chips: ['Refunds', 'Where is my order?'],
  },
  {
    id: 'order',
    keys: ['where is my order', 'my order', 'order status', 'not received'],
    a: [
      'I can’t see orders, but our care team can! Send your order ID on WhatsApp and a real person will reply within one working day.',
    ],
    cta: ['WhatsApp the care team', 'https://wa.me/919380228388'],
    chips: ['Delivery & COD', 'Refunds'],
  },
  {
    id: 'refund',
    keys: ['refund', 'return', 'cancel', 'money back'],
    a: [
      'Digital items get a full refund within 7 days. Paperback items can be cancelled before dispatch, or returned unopened within 7 days of delivery. Damaged? We replace it free.',
    ],
    cta: ['Refund policy', '/legal#refund'],
    chips: ['Delivery & COD', 'Talk to the team'],
  },
  {
    id: 'privacy',
    keys: ['diary', 'private', 'privacy', 'safe', 'data', 'see her', 'ads'],
    a: [
      'Her diary, journal and reflect answers stay private to her. You see chapters finished, activities done and badges. No ads are ever shown to children, and we never sell data.',
    ],
    cta: ['Read our safety promise', '/safety'],
    chips: ['What is HerNext?', 'Who are the experts?'],
  },
  {
    id: 'experts',
    keys: ['expert', 'council', 'doctor', 'who made', 'reviewed', 'who checks'],
    a: [
      'Our expert council checks what girls read, watch and play:',
      'Dr. Isha Kapoor, Menstrual Health Specialist (Gynaecology) · Ms. Gazal Luthra, Counselling Psychologist & Psychotherapist · Jasika Makhija, Clinical Nutritionist · Ms. Shipra Chawla, Soft Skills & Communication Coach.',
      'Their reviews don’t replace advice from your own doctor.',
    ],
    cta: ['Meet the experts', '/experts'],
    chips: ['Dr. Isha Kapoor', 'Gazal Luthra', 'Jasika Makhija', 'Shipra Chawla'],
  },
  {
    id: 'isha',
    keys: ['isha', 'kapoor', 'gynaec', 'menstrual health specialist'],
    a: [
      'Dr. Isha Kapoor is our Menstrual Health Specialist (Gynaecology). She helps young girls feel confident about their changing bodies, and reviews our period and puberty content.',
    ],
    cta: ['Meet Dr. Isha Kapoor', '/experts'],
    chips: ['Periods', 'Who are the experts?'],
  },
  {
    id: 'gazal',
    keys: ['gazal', 'ghazal', 'luthra', 'psycholog', 'therapist', 'counsell'],
    a: [
      'Ms. Gazal Luthra is a Counselling Psychologist & Psychotherapist. She supports adolescent girls in managing their emotions as they grow.',
    ],
    cta: ['Meet Gazal Luthra', '/experts'],
    chips: ['Feelings & moods', 'Who are the experts?'],
  },
  {
    id: 'jasika',
    keys: ['jasika', 'makhija', 'nutrition', 'diet', 'food'],
    a: [
      'Jasika Makhija is our Clinical Nutritionist (Dietetics). She focuses on healthy relationships with food and self-confidence.',
    ],
    cta: ['Meet Jasika Makhija', '/experts'],
    chips: ['My body is changing', 'Who are the experts?'],
  },
  {
    id: 'shipra',
    keys: ['shipra', 'chawla', 'soft skill', 'communication coach', 'life skill'],
    a: [
      'Ms. Shipra Chawla is our Soft Skills & Communication Coach. She has over 15 years of experience and has trained 1,500+ students in communication, soft skills and life skills.',
    ],
    cta: ['Meet Shipra Chawla', '/experts'],
    chips: ['Friends & online', 'Who are the experts?'],
  },
  {
    id: 'about',
    keys: ['about infano', 'what is infano', 'who are you', 'who is infano', 'infano care', 'infano.care', 'tell me about infano', 'your brand', 'company'],
    a: [
      'Infano is a wellness movement for girls in India. We help adolescent and young-adult girls become independent, confident women through knowledge, community and care.',
      'We make books (like my book, The Awkward Age), the expert-led HerNext course, and a school curriculum. Infano is run by BerryBird Technologies Private Limited.',
    ],
    cta: ['Read about Infano', '/about'],
    chips: ['Your mission', 'Your story', 'Where are you based?'],
  },
  {
    id: 'mission',
    keys: ['mission', 'vision', 'why infano', 'purpose', 'goal'],
    a: [
      'Our mission: empower adolescent and young-adult girls to become independent, confident women through knowledge, community and care.',
      'Our vision: a world where no girl feels alone in her growing-up journey, and every question and emotion is welcome.',
    ],
    cta: ['Read our story', '/about'],
    chips: ['Your story', 'Who are the experts?'],
  },
  {
    id: 'story',
    keys: ['story', 'founder', 'founded', 'started', 'who started', 'team', 'history'],
    a: [
      'Infano was founded by educators, mental-health professionals, technologists and women who remember their own adolescence.',
      'The team spent years listening to girls, parents and schools, and working with experts in psychology, medicine and education, before building Infano.',
    ],
    cta: ['Read our story', '/about'],
    chips: ['Your mission', 'Who are the experts?'],
  },
  {
    id: 'where',
    keys: ['where are you', 'based', 'office', 'address', 'location', 'raipur', 'bangalore', 'bengaluru', 'city'],
    a: ['We have an office in Koramangala, Bangalore, Karnataka, and our global head office is in Naya Raipur, Chhattisgarh.'],
    cta: ['Contact us', '/contact'],
    chips: ['Talk to the team', 'Your story'],
  },
  {
    id: 'school',
    keys: ['school', 'principal', 'teacher', 'classroom', 'cbse', 'icse', 'ib board', 'state board', 'curriculum'],
    a: [
      'For schools (CBSE, ICSE, IB and State Board) we run a year-long programme: expert sessions, menstrual-health packs, life skills, and parent and teacher sessions, mapped onto your calendar.',
      'Start with a free school health check, or book a 45-minute consultation with our School Partnerships team.',
    ],
    cta: ['Book a free health check', '/schools/health-check'],
    chips: ['See the programme', 'Talk to the team'],
  },
  {
    id: 'periods',
    keys: ['period', 'menstru', 'pad', 'cramp', 'bleed', 'first period', 'red dot'],
    a: [
      'Periods are a totally normal part of growing up. Your body is getting ready to be grown-up, one month at a time. The first one often comes between 9 and 15, and every body has its own clock.',
      'Pack a little kit for your school bag (a pad, spare undies, a wipe) and tell a trusted grown-up when it starts. If something feels really painful or unusual, a doctor can help. I’m a big sister, not a doctor!',
    ],
    cta: ['Read The Awkward Age book', '/gigi-the-awkward-age-book'],
    chips: ['My body is changing', 'Feelings & moods'],
  },
  {
    id: 'body',
    keys: ['body is changing', 'my body', 'breast', 'growth', 'puberty', 'pimple', 'sweat', 'hair'],
    a: [
      'Your body is changing because of puberty: growing taller, breasts starting to grow, a bit more sweat, maybe some pimples. It happens to everyone, at their own speed, and none of it is a race.',
      'Wash daily, wear clean clothes, and be kind to your mirror.',
    ],
    cta: ['Read The Awkward Age book', '/gigi-the-awkward-age-book'],
    chips: ['Periods', 'Feelings & moods'],
  },
  {
    id: 'feel',
    keys: ['feeling', 'mood', 'sad', 'angry', 'cry', 'anxious', 'stress', 'worried', 'jealous', 'calm'],
    a: [
      'Big feelings are normal in the awkward age. Your brain is growing too! Try naming the feeling by its colour, then breathe in for 4, hold for 4 and out for 4.',
      'If a feeling stays heavy for a long time, tell someone you trust. You don’t have to carry it alone.',
    ],
    cta: ['Read The Awkward Age book', '/gigi-the-awkward-age-book'],
    chips: ['Friends & online', 'Periods'],
  },
  {
    id: 'friends',
    keys: ['friend', 'online safety', 'my phone', 'first phone', 'screen time', 'troll', 'bully', 'peer', 'pressure', 'say no', 'crush'],
    a: [
      'Real friends respect your no. If a chat, a post or a person makes you feel uncomfortable, that’s a yellow or red light. Stop, don’t share, and tell a trusted grown-up.',
      'Online, keep personal stuff private and remember most photos are filtered.',
    ],
    cta: ['Read The Awkward Age book', '/gigi-the-awkward-age-book'],
    chips: ['Feelings & moods', 'My body is changing'],
  },
  {
    id: 'talk',
    keys: ['talk to the team', 'human', 'contact', 'call', 'whatsapp', 'email', 'real person'],
    a: ['Of course! Our care team replies within one working day: parents Mon–Sat 9am–8pm, schools Mon–Fri 9am–6pm (IST).'],
    cta: ['Contact us', '/contact'],
    chips: ['Delivery & COD', 'Refunds'],
  },
  {
    id: 'quiz',
    keys: ['quiz', 'stage quiz', 'not sure', 'recommend', 'suggest', 'what should i buy', 'which product'],
    a: ['Easy! Tell me her age, or take the 1-minute stage quiz.'],
    cta: ['Take the stage quiz', '/parents/quiz'],
    chips: ['She’s 6–8', 'She’s 8–10', 'She’s 10–14'],
  },
];

const ALIASES: Record<string, string> = {
  Periods: 'periods',
  'My body is changing': 'body',
  'Feelings & moods': 'feel',
  'Friends & online': 'friends',
  'I’m a parent': 'parent',
  'I’m a girl': 'girl',
  'I’m from a school': 'school',
  'She’s 6–8': 'age68',
  'She’s 8–10': 'age810',
  'She’s 10–14': 'age1014',
  'What is HerNext?': 'hernext',
  'Book or eBook?': 'bookvs',
  'Tell me about The Awkward Age': 'book',
  'Book + Workbook combo': 'combo',
  'Delivery & COD': 'ship',
  Refunds: 'refund',
  'Is it safe & private?': 'privacy',
  'Can I see her diary?': 'privacy',
  'Who are the experts?': 'experts',
  'Talk to the team': 'talk',
  'Take the stage quiz': 'quiz',
  'Dr. Isha Kapoor': 'isha',
  'Gazal Luthra': 'gazal',
  'Jasika Makhija': 'jasika',
  'Shipra Chawla': 'shipra',
  'Your mission': 'mission',
  'Your story': 'story',
  'Where are you based?': 'where',
  'About Infano': 'about',
  'See the programme': 'school',
  'Where is my order?': 'order',
  'Is it age-appropriate?': 'age68',
  'How do I read it with her?': 'age68',
};

export function isSafetyTrigger(text: string): boolean {
  const normalized = ` ${text.toLowerCase().replace(/[?!.,]/g, ' ')} `;
  return SAFETY_KEYS.some((key) => normalized.includes(key));
}

export function findLocalGigiReply(text: string): GigiLocalMatch {
  const normalized = ` ${text.toLowerCase().replace(/[?!.,]/g, ' ')} `;

  if (isSafetyTrigger(text)) {
    return {
      safety: true,
      lines: [
        'I’m really glad you told me. What you’re describing matters, and it’s not your fault.',
        'Please talk to a grown-up you trust right now, like a parent, teacher or school counsellor. You can also call Childline 1098 for free, any time. If you’re in danger, call 112.',
      ],
      chips: ['Talk to the team'],
    };
  }

  if (ALIASES[text]) {
    const aliased = KB.find((entry) => entry.id === ALIASES[text]);
    if (aliased) {
      return {
        lines: aliased.a,
        cta: aliased.cta ? { label: aliased.cta[0], href: aliased.cta[1] } : undefined,
        chips: aliased.chips,
      };
    }
  }

  let best: KBEntry | null = null;
  let score = 0;
  for (const entry of KB) {
    for (const key of entry.keys) {
      const hit =
        key.length <= 3
          ? new RegExp(`\\b${key}\\b`).test(normalized)
          : normalized.includes(key);
      if (hit && key.length > score) {
        best = entry;
        score = key.length;
      }
    }
  }

  if (best) {
    return {
      lines: best.a,
      cta: best.cta ? { label: best.cta[0], href: best.cta[1] } : undefined,
      chips: best.chips,
    };
  }

  return {
    lines: [
      'Hmm, I can only answer things about Infano and growing up, so that one’s outside my bubble.',
      'I can tell you about our story, our experts, our books and course, delivery and refunds, or answer a growing-up question. Try one of these:',
    ],
    chips: ['About Infano', 'Who are the experts?', 'What is HerNext?', 'Periods'],
  };
}
