// Demo family data for every purchase scenario in the design.
// In production this comes from your API; the rewards state is built by replaying real learning events.
import { PRODUCTS, type Owned, type ProductKey } from './catalog';
import { emptyState, processEvent } from './rewards/engine';
import type { ChildRewardsState, EventType, LearningEvent } from './rewards/types';

export type ScenarioKey = 'none' | 'ebook' | 'book' | 'course' | 'set' | 'ecourse' | 'full' | 'bubble';
export const SCENARIOS: Record<ScenarioKey, { label: string; owned: Owned }> = {
  none: { label: 'New account · nothing bought', owned: {} },
  ebook: { label: 'eBook only', owned: { ebook: 299 } },
  book: { label: 'Paperback book only', owned: { book: 499 } },
  course: { label: 'HerNext course only', owned: { course: 499 } },
  set: { label: 'Book + Workbook set', owned: { book: 459, wb: 340 } },
  ecourse: { label: 'eBook + HerNext bundle', owned: { ebook: 299, course: 400 } },
  full: { label: 'The Awkward Age complete', owned: { book: 459, wb: 320, course: 320 } },
  bubble: { label: 'Bubble eBook (age 7)', owned: { bubble: 199 } },
};

export interface Kid { id: string; name: string; age: number; ageBand: '10–14' | '6–8'; stage: string }
export const kidFor = (s: ScenarioKey): Kid => (s === 'bubble'
  ? { id: 'child_meera', name: 'Meera', age: 7, ageBand: '6–8', stage: 'Little Me (6–8)' }
  : { id: 'child_meera', name: 'Meera', age: 12, ageBand: '10–14', stage: 'The Awkward Age (10–14)' });

/** Shipping step for printed items: 0 ordered, 1 packed, 2 shipped, 3 delivered. */
export const SHIP_STEPS = [['Ordered', '28 Nov'], ['Packed', '29 Nov'], ['Shipped', '30 Nov'], ['Delivered', '4 Dec']] as const;

const day = (n: number) => { const d = new Date(Date.UTC(2026, 10, 28 + n)); return d.toISOString().slice(0, 10); };
let n = 0;
const ev = (type: EventType, d: number, payload?: LearningEvent['payload']): LearningEvent => ({ id: 'demo_' + (n++), childId: 'child_meera', type, occurredAt: day(d) + 'T18:30:00.000Z', localDate: day(d), payload });

/** Builds the rewards state by replaying a plausible week of learning for the scenario. */
export function buildRewards(scenario: ScenarioKey, ship: number, ticked: number[]): ChildRewardsState {
  const owned = SCENARIOS[scenario].owned, kid = kidFor(scenario);
  const s = emptyState(kid.id, kid.ageBand);
  s.entitlements = (Object.keys(owned) as ProductKey[]).map((k) => ({ offering: k, status: PRODUCTS[k].kind === 'print' && ship < 3 ? 'awaiting_delivery' : 'active' }));
  const E: LearningEvent[] = [ev('onboarding.seed_planted', 0)];
  for (let d = 0; d < 6; d++) E.push(ev('diary.checkin', d));
  for (let d = 0; d < 3; d++) E.push(ev('journal.entry_saved', d * 2));
  for (let d = 0; d < 4; d++) E.push(ev('myth.answered', d, { correct: true }));
  for (let d = 0; d < 2; d++) E.push(ev('calm.session_completed', d + 1));
  if (owned.course !== undefined) {
    ['1.1', '1.2', '1.3', '2.1'].forEach((l, i) => ['watch', 'play', 'discover', 'reflect'].forEach((st) => E.push(ev('course.step_completed', i + 1, { lessonId: l, step: st }))));
    E.push(ev('course.checkin_scored', 3, { worldId: 'w1', score: 9 }));
    E.push(ev('course.world_pauses_complete', 3, { worldId: 'w1' }));
    for (let i = 0; i < 10; i++) E.push(ev('myth.answered', 2, { correct: true }));
    for (let i = 0; i < 6; i++) E.push(ev('course.gigi_tapped', 4));
  }
  if (owned.ebook !== undefined) {
    [1, 2].forEach((c) => E.push(ev('ebook.chapter_completed', c + 1, { chapter: c })));
    for (let a = 1; a <= 8; a++) E.push(ev('ebook.activity_completed', 2 + (a % 3), { activityId: 'act' + a }));
  }
  if (ship >= 3) {
    if (owned.book !== undefined) ticked.forEach((c) => E.push(ev('book.chapter_ticked', 6, { chapter: c })));
    if (owned.wb !== undefined) for (let p = 1; p <= 12; p++) E.push(ev('wb.page_stamped', 6, { page: p }));
  }
  if (owned.bubble !== undefined) {
    [1, 2, 3].forEach((st) => E.push(ev('bubble.story_read', st, { story: st })));
    for (let a = 1; a <= 6; a++) E.push(ev('bubble.activity_completed', 2 + (a % 3), { activityId: 'b' + a }));
  }
  for (const e of E) processEvent(s, e);
  return s;
}

/** Learning progress per product for the parent view and her shelves. */
export function productProgress(key: ProductKey, ship: number, ticked: number[]): { done: number; total: number } {
  switch (key) {
    case 'ebook': return { done: 2, total: 9 };
    case 'course': return { done: 4, total: 15 };
    case 'book': return { done: ship >= 3 ? ticked.length : 0, total: 9 };
    case 'wb': return { done: ship >= 3 ? 12 : 0, total: 90 };
    case 'bubble': return { done: 3, total: 6 };
  }
}
