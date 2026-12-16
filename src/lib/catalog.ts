// Products, bundles and pay-the-difference pricing. Prices in INR, no GST on consumer products.
import type { OfferingKey } from './rewards/types';

export type ProductKey = Exclude<OfferingKey, 'free'>;
export interface Product {
  key: ProductKey;
  name: string;
  short: string;
  price: number;
  kind: 'digital' | 'print';
  ageBand: '10–14' | '6–8';
  /** Where it appears in her space. */
  where: 'Library' | 'Journey';
  bg: string;
  ink: string;
  sub: string;
  cover: string;
  units: string[];
  unitLabel: string;
}

export const PRODUCTS: Record<ProductKey, Product> = {
  ebook: { key: 'ebook', name: 'The Awkward Age eBook', short: 'eBook', price: 299, kind: 'digital', ageBand: '10–14', where: 'Library', bg: '#D8ECF8', ink: '#1F4F7A', sub: '9 chapters + 36 activities · opens instantly', cover: '/img/cover-aa.webp', units: ['Mind', 'Heart', 'Cyber', 'Puberty', 'Red Dot 1', 'Red Dot 2', 'Red Dot 3', 'Pressure', 'Choices'], unitLabel: 'chapters' },
  book: { key: 'book', name: 'The Awkward Age book', short: 'Paperback book', price: 499, kind: 'print', ageBand: '10–14', where: 'Library', bg: '#E3DAF5', ink: '#5A4385', sub: '230-page paperback book · ships in 6–7 days', cover: '/img/cover-aa.webp', units: ['Ch 1', 'Ch 2', 'Ch 3', 'Ch 4', 'Ch 5', 'Ch 6', 'Ch 7', 'Ch 8', 'Ch 9'], unitLabel: 'chapters' },
  wb: { key: 'wb', name: 'Gigi’s Field Guide', short: 'Workbook', price: 349, kind: 'print', ageBand: '10–14', where: 'Library', bg: '#FFF4C7', ink: '#7A5A10', sub: '90-page workbook she writes in · ships in 6–7 days', cover: '/img/cover-fg.webp', units: ['Me', 'Body', 'Feelings', 'Friends', 'Online'], unitLabel: 'sections' },
  course: { key: 'course', name: 'GirlHood: HerNext', short: 'HerNext course', price: 499, kind: 'digital', ageBand: '10–14', where: 'Journey', bg: '#FBD3DC', ink: '#A8365A', sub: 'Expert-led course · 15 video lessons · 4 worlds', cover: '/all-products-template/img/hernext-course.png', units: ['World 1', 'World 2', 'World 3', 'World 4'], unitLabel: 'worlds' },
  bubble: { key: 'bubble', name: 'My Body, My Bubble eBook', short: 'Bubble eBook', price: 199, kind: 'digital', ageBand: '6–8', where: 'Library', bg: '#FFE3CC', ink: '#9A4A16', sub: 'Body-safety picture story · ages 6–10', cover: '/img/cover-bb.webp', units: ['My body', 'My bubble', 'No', 'Go', 'Tell', 'Grown-ups'], unitLabel: 'stories' },
};

export interface Bundle { id: string; name: string; items: ProductKey[]; price: number; tag: string }
export const BUNDLES: Bundle[] = [
  { id: 'set', name: 'Book + Workbook set', items: ['book', 'wb'], price: 799, tag: 'Paperback set' },
  { id: 'ecourse', name: 'eBook + HerNext', items: ['ebook', 'course'], price: 699, tag: 'Read + learn' /* [CONFIRM price] */ },
  { id: 'full', name: 'The Awkward Age complete', items: ['book', 'wb', 'course'], price: 1099, tag: 'Best value' },
];

/** What the family paid per product (used as credit when they upgrade to a bundle). */
export type Owned = Partial<Record<ProductKey, number>>;

export interface Offer { id: string; name: string; tag: string; items: ProductKey[]; missing: ProductKey[]; credit: number; pay: number; price: number; save: number }

/** Pay-the-difference: bundles that contain something already owned are offered at bundle price minus what was paid. */
export function offers(owned: Owned, ageBand: string, prices: Partial<Record<string, number>> = {}): Offer[] {
  if (ageBand === '6–8') return [];
  return BUNDLES.map((b) => {
    const have = b.items.filter((k) => owned[k] !== undefined), missing = b.items.filter((k) => owned[k] === undefined);
    const price = prices[b.id] ?? b.price;
    const credit = have.reduce((s, k) => s + (owned[k] || 0), 0), pay = Math.max(0, price - credit);
    const solo = missing.reduce((s, k) => s + (prices[k] ?? PRODUCTS[k].price), 0);
    return { id: b.id, name: b.name, tag: b.tag, items: b.items, missing, credit, pay, price, save: solo - pay, haveN: have.length };
  }).filter((o) => o.missing.length).sort((a, b) => b.haveN - a.haveN || b.save - a.save).map(({ haveN, ...o }) => o);
}

/** Cheapest way to add one product (alone or via a bundle upgrade). */
export function bestPriceFor(key: ProductKey, owned: Owned, ageBand: string, prices: Partial<Record<string, number>> = {}): { pay: number; viaBundle: Offer | null } {
  const price = prices[key] ?? PRODUCTS[key].price;
  const o = offers(owned, ageBand, prices).filter((x) => x.missing.length === 1 && x.missing[0] === key).sort((a, b) => a.pay - b.pay)[0];
  return o && o.pay < price ? { pay: o.pay, viaBundle: o } : { pay: price, viaBundle: null };
}

export const CATALOG_TO_SHOP_SLUG: Record<string, string> = {
  ebook: 'the-awkward-age-ebook',
  book: 'the-awkward-age-book',
  wb: 'the-awkward-age-workbook',
  course: 'girlhood-hernext-foundation',
  bubble: 'my-body-my-bubble-ebook',
  set: 'print-reader-bundle',
  ecourse: 'digital-starter-bundle',
  full: 'complete-growth-bundle',
};

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
