import { ACTIVITIES, BOOK_ASSET_BASE } from '../catalog';
import type { ActivityId, BadgeId, BookEvent, BookState } from '../types';

export const PW = 432;
export const PH = 648;
export const FONT_K: Record<string, number> = { n: 0.888, p: 0.85, t: 0.837, emoji: 0.88 };

export interface ChapterMeta {
  n: number;
  file: string;
  r: [number, number];
  label?: string;
  title: string;
  sub: string;
  blurb: string;
  quote: string;
  hero: string;
  heroAlt: string;
  acts: ActivityId[];
  mins: number;
  doneMsg?: string;
  kind?: 'front' | 'back';
}

export type BookWord = [
  string, // text
  number, // x
  number, // y
  number, // size
  string, // font key
  number, // weight
  number, // italic
  string, // color
];

export interface StoryBlock {
  t: string;
  key?: string;
  kind?: string;
  img?: string;
  who?: string;
  c?: 'g' | 'y' | 'r';
  n?: number;
  w: Array<[number, number]>;
}

export interface BookPageData {
  id: number;
  title?: string;
  custom?: string;
  mode?: string;
  layers: Array<{ box: [number, number, number, number] }>;
  cuts: Array<{ name: string; box: [number, number, number, number] }>;
  words: BookWord[];
  blocks: StoryBlock[];
  imgs: Record<string, [number, number, number, number]>;
  segs?: Array<{ v: string; cue: string }>;
}

export interface ChapterJson {
  voices: Record<string, { name: string }>;
  pages: BookPageData[];
}

export interface TimingJson {
  words: Array<[number, number, number]>;
  segs: Array<{ i: number; t0: number; t1: number }>;
  _pk?: Record<string, [number, number]>;
}

export const CHS: readonly ChapterMeta[] = [
  { n: 0, file: `${BOOK_ASSET_BASE}/data/ch0.json`, r: [1, 8], label: 'Welcome', title: 'Before You Begin', sub: 'The cover, a hello from Infano.Care, expert notes and Gigi’s welcome', blurb: 'Meet Gigi, hear from the psychologist and gynaecologist who helped write this book, and find out what is inside.', quote: 'Know your body. Guard your mind. Speak your truth.', hero: `${BOOK_ASSET_BASE}/art/p6_sA.webp`, heroAlt: 'Gigi waving hello', acts: [], mins: 8, kind: 'front' },
  { n: 1, file: `${BOOK_ASSET_BASE}/data/ch1.json`, r: [9, 24], title: 'Mind Matters', sub: 'Mental health & wellbeing for a Gen Z world', blurb: 'Join Gigi on the day a broken tiffin sets off a storm in her head, and find out what helped.', quote: 'It’s okay not to be okay. Healing is part of the hustle.', hero: `${BOOK_ASSET_BASE}/art/p13_sA.webp`, heroAlt: 'Gigi and her best friend Riha sitting together under a tree', acts: ['storm', 'mood'], mins: 12, doneMsg: 'Gigi survived the storm, and so did you. Now try her tools.' },
  { n: 2, file: `${BOOK_ASSET_BASE}/data/ch2.json`, r: [25, 48], title: 'Heart to Heart', sub: 'Real talk on relationships & communication', blurb: 'One unanswered sticker, a pushy crush question and a guilt-trip from her bestie. Watch Gigi learn to speak her truth.', quote: 'If it’s not real, it’s just noise. Speak your truth.', hero: `${BOOK_ASSET_BASE}/art/p29_sA.webp`, heroAlt: 'Gigi, Saira and Tanvi in a group hug', acts: ['flags', 'chat'], mins: 18, doneMsg: 'Gigi learned to speak her truth. Your turn to practise.' },
  { n: 3, file: `${BOOK_ASSET_BASE}/data/ch3.json`, r: [49, 66], title: 'Cyber Safe', sub: 'Thriving online with smart digital citizenship', blurb: 'One mean comment on a #NoFilter selfie turns Gigi\'s Sunday upside down. Then a classmate gets bullied in a viral reel.', quote: 'Post it like your future self is watching.', hero: `${BOOK_ASSET_BASE}/art/p52_sA.webp`, heroAlt: 'Gigi looking at a mean comment on her phone', acts: ['shield', 'phish'], mins: 14, doneMsg: 'Your screen is a window, not a mirror. Now lock it down.' },
  { n: 4, file: `${BOOK_ASSET_BASE}/data/ch4.json`, r: [67, 105], title: 'Puberty Unplugged', sub: 'Hormonal changes & mood swings: what\'s really going on?', blurb: 'Gigi falls asleep and wakes up on Puberty Planet: Hormone HQ, the Sweat Squad, the Skin Drama Zone and the Mood Swing Museum.', quote: 'My mood is like Wi-Fi: strong one second, gone the next.', hero: `${BOOK_ASSET_BASE}/art/p70_sA.webp`, heroAlt: 'Gigi writing in her journal on a beanbag', acts: ['passport', 'glowkit'], mins: 28, doneMsg: 'Hi… new you! Time to explore and glow.' },
  { n: 5, file: `${BOOK_ASSET_BASE}/data/ch5.json`, r: [106, 132], title: 'The Red Dot Journey 1', sub: 'Understanding your cycle, flow & irregularities', blurb: 'Gigi\'s little cousin Tara gets her first period, and Gigi explains the whole cycle as a four-episode K-Drama.', quote: 'Periods aren’t taboo, they’re just a part of the vibe. Own it.', hero: `${BOOK_ASSET_BASE}/art/p109_sA.webp`, heroAlt: 'Gigi helping Tara in the school washroom', acts: ['cycle', 'crown'], mins: 24, doneMsg: 'Season complete! Now replay the drama your way.' },
  { n: 6, file: `${BOOK_ASSET_BASE}/data/ch6.json`, r: [133, 146], title: 'The Red Dot Journey 2', sub: 'Breaking taboos, hygiene and embracing change', blurb: 'A school trip, a pad left too long, and a visit to Dr. Bloom: Gigi learns why hygiene is power.', quote: 'Periods aren’t a hush-hush thing. They’re a power thing.', hero: `${BOOK_ASSET_BASE}/art/p135_sA.webp`, heroAlt: 'Gigi in a tent on the school trip', acts: ['kit', 'mythjar'], mins: 16, doneMsg: 'Wrap it right, bin it tight. Now pack like a pro.' },
  { n: 7, file: `${BOOK_ASSET_BASE}/data/ch7.json`, r: [147, 166], title: 'The Red Dot Journey 3', sub: 'Discomforts, disorders & infections: understanding your body', blurb: 'Two missed periods send Gigi into a Google spiral, until Tara Maasi helps her learn to listen to her body.', quote: 'It’s not ‘just a period.’ It’s my body talking, and I’m finally listening.', hero: `${BOOK_ASSET_BASE}/art/p159_sA.webp`, heroAlt: 'Gigi and Maasi talking on the balcony', acts: ['decoder', 'diary'], mins: 24, doneMsg: 'Your body is not punishing you. It\'s talking. Let\'s listen.' },
  { n: 8, file: `${BOOK_ASSET_BASE}/data/ch8.json`, r: [167, 198], title: 'Breaking the Pressure', sub: 'Balancing academics, social pressures & self-worth', blurb: 'The Toppers Club, party aunties asking about JEE, and a failed test. Gigi finds her own voice.', quote: 'It’s not about being perfect; it’s about being you, unapologetically.', hero: `${BOOK_ASSET_BASE}/art/p168_sA.webp`, heroAlt: 'Gigi studying late at her desk', acts: ['cooker', 'mirror'], mins: 32, doneMsg: 'You are more than your marks. Let the steam out.' },
  { n: 9, file: `${BOOK_ASSET_BASE}/data/ch9.json`, r: [199, 220], title: 'Smart Choices', sub: 'Personal safety, POCSO & empowerment', blurb: 'A frightening moment on the school bus sparks a skit, and a movement. Know your rights, your circle and your code word.', quote: 'Your boundaries aren’t up for debate. Only you decide who gets in.', hero: `${BOOK_ASSET_BASE}/art/p204_sA.webp`, heroAlt: 'Gigi and friends planning the skit', acts: ['court', 'circle'], mins: 22, doneMsg: 'Being safe is not a wish. It\'s your right.' },
  { n: 10, file: `${BOOK_ASSET_BASE}/data/ch10.json`, r: [221, 229], label: 'Epilogue', title: 'The Walk That Said It All', sub: 'Mall diaries and real talk', blurb: 'Gigi and Riha walk home after a day out and look back on everything they\'ve learned, from the first red dot to finding their voice.', quote: 'Tie the laces properly, be brave, and walk it anyway.', hero: `${BOOK_ASSET_BASE}/art/p228_sA.webp`, heroAlt: 'Gigi writing in her diary under the night sky', acts: ['letter', 'recap'], mins: 9, doneMsg: 'You made it through the whole Awkward Age. 💜' },
  { n: 11, file: `${BOOK_ASSET_BASE}/data/ch11.json`, r: [230, 232], label: 'The End', title: 'Thank You, Bestie', sub: 'A thank-you, the back cover and an invite to the Infano.Care community', blurb: 'Gigi’s journey ends here, but yours is just starting. Join girls like you on Instagram and in the Infano.Care community.', quote: 'Be ~You~tiful from the inside.', hero: `${BOOK_ASSET_BASE}/art/p228_sA.webp`, heroAlt: 'Gigi writing in her diary under the night sky', acts: [], mins: 3, kind: 'back' },
];

export const STORY_CH = CHS.filter((c) => c.n >= 1 && c.n <= 10);

export const ORD: Record<number, number[]> = {};
for (const c of CHS) {
  ORD[c.n] = [];
  for (let p = c.r[0]; p <= c.r[1]; p++) ORD[c.n].push(p);
}

export const chOf = (p: number) => (CHS.find((c) => p >= c.r[0] && p <= c.r[1]) || CHS[0]).n;
export const getChMeta = (n: number) => CHS.find((c) => c.n === n) || CHS[0];
export const chLabel = (n: number) => getChMeta(n).label || `Chapter ${n}`;

export const GL: Record<string, [string, string, string]> = {
  tiffin: ['tiffin', 'TIF-in · noun', 'A lunch box. In India it is often a round steel box with stacked tiers that clip together.'],
  lucknow: ['Lucknow', 'LUCK-now · city', 'The capital of Uttar Pradesh in northern India, known for its food, poetry and polite manners (tehzeeb).'],
  neem: ['neem', 'neem · tree', 'A big shady tree found all over India. Its shade is a favourite place to sit and talk.'],
  dimag: ['dimag', 'di-MAAG · Hindi', 'Hindi for "brain" or "mind".'],
  dadi: ['Dadi', 'DAA-dee · Hindi', "Grandmother (your father's mother)."],
  chai: ['chai', 'chai · drink', 'Spiced milky tea, a daily favourite in Indian homes.'],
  samosa: ['samosa', 'suh-MO-sa · snack', 'A crispy triangle pastry filled with spiced potato and peas.'],
  didi: ['didi', 'DEE-dee · Hindi', 'Big sister, or a friendly way to call an older girl.'],
  counselor: ['counselor', 'COWN-sel-er · person', 'A trained person at school you can talk to about worries, feelings or friendships. Talking to them is private and normal.'],
  mental: ['mental health', 'MEN-tl helth', 'How you think, feel and cope. Everyone has mental health, just like everyone has physical health.'],
  yaar: ['yaar', 'yaar · Hindi slang', 'Like "dude" or "buddy": a friendly word between friends.'],
  gatekeeping: ['gatekeeping', 'slang', 'Keeping something to yourself instead of sharing. "No gatekeeping!" means "Tell us!"'],
  boundarie: ['boundaries', 'BOWN-dreez', 'Your invisible lines: what is okay and not okay for you. Healthy friends respect them.'],
  boundary: ['boundary', 'BOWN-dree', 'An invisible line about what is okay and not okay for you. Healthy friends respect it.'],
  guilttripping: ['guilt-tripping', 'GILT-trip-ing', 'Making someone feel guilty so they do what you want, instead of sharing your feelings honestly.'],
  gaslighting: ['gaslighting', 'GAS-ly-ting', "When someone makes you doubt your own memory or feelings, e.g. \"That never happened, you're too sensitive.\""],
  manipulation: ['emotional manipulation', 'man-ip-yoo-LAY-shun', 'Using feelings like guilt or fear to control someone. It can happen even in friendships.'],
  insta: ['Insta', 'slang', 'Short for Instagram.'],
  di: ['Di', 'DEE · Hindi', 'Short for didi, big sister.'],
  mumma: ['Mumma', 'MUM-ma', 'Mum, Mom.'],
  bff: ['BFF', 'B-F-F', 'Best friend forever.'],
};

export function glKey(t: string): string | null {
  const raw = t.toLowerCase().replace(/[^a-z]/g, '');
  const k = raw.replace(/s$/, '');
  return GL[raw] ? raw : GL[k] ? k : null;
}

export const ACTLINK: Record<number, ActivityId> = {
  56: 'shield', 58: 'phish', 74: 'passport', 95: 'glowkit', 113: 'cycle',
  125: 'crown', 134: 'mythjar', 144: 'kit', 154: 'diary', 159: 'decoder',
  187: 'cooker', 198: 'mirror', 213: 'court', 216: 'circle', 223: 'recap', 229: 'letter',
};

export const HOT: Record<number, Array<[string, number, number, string]>> = {
  16: [['moodmeter', 216, 415, "Tap Gigi's Mood Meter"], ['try-color', 216, 610, 'Try Color My Mood']],
  18: [['breath', 216, 608, 'Breathe with Gigi (4-4-4)']],
  21: [['hz', 218, 322, 'Listen']],
  22: [['hz', 319, 226, 'Play 432 Hz']],
  31: [['quiz', 216, 318, 'Take the quiz']],
  33: [['scenes', 330, 175, 'Play the scenes']],
  36: [['mybubble', 312, 318, 'Build your bubble']],
  37: [['scenes', 330, 300, 'Play the scenes']],
};

export const LINKS: Record<number, Array<[string, number, number, number, number, string, number?]>> = {
  2: [['https://infano.care/', 181, 436, 253, 509, 'Visit infano.care', 524]],
  230: [['https://infano.care/adolescentProgram/', 168, 222, 264, 318, 'Enrol in the course', 364]],
};

export const ACTIVITY_INFO: Record<ActivityId, { title: string; desc: string; mins: string; bg: string; art?: string }> = {
  storm: { title: 'Calm the Storm', desc: "Turn Gigi's worry clouds into stars, one tool at a time: breathing, talking, writing, listening and gratitude.", mins: '5 min', bg: 'linear-gradient(#4d4372,#9a86c0)', art: `${BOOK_ASSET_BASE}/art/p12_sA.webp` },
  mood: { title: 'Color My Mood', desc: "Colour your day in four slices with Gigi's Mood Meter, finish the sentence, and keep a private mood card.", mins: '3 min', bg: '#fdf3f7' },
  flags: { title: 'Red Flag, Green Flag', desc: "Swipe through real situations from Gigi's friendships. Is it healthy, iffy or a red flag? Learn what to say back.", mins: '5 min', bg: 'linear-gradient(135deg,#d9f2e3,#fff5d6 50%,#fde0e4)' },
  chat: { title: 'Speak Your Truth', desc: 'Chat as Gigi with the Squad and with Mumma. Choose what to say, see what happens, then build your own I-statement.', mins: '6 min', bg: '#e9f7ef' },
  shield: { title: 'Privacy Shield Lab', desc: "Set up Gigi's profile like a cyber-smart girl. Switch on the settings that protect her and test real threats.", mins: '4 min', bg: 'linear-gradient(135deg,#e4f5f5,#efe4fb)' },
  phish: { title: 'Spot the Phish', desc: 'Tap the clues inside shady DMs before they trick Gigi.', mins: '4 min', bg: '#fdf3f7' },
  passport: { title: 'Puberty Planet Passport', desc: 'Stamp your passport across Hormone HQ, Sweat Squad, Skin Drama Zone and the Mood Museum.', mins: '5 min', bg: 'linear-gradient(135deg,#fde3ec,#efe4fb)' },
  glowkit: { title: 'My Glow-Up Kit', desc: 'Build a gentle AM/PM care routine that fits your skin and hair.', mins: '4 min', bg: '#fff7ea' },
  cycle: { title: 'Cycle K-Drama', desc: 'Play through the 4 episodes of your menstrual cycle like a K-Drama.', mins: '5 min', bg: 'linear-gradient(135deg,#fde3ec,#fff5d6)' },
  crown: { title: 'Design Your Ovulene Crown', desc: 'Pick the 3 words that belong on your crown and keep it in your profile.', mins: '3 min', bg: '#fdf3f7' },
  kit: { title: 'Pack Your Period Kit', desc: 'Pack the smart essentials for your school bag.', mins: '4 min', bg: '#e9f7ef' },
  mythjar: { title: 'The Myth Jar', desc: 'Crack open period myths and sort fact from fiction.', mins: '4 min', bg: 'linear-gradient(135deg,#efe4fb,#e4f5f5)' },
  decoder: { title: 'Body Signal Decoder', desc: 'Decode what cramps, mood shifts and cycle changes are telling you.', mins: '5 min', bg: '#fff7ea' },
  diary: { title: 'My Cycle Diary', desc: 'Log days, flow and notes privately in your own calendar.', mins: '3 min', bg: '#fdf3f7' },
  cooker: { title: 'The Pressure Cooker', desc: 'Let the steam out of exam and family expectations.', mins: '4 min', bg: 'linear-gradient(135deg,#fde3ec,#fff5d6)' },
  mirror: { title: 'Mirror of Me', desc: 'Answer back the inner critic with real, kind truths.', mins: '4 min', bg: '#efe4fb' },
  court: { title: 'Courtroom of Courage', desc: 'Know your boundaries, your rights and POCSO.', mins: '5 min', bg: 'linear-gradient(135deg,#e4f5f5,#d9f2e3)' },
  circle: { title: 'My Trusted Circle', desc: 'Name the safe adults and friends in your corner + your code word.', mins: '3 min', bg: '#e9f7ef' },
  letter: { title: 'Dear Future Me', desc: 'Write and seal a private letter to your future self.', mins: '5 min', bg: 'linear-gradient(135deg,#fde3ec,#efe4fb)' },
  recap: { title: 'The Big Recap', desc: 'Look back at everything you mastered and claim your certificate.', mins: '4 min', bg: 'linear-gradient(135deg,#fff5d6,#fde3ec)' },
};

export interface KeepsakeEntry {
  icon: string;
  title: string;
  detail: string;
  route: ActivityId;
}

export function collectKeepsakes(store: BookState): KeepsakeEntry[] {
  const keep: KeepsakeEntry[] = [];
  if (Array.isArray(store.moods) && store.moods.length) {
    keep.push({ icon: '🎨', title: 'Mood cards', detail: `${store.moods.length} saved`, route: 'mood' });
  }
  if (store.st_glow && ((store.st_glow.am || []).length || (store.st_glow.pm || []).length)) {
    const steps = (store.st_glow.am || []).length + (store.st_glow.pm || []).length;
    keep.push({ icon: '🧴', title: 'My glow-up routine', detail: `${steps} steps`, route: 'glowkit' });
  }
  if (store.done?.crown) {
    keep.push({ icon: '👑', title: 'My Ovulene crown', detail: (store.st_crown?.words || []).join(' · ') || 'Saved', route: 'crown' });
  }
  if (store.cycleLog && Object.keys(store.cycleLog).length) {
    keep.push({ icon: '📅', title: 'My cycle diary', detail: `${Object.keys(store.cycleLog).length} days logged`, route: 'diary' });
  }
  if (store.st_circle?.people?.length) {
    keep.push({ icon: '🤝', title: 'My trusted circle', detail: `${store.st_circle.people.length} people`, route: 'circle' });
  }
  if (store.st_letter?.sealed && store.st_letter.at && store.st_letter.open) {
    const op = store.st_letter.at + store.st_letter.open * 864e5;
    const label = op > Date.now() ? `Opens ${new Date(op).toLocaleDateString()}` : 'Ready to open';
    keep.push({ icon: '💌', title: 'Letter to future me', detail: label, route: 'letter' });
  }
  if (store.done?.recap) {
    keep.push({ icon: '📜', title: 'Certificate', detail: 'The Big Recap', route: 'recap' });
  }
  return keep;
}

export function chapterProgress(store: BookState, n: number): number {
  const o = ORD[n] || [];
  const read = store.read || {};
  return o.length ? Math.round((o.filter((p) => read[p]).length / o.length) * 100) : 0;
}

export function trackNewBadges(store: BookState): { nextState: BookState; events: BookEvent[] } {
  const earned = { ...(store.earned || {}) };
  const read = store.read || {};
  const done = store.done || {};
  const now = new Date().toISOString();
  const events: BookEvent[] = [];

  const grant = (id: BadgeId, title: string, extra?: Partial<BookEvent>) => {
    if (earned[id]) return;
    earned[id] = now;
    events.push({ type: 'badge_earned', at: now, user: null, badge: id, title, ...extra });
  };

  if (Object.keys(read).length) grant('welcome', 'Opened the book');
  for (const c of STORY_CH) {
    const readAll = ORD[c.n].every((p) => read[p]);
    if (readAll) {
      grant(`read${c.n}` as BadgeId, `${c.title} reader`, { chapter: c.n });
    }
    for (const k of c.acts) {
      if (done[k]) grant(k, ACTIVITIES[k] || k, { activity: k });
    }
  }
  const allRead = STORY_CH.every((c) => ORD[c.n].every((p) => read[p]));
  const allActs = STORY_CH.every((c) => c.acts.every((k) => done[k]));
  if (allRead && allActs) {
    grant('graduate', 'Awkward Age Graduate');
    events.push({ type: 'book_completed', at: now, user: null });
  }

  return {
    nextState: { ...store, earned },
    events,
  };
}

// Chapter JSON & Audio Pack caches
const chapterCache = new Map<number, Promise<ChapterJson>>();
export function fetchChapter(n: number): Promise<ChapterJson> {
  const existing = chapterCache.get(n);
  if (existing) return existing;
  const p = fetch(getChMeta(n).file).then((r) => {
    if (!r.ok) throw new Error(`Failed to load chapter ${n}`);
    return r.json() as Promise<ChapterJson>;
  });
  chapterCache.set(n, p);
  return p;
}

const timingCache = new Map<number, Promise<Record<string, unknown>>>();
export async function loadTiming(pageId: number): Promise<TimingJson | null> {
  const n = chOf(pageId);
  let chP = timingCache.get(n);
  if (!chP) {
    chP = fetch(`${BOOK_ASSET_BASE}/audio/t${n}.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
    timingCache.set(n, chP);
  }
  const all = await chP;
  let timing = all[String(pageId)] as TimingJson | undefined;
  if (!timing && !all._pk) {
    timing = await fetch(`${BOOK_ASSET_BASE}/audio/p${pageId}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<TimingJson>) : null))
      .catch(() => null) ?? undefined;
  }
  if (!timing) return null;
  if (timing.words) {
    timing.words = [...timing.words].sort((a, b) => a[1] - b[1]);
  }
  return timing;
}

const audioUrlCache = new Map<number, Promise<string>>();
const packBlobCache = new Map<number, Promise<Blob>>();

export function getAudioUrl(pageId: number): Promise<string> {
  const cached = audioUrlCache.get(pageId);
  if (cached) return cached;

  const promise = (async () => {
    const n = chOf(pageId);
    await loadTiming(pageId);
    const all = (await timingCache.get(n)) || {};
    const pk = all._pk as Record<string, [number, number]> | undefined;
    const entry = pk?.[String(pageId)];

    if (!entry) {
      const b = await fetch(`${BOOK_ASSET_BASE}/audio/p${pageId}.mp3`).then((r) => r.blob());
      return URL.createObjectURL(b);
    }

    const [offset, len] = entry;
    const url = `${BOOK_ASSET_BASE}/audio/a${n}.mp3`;
    let slice: Blob;
    const existingPack = packBlobCache.get(n);
    if (existingPack) {
      slice = (await existingPack).slice(offset, offset + len);
    } else {
      const res = await fetch(url, { headers: { Range: `bytes=${offset}-${offset + len - 1}` } });
      if (res.status === 206) {
        slice = await res.blob();
      } else {
        const fullPromise = res.blob();
        packBlobCache.set(n, fullPromise);
        slice = (await fullPromise).slice(offset, offset + len);
      }
    }
    return URL.createObjectURL(new Blob([slice], { type: 'audio/mpeg' }));
  })().catch((err) => {
    audioUrlCache.delete(pageId);
    throw err;
  });

  audioUrlCache.set(pageId, promise);
  return promise;
}
