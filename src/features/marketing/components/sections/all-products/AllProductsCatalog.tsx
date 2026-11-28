'use client';

import type { CSSProperties } from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Trash2, ArrowRight, Sparkles, X } from 'lucide-react';
import {
  AgeFilter,
  CHIP_BG,
  CHIP_INK,
  COMBOS,
  ComboItem,
  FORMAT_BADGE,
  FormatKey,
  IMG_BASE,
  PRODUCT_ICONS,
  PRODUCTS,
  ProductItem,
  SHELF_BG,
  SHELF_DOT,
  formatInr,
} from './all-products-data';
import { useCartStore } from '@/store/cart-store';

interface AllProductsCatalogProps {
  products?: ProductItem[];
  combos?: ComboItem[];
  formatFilter: FormatKey;
  ageFilter: AgeFilter;
  sortMode: 0 | 1;
  counts: Record<FormatKey, number>;
  addedIds: Record<string, boolean>;
  savedIds: Record<string, boolean>;
  reservedIds: Record<string, boolean>;
  openLookId: string | null;
  onSelectFormat: (f: FormatKey) => void;
  onSelectAge: (a: AgeFilter) => void;
  onToggleSort: () => void;
  onToggleSave: (id: string) => void;
  onToggleLook: (id: string) => void;
  onAddProduct: (id: string) => void;
  onReserveProduct: (id: string) => void;
  onAddCombo: (id: string) => void;
}

const FORMAT_TABS: [FormatKey, string][] = [
  ['all', 'Everything'],
  ['print', 'Printed books'],
  ['ebook', 'eBooks'],
  ['course', 'Courses'],
  ['combo', 'Combos'],
];

const AGE_BUTTONS: [AgeFilter, string][] = [
  ['all', 'All'],
  ['6–8', '6–8'],
  ['10–14', '10–14'],
];

const KICKER_MAP: Record<FormatKey, string> = {
  all: 'the whole shelf',
  print: 'to hold and keep',
  ebook: 'read, tap, try',
  course: 'watch, play, earn badges',
  combo: 'better together',
};

const HEADING_MAP: Record<FormatKey, string> = {
  all: 'Everything we make',
  print: 'Printed books',
  ebook: 'eBooks with activities',
  course: 'Expert courses',
  combo: 'Combos',
};

function ProductMockup({ p }: { p: ProductItem }) {
  if (p.kind === 'book') {
    return (
      <div className="flex-none [perspective:900px] [filter:drop-shadow(0_16px_14px_rgba(61,44,74,0.28))]">
        <div className="relative w-[128px] h-[177px] [transform-style:preserve-3d] [transform:rotateY(24deg)]">
          <img
            src={`${IMG_BASE}/cover-aa.webp`}
            alt="The Awkward Age book cover"
            className="absolute inset-0 w-full h-full object-cover rounded-[1px_4px_4px_1px] block"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-[1px_4px_4px_1px]"
            style={{
              background:
                'linear-gradient(90deg, rgba(0,0,0,.30) 0, rgba(255,255,255,.28) 2.2%, rgba(0,0,0,.12) 4.5%, rgba(0,0,0,0) 9%), linear-gradient(115deg, rgba(255,255,255,0) 42%, rgba(255,255,255,.22) 52%, rgba(255,255,255,0) 62%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute top-0 -left-[14px] w-[14px] h-[177px] origin-right [transform:rotateY(-90deg)] flex items-center justify-center overflow-hidden"
            style={{ background: 'linear-gradient(180deg, #F2A23A, #D9672B 55%, #4B3A8C)' }}
          >
            <span className="[writing-mode:vertical-rl] rotate-180 text-[12px] font-extrabold tracking-[0.04em] text-white whitespace-nowrap">
              The Awkward Age
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (p.kind === 'wb') {
    return (
      <div className="relative">
        <span aria-hidden="true" className="absolute -right-[14px] top-[30px] w-[30px] h-[30px] rounded-full bg-[#FFE08A] border-[3px] border-white shadow-[0_4px_8px_rgba(0,0,0,0.15)] rotate-[12deg]" />
        <span aria-hidden="true" className="absolute -right-[18px] top-[70px] w-[26px] h-[26px] rounded-[8px] bg-[#F4A3B4] border-[3px] border-white shadow-[0_4px_8px_rgba(0,0,0,0.15)] -rotate-[14deg]" />
        <span aria-hidden="true" className="absolute -right-[10px] top-[106px] w-[24px] h-[24px] rounded-full bg-[#9ED6BE] border-[3px] border-white shadow-[0_4px_8px_rgba(0,0,0,0.15)]" />
        <div className="flex-none [perspective:900px] [filter:drop-shadow(0_16px_14px_rgba(61,44,74,0.28))]">
          <div className="relative w-[136px] h-[175px] [transform-style:preserve-3d] [transform:rotateY(24deg)]">
            <img
              src={`${IMG_BASE}/cover-fg.webp`}
              alt="Gigi’s Field Guide workbook cover"
              className="absolute inset-0 w-full h-full object-cover rounded-[1px_4px_4px_1px] block"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-[1px_4px_4px_1px]"
              style={{
                background:
                  'linear-gradient(90deg, rgba(0,0,0,.30) 0, rgba(255,255,255,.28) 2.2%, rgba(0,0,0,.12) 4.5%, rgba(0,0,0,0) 9%), linear-gradient(115deg, rgba(255,255,255,0) 42%, rgba(255,255,255,.22) 52%, rgba(255,255,255,0) 62%)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute top-0 -left-[7px] w-[7px] h-[175px] origin-right [transform:rotateY(-90deg)] bg-[#5A2350] flex items-center justify-center overflow-hidden"
            >
              <span className="[writing-mode:vertical-rl] rotate-180 text-[8px] font-extrabold tracking-[0.04em] text-white whitespace-nowrap">
                Field Guide
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (p.kind === 'set') {
    return (
      <div className="relative saturate-[0.8]">
        <div className="flex-none [perspective:900px] [filter:drop-shadow(0_16px_14px_rgba(61,44,74,0.28))]">
          <div className="relative w-[190px] h-[156px] [transform-style:preserve-3d] [transform:rotateY(24deg)]">
            <img
              src={`${IMG_BASE}/cover-bb.webp`}
              alt="My Body, My Bubble cover"
              className="absolute inset-0 w-full h-full object-cover rounded-[1px_4px_4px_1px] block"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-[1px_4px_4px_1px]"
              style={{
                background:
                  'linear-gradient(90deg, rgba(0,0,0,.30) 0, rgba(255,255,255,.28) 2.2%, rgba(0,0,0,.12) 4.5%, rgba(0,0,0,0) 9%), linear-gradient(115deg, rgba(255,255,255,0) 42%, rgba(255,255,255,.22) 52%, rgba(255,255,255,0) 62%)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute top-0 -left-[9px] w-[9px] h-[156px] origin-right [transform:rotateY(-90deg)] flex items-center justify-center overflow-hidden"
              style={{ background: 'linear-gradient(180deg, #F3C9B5, #E05A4E)' }}
            >
              <span className="[writing-mode:vertical-rl] rotate-180 text-[8px] font-extrabold tracking-[0.04em] text-white whitespace-nowrap">
                My Body, My Bubble
              </span>
            </div>
          </div>
        </div>
        <span className="stamp absolute -right-[30px] -top-[26px] w-[74px] h-[74px] rounded-full border-[2.5px] border-dashed border-[#C2456A] bg-white text-[#C2456A] grid place-items-center text-center text-[11px] font-black leading-[1.1]">
          COMING
          <br />
          SOON
        </span>
      </div>
    );
  }

  if (p.kind === 'ebook' && p.id === 'aa-ebook') {
    return (
      <div
        className="tilt relative w-[136px] h-[182px] flex-none rounded-[16px] bg-[#1E1530] p-[7px] shadow-[0_16px_30px_rgba(61,44,74,0.28)]"
        style={{ '--r': '-3deg' } as CSSProperties}
      >
        <img
          src={`${IMG_BASE}/cover-aa.webp`}
          alt="The Awkward Age eBook on a tablet"
          className="w-full h-full object-cover rounded-[10px] block"
        />
        <span
          aria-hidden="true"
          className="absolute inset-[7px] rounded-[10px]"
          style={{
            background: 'linear-gradient(125deg, rgba(255,255,255,.18), rgba(255,255,255,0) 40%)',
          }}
        />
        <span className="float absolute -right-[38px] top-[18px] bg-white rounded-[14px_14px_14px_4px] py-1.5 px-2.5 text-[12px] font-extrabold text-[#3D2C4A] shadow-[0_8px_16px_rgba(61,44,74,0.15)] whitespace-nowrap">
          Tap to try ✓
        </span>
      </div>
    );
  }

  if (p.kind === 'ebook' && p.id === 'bb-ebook') {
    return (
      <div
        className="tilt relative w-[206px] h-[172px] flex-none rounded-[16px] bg-[#1E1530] p-[7px] shadow-[0_16px_30px_rgba(61,44,74,0.28)]"
        style={{ '--r': '-3deg' } as CSSProperties}
      >
        <img
          src={`${IMG_BASE}/cover-bb.webp`}
          alt="My Body, My Bubble eBook on a tablet"
          className="w-full h-full object-cover rounded-[10px] block"
        />
        <span
          aria-hidden="true"
          className="absolute inset-[7px] rounded-[10px]"
          style={{
            background: 'linear-gradient(125deg, rgba(255,255,255,.18), rgba(255,255,255,0) 40%)',
          }}
        />
        <span className="float absolute -right-[38px] top-[18px] bg-white rounded-[14px_14px_14px_4px] py-1.5 px-2.5 text-[12px] font-extrabold text-[#3D2C4A] shadow-[0_8px_16px_rgba(61,44,74,0.15)] whitespace-nowrap">
          Tap to try ✓
        </span>
      </div>
    );
  }

  return (
    <div
      className="tilt relative w-[98px] h-[196px] flex-none rounded-[19px] bg-[#1E1530] p-[6px] shadow-[0_16px_30px_rgba(61,44,74,0.28)]"
      style={{ '--r': '4deg' } as CSSProperties}
    >
      <img
        src={`${IMG_BASE}/hernext-screen.webp`}
        alt="A HerNext lesson screen"
        className="w-full h-full object-cover object-top rounded-[14px] block"
      />
      <span className="float f2 absolute -left-[30px] bottom-[26px] w-[46px] h-[46px] rounded-full bg-[#FFE08A] border-[3px] border-white grid place-items-center shadow-[0_8px_16px_rgba(61,44,74,0.15)]">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="#B07A10" />
        </svg>
      </span>
    </div>
  );
}

export function AllProductsCatalog({
  products = PRODUCTS,
  combos = COMBOS,
  formatFilter,
  ageFilter,
  sortMode,
  counts,
  addedIds,
  savedIds,
  reservedIds,
  openLookId,
  onSelectFormat,
  onSelectAge,
  onToggleSort,
  onToggleSave,
  onToggleLook,
  onAddProduct,
  onReserveProduct,
  onAddCombo,
}: AllProductsCatalogProps) {
  const { items: storeCartItems, openCart, clearCart } = useCartStore();
  const [offerDismissed, setOfferDismissed] = useState(false);
  const byId: Record<string, ProductItem> = {};
  products.forEach((p) => {
    byId[p.id] = p;
    byId[p.slug] = p;
  });
  PRODUCTS.forEach((p) => {
    if (!byId[p.id]) byId[p.id] = p;
    if (!byId[p.slug]) byId[p.slug] = p;
  });

  const ageOk = (p: ProductItem) => ageFilter === 'all' || ageFilter === p.age;

  let items = products.filter(
    (p) => (formatFilter === 'all' || formatFilter === p.fmt) && ageOk(p)
  ).sort((a, b) => (sortMode === 1 ? a.price - b.price : a.rank - b.rank));

  if (formatFilter === 'combo') items = [];

  const showCombos =
    (formatFilter === 'all' || formatFilter === 'combo') &&
    (ageFilter === 'all' || ageFilter === '10–14');

  const totalCount = items.length + (showCombos ? combos.length : 0);

  const cartCount = storeCartItems.reduce((sum, i) => sum + i.quantity, 0);
  const cartSum = storeCartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <>
      {/* Sticky Filter Bar */}
      <div
        id="catalog-shelf"
        className="sticky top-[74px] z-20 bg-[#FFFAF6]/97 border-b border-[#F1E4E8]"
      >
        <div className="max-w-[1200px] mx-auto py-3 px-6 flex flex-wrap gap-x-[18px] gap-y-2.5 items-center justify-between">
          <div role="tablist" aria-label="Format" className="flex flex-wrap gap-1.5">
            {FORMAT_TABS.map(([key, label]) => {
              const active = formatFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectFormat(key)}
                  className={`min-h-[44px] px-[14px] rounded-full font-extrabold text-[15px] inline-flex gap-1.5 items-center transition-colors ${
                    active
                      ? 'border-none bg-[#3D2C4A] text-white'
                      : 'border-[1.5px] border-[#E9DDE6] bg-white text-[#3D2C4A]'
                  }`}
                >
                  {label}
                  <span className="text-[12px] opacity-70">{counts[key]}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[14px] font-extrabold text-[#6E5B7A]">Her age</span>
            {AGE_BUTTONS.map(([key, label]) => {
              const active = ageFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectAge(key)}
                  className={`min-h-[44px] px-[14px] rounded-full font-extrabold text-[14px] transition-colors ${
                    active
                      ? 'border-none bg-[#3D2C4A] text-white'
                      : 'border-[1.5px] border-[#E9DDE6] bg-white text-[#3D2C4A]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onToggleSort}
              className="min-h-[44px] px-[14px] rounded-full border-[1.5px] border-[#E9DDE6] bg-white text-[#3D2C4A] font-extrabold text-[14px] inline-flex gap-1.5 items-center"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D2C4A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" />
              </svg>
              {sortMode === 1 ? 'Price: low to high' : 'Most loved'}
            </button>
          </div>
        </div>
      </div>

      {/* Product & Combo Shelf */}
      <section className="relative overflow-hidden bg-[#FFFAF6] py-12">
        {/* Decorative shapes */}
        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" className="absolute left-[41%] top-[21%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#E3DAF5" strokeWidth="2.5" />
        </svg>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" className="absolute left-[83%] top-[8%] opacity-55">
          <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#F7B4C3" />
        </svg>
        <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" className="absolute left-[68%] top-[14%] opacity-55">
          <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFF4C7" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[74%] top-[9%] opacity-55">
          <path d="M12 4v16M4 12h16" stroke="#D8ECF8" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" className="absolute left-[27%] top-[6%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#E3DAF5" strokeWidth="2.5" />
        </svg>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" className="absolute left-[55%] top-[55%] opacity-55">
          <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#F7B4C3" />
        </svg>
        <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" className="absolute left-[30%] top-[13%] opacity-55">
          <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFF4C7" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="absolute left-[7%] top-[74%] opacity-55">
          <path d="M12 4v16M4 12h16" stroke="#D8ECF8" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="absolute left-[28%] top-[82%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#E3DAF5" strokeWidth="2.5" />
        </svg>

        <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
          <div className="flex justify-between items-end gap-3 flex-wrap">
            <div>
              <div className="hand text-[26px] text-[#C2456A]">{KICKER_MAP[formatFilter]}</div>
              <h2 className="m-0 text-[clamp(30px,3.6cqi,44px)]">{HEADING_MAP[formatFilter]}</h2>
            </div>
            <span className="font-extrabold text-[#6E5B7A] bg-white rounded-full py-1.5 px-[14px] border border-[#F1E4E8]">
              {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          {items.length > 0 && (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-[26px] pt-2.5 items-stretch">
              {items.map((p) => {
                const added = !!addedIds[p.id];
                const digital = p.fmt !== 'print';
                const open = openLookId === p.id;
                const soon = !!p.soon;
                const reserved = !!reservedIds[p.id];
                const saved = !!savedIds[p.id];
                const badge = FORMAT_BADGE[p.fmt];

                const addLabel = soon
                  ? reserved
                    ? 'Reserved ✓'
                    : 'Reserve free · pay when it ships'
                  : added
                    ? 'Added ✓'
                    : (digital
                        ? p.fmt === 'course'
                          ? 'Start the course · '
                          : 'Buy & read now · '
                        : 'Add to cart · ') + formatInr(p.price);

                const addBtnClass = soon
                  ? reserved
                    ? 'border-none bg-[#2F7F62] text-white'
                    : 'border-2 border-[#3D2C4A] bg-white text-[#3D2C4A]'
                  : added
                    ? 'border-none bg-[#2F7F62] text-white'
                    : digital
                      ? 'border-none bg-[#3D2C4A] text-white'
                      : 'border-none bg-[#C2456A] text-white';

                return (
                  <article
                    key={p.id}
                    className={`pcard pop bg-white rounded-[26px] relative pt-[14px] px-[14px] pb-[18px] grid grid-rows-[auto_auto_1fr_auto] gap-[14px] ${
                      p.ribbon ? 'border-[3px] border-[#C2456A]' : 'border border-[#F1E4E8]'
                    }`}
                  >
                    {p.ribbon && (
                      <span className="absolute -top-[13px] left-[22px] z-[2] bg-[#C2456A] text-white rounded-full py-1 px-[14px] text-[12px] font-black tracking-[0.08em]">
                        {p.ribbon}
                      </span>
                    )}

                    {/* Card Visual Shelf */}
                    <div
                      className="relative h-[240px] rounded-[22px] overflow-hidden flex items-center justify-center"
                      style={{ background: soon ? '#F3EEF2' : SHELF_BG[p.fmt] }}
                    >
                      <svg
                        aria-hidden="true"
                        width="100%"
                        height="100%"
                        viewBox="0 0 300 240"
                        preserveAspectRatio="xMidYMid slice"
                        className="absolute inset-0"
                      >
                        <circle cx="250" cy="40" r="70" fill="#FFFFFF" opacity=".55" />
                        <circle cx="40" cy="210" r="60" fill="#FFFFFF" opacity=".45" />
                        <circle cx="70" cy="40" r="5" fill={SHELF_DOT[p.fmt]} />
                        <circle cx="262" cy="190" r="7" fill={SHELF_DOT[p.fmt]} />
                        <path
                          d="M220 130l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z"
                          fill={SHELF_DOT[p.fmt]}
                          opacity=".7"
                        />
                      </svg>
                      <div
                        aria-hidden="true"
                        className="absolute left-[18%] right-[18%] bottom-[22px] h-[14px] rounded-[50%] bg-[#3D2C4A]/14 blur-[6px]"
                      />
                      <div className="mockin relative">
                        <ProductMockup p={p} />
                      </div>

                      <span
                        className="absolute top-3 left-3 inline-flex gap-1.5 items-center rounded-full py-1 px-[11px] text-[11px] font-black tracking-[0.1em]"
                        style={
                          soon
                            ? { background: '#3D2C4A', color: '#FFFFFF' }
                            : { background: badge.bg, color: badge.color }
                        }
                      >
                        {soon ? 'COMING SOON' : badge.label}
                      </span>

                      <button
                        type="button"
                        aria-pressed={saved}
                        aria-label={`${saved ? 'Remove ' : 'Save '}${p.title}${saved ? ' from' : ' to'} your list`}
                        onClick={() => onToggleSave(p.id)}
                        className="absolute top-2 right-2 w-[44px] h-[44px] rounded-full border-none bg-white/92 grid place-items-center"
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"
                            fill={saved ? '#C2456A' : 'none'}
                            stroke="#C2456A"
                            strokeWidth="2"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>

                      <span className="absolute left-3 bottom-3 bg-white rounded-full py-1 px-[11px] text-[11px] font-black text-[#3D2C4A]">
                        AGES {p.age}
                      </span>
                    </div>

                    {/* Title & Subtitle */}
                    <div className="px-1.5 min-h-[58px]">
                      <h3 className="m-0 text-[21px] leading-[1.2]">{p.title}</h3>
                      <span className="text-[14px] font-bold text-[#6E5B7A]">{p.sub}</span>
                    </div>

                    {/* Bullet points & Quick Look */}
                    <div className="px-1.5 flex flex-col gap-2.5">
                      <ul className="m-0 p-0 list-none flex flex-col gap-2 text-[14px] text-[#4A3A57]">
                        {p.pts.map(([iconName, text]) => (
                          <li key={text} className="flex gap-2.5 items-center">
                            <span
                              className="flex-none w-[28px] h-[28px] rounded-[9px] grid place-items-center"
                              style={{ background: CHIP_BG[p.fmt] }}
                            >
                              <svg
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke={CHIP_INK[p.fmt]}
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d={PRODUCT_ICONS[iconName]} />
                              </svg>
                            </span>
                            <span>{text}</span>
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => onToggleLook(p.id)}
                        className="self-start min-h-[40px] px-3 rounded-full border-[1.5px] border-[#E9DDE6] bg-white text-[#A8365A] font-extrabold text-[13px]"
                      >
                        {open ? 'Hide details −' : 'Quick look +'}
                      </button>

                      {open && (
                        <dl className="pop m-0 bg-[#FFFAF6] rounded-[16px] py-3 px-[14px] flex flex-col gap-2 text-[14px]">
                          {p.look.map(([k, v]) => (
                            <div key={k}>
                              <dt className="font-extrabold">{k}</dt>
                              <dd className="m-0 text-[#4A3A57]">{v}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>

                    {/* Price, Delivery & Action */}
                    <div className="pt-[14px] px-1.5 border-t-[1.5px] border-dashed border-[#EADFE6] flex flex-col gap-2.5">
                      <div className="flex justify-between items-end gap-2.5 flex-wrap">
                        <div className="flex flex-col">
                          <span className="flex items-baseline gap-1.5">
                            <span className="text-[30px] font-black leading-none">
                              {(soon ? 'Expected ' : '') + formatInr(p.price)}
                            </span>
                            {p.confirm && (
                              <span className="text-[11px] font-extrabold text-[#8A6410]">
                                [CONFIRM]
                              </span>
                            )}
                          </span>
                          <span className="text-[12px] font-bold text-[#6E5B7A]">
                            {soon
                              ? 'No payment until it ships'
                              : p.note ||
                                (digital
                                  ? 'One-time price · yours to keep'
                                  : 'Free shipping over ₹999')}
                          </span>
                        </div>

                        <span
                          className="inline-flex gap-1.5 items-center rounded-full py-[5px] px-2.5 text-[12px] font-extrabold"
                          style={
                            soon
                              ? { background: '#FDEFF0', color: '#A8365A' }
                              : digital
                                ? { background: '#E7F2FB', color: '#2F6494' }
                                : { background: '#FFF6DC', color: '#8A6410' }
                          }
                        >
                          {!digital && !soon && (
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8A6410" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1" />
                            </svg>
                          )}
                          {digital && (
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2F6494" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
                            </svg>
                          )}
                          {soon && (
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#A8365A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2" />
                            </svg>
                          )}
                          {soon ? 'Coming soon' : digital ? 'Instant access' : 'Ships in 6–7 days'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => (soon ? onReserveProduct(p.id) : onAddProduct(p.id))}
                        className={`min-h-[52px] rounded-full font-extrabold text-[16px] inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-95 ${addBtnClass}`}
                      >
                        {addLabel}
                      </button>

                      {p.detail && (
                        <Link
                          href={p.detail}
                          className="text-center font-extrabold text-[14px] text-[#A8365A]"
                        >
                          See full details →
                        </Link>
                      )}

                      {soon && reserved && (
                        <span className="pop text-[13px] text-[#24735A] text-center">
                          Reserved. We’ll WhatsApp you before it ships. No payment now.
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Better Together Combos */}
          {showCombos && (
            <div className="flex flex-col gap-[18px] pt-[22px]">
              <div className="flex items-center gap-[14px]">
                <span className="hand text-[32px] text-[#C2456A]">better together</span>
                <span
                  className="flex-1 h-[2px]"
                  style={{
                    background: 'repeating-linear-gradient(90deg, #E9DDE6 0 8px, transparent 8px 14px)',
                  }}
                />
              </div>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(360px,1fr))] gap-[26px]">
                {combos.map((combo) => {
                  const sep = combo.items.reduce((acc, id) => acc + (byId[id]?.price || 0), 0);
                  const added = !!addedIds[combo.id] || !!addedIds[combo.slug];

                  return (
                    <article
                      key={combo.id}
                      className={`pcard relative rounded-[30px] p-[26px] flex flex-col gap-[18px] ${
                        combo.ribbon ? 'border-[3px] border-[#C2456A]' : ''
                      }`}
                      style={{ background: combo.bg }}
                    >
                      {combo.ribbon && (
                        <span className="absolute -top-[13px] left-6 bg-[#C2456A] text-white rounded-full py-1 px-[14px] text-[12px] font-black tracking-[0.08em]">
                          {combo.ribbon}
                        </span>
                      )}

                      <span className="stamp absolute top-4 right-4 w-[96px] h-[96px] rounded-full bg-white border-[3px] border-dashed border-[#2F7F62] text-[#2F7F62] grid place-items-center text-center leading-[1.05]">
                        <span>
                          <span className="block text-[11px] font-black tracking-[0.1em]">
                            YOU SAVE
                          </span>
                          <span className="block text-[24px] font-black">
                            {formatInr(sep - combo.price)}
                          </span>
                        </span>
                      </span>

                      <div className="flex gap-[18px] items-center pr-[100px] flex-wrap">
                        <div className="flex items-end pl-[14px]">
                          {combo.items.map((itemId, idx) => {
                            const item = byId[itemId];
                            const isPhone = item.kind === 'course';
                            const rot = ['-7deg', '3deg', '9deg'][idx] || '0deg';
                            return (
                              <div
                                key={item.id}
                                className="tilt -ml-4 relative flex-none overflow-hidden bg-[#1E1530] shadow-[0_12px_22px_rgba(61,44,74,0.25)]"
                                style={
                                  {
                                    '--r': rot,
                                    width: isPhone ? '58px' : '84px',
                                    height: isPhone ? '112px' : item.kind === 'wb' ? '108px' : '116px',
                                    borderRadius: isPhone ? '14px' : '2px 5px 5px 2px',
                                    padding: isPhone ? '4px' : '0',
                                  } as CSSProperties
                                }
                              >
                                <img
                                  src={item.img}
                                  alt={item.title}
                                  className="w-full h-full object-cover object-top block"
                                  style={{ borderRadius: isPhone ? '10px' : '0' }}
                                />
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-0"
                                  style={{
                                    background: isPhone
                                      ? 'transparent'
                                      : 'linear-gradient(90deg, rgba(0,0,0,.28) 0, rgba(255,255,255,.25) 3%, rgba(0,0,0,.1) 6%, rgba(0,0,0,0) 11%)',
                                  }}
                                />
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex flex-col gap-1">
                          <span
                            className="text-[12px] font-black tracking-[0.1em]"
                            style={{ color: combo.ink }}
                          >
                            {combo.tag} · AGES 10–14
                          </span>
                          <h3 className="m-0 text-[26px] leading-[1.1]">{combo.title}</h3>
                          <span className="text-[14px] text-[#4A3A57]">{combo.sub}</span>
                        </div>
                      </div>

                      <div
                        className="bg-white/80 rounded-[20px] p-4 flex flex-col gap-2.5 mt-auto"
                        aria-label="Price breakdown"
                      >
                        <div className="flex flex-wrap gap-1.5 items-center">
                          {combo.items.map((itemId, idx) => (
                            <span key={itemId} className="inline-flex gap-1.5 items-center">
                              <span className="bg-white border border-[#E9DDE6] rounded-[12px] py-1.5 px-2.5 text-[12px] font-bold shadow-2xs">
                                <span className="block text-[10px] font-semibold text-[#6E5B7A]">
                                  {itemId === 'aa-book'
                                    ? 'Book'
                                    : itemId === 'aa-wb'
                                      ? 'Workbook'
                                      : itemId === 'aa-ebook'
                                        ? 'eBook'
                                        : 'HerNext'}
                                </span>
                                {formatInr(byId[itemId]?.price || 0)}
                              </span>
                              {idx < combo.items.length - 1 && (
                                <span className="font-black text-[#9A8AA3] text-xs">+</span>
                              )}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-[#EADFE6] text-[13px]">
                          <span className="font-bold text-[#6E5B7A]">Bought separately</span>
                          <span className="font-extrabold text-[#6E5B7A] line-through">
                            {formatInr(sep)}
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t-[1.5px] border-dashed border-black/10 flex flex-col gap-3">
                        <div className="flex items-end justify-between gap-2">
                          <div>
                            <span className="block text-[11px] font-black tracking-[0.1em] text-[#2F7F62]">
                              BUNDLE PRICE
                            </span>
                            <span className="text-[36px] font-black leading-none text-[#2D1E36]">
                              {formatInr(combo.price)}
                            </span>
                          </div>
                          {sep > combo.price && (
                            <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-[12px] font-extrabold text-[#2F7F62]">
                              Save {formatInr(sep - combo.price)}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onAddCombo(combo.slug)}
                          className={`w-full min-h-[50px] px-6 rounded-full border-none font-extrabold text-[15px] inline-flex justify-center gap-2 items-center text-white transition-opacity hover:opacity-95 cursor-pointer ${
                            added ? 'bg-[#2F7F62]' : 'bg-[#C2456A]'
                          }`}
                        >
                          {added ? 'Added to Cart ✓' : `Add combo · ${formatInr(combo.price)}`}
                        </button>

                        <Link
                          href={`/products/${combo.slug}`}
                          className="text-center font-extrabold text-[14px] text-[#A8365A] no-underline hover:underline"
                        >
                          See full details →
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* Floating Cart / Offer Widget */}
          {cartCount > 0 ? (
            <div className="pop fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)] bg-[#2D1E36]/95 backdrop-blur-md border border-white/15 text-white rounded-full p-2 pl-2.5 flex items-center gap-2.5 sm:gap-3.5 shadow-[0_20px_50px_rgba(45,30,54,0.4)]">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-[#C2456A] border-2 border-white/25 flex items-center justify-center shrink-0">
                {storeCartItems[0]?.imageUrl ? (
                  <img
                    src={storeCartItems[0].imageUrl}
                    alt={storeCartItems[0].title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ShoppingBag className="w-4 h-4 text-white" />
                )}
              </div>

              <span className="font-extrabold text-xs sm:text-sm whitespace-nowrap pr-1">
                {cartCount} {cartCount === 1 ? 'item' : 'items'} · {formatInr(cartSum)}
              </span>

              <button
                type="button"
                onClick={openCart}
                className="h-10 px-4 rounded-full bg-[#F4A3B4] hover:bg-[#f090a4] !text-[#2D1E36] text-xs sm:text-sm font-extrabold border-none cursor-pointer inline-flex items-center whitespace-nowrap transition-colors"
              >
                View cart
              </button>

              <Link
                href="/checkout"
                className="h-10 px-4 rounded-full bg-white hover:bg-[#FFF5F7] !text-[#2D1E36] text-xs sm:text-sm font-extrabold no-underline inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <button
                type="button"
                onClick={clearCart}
                title="Clear cart"
                aria-label="Clear cart"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-500/80 text-white/80 hover:text-white border-none cursor-pointer inline-flex items-center justify-center shrink-0 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : !offerDismissed ? (
            <div className="pop fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-24px)] bg-[#2D1E36]/95 backdrop-blur-md border border-white/15 text-white rounded-full p-2 pl-2.5 flex items-center gap-2.5 sm:gap-3.5 shadow-[0_20px_50px_rgba(45,30,54,0.4)]">
              <div className="flex items-center -space-x-2 shrink-0">
                <img
                  src={`${IMG_BASE}/cover-aa.webp`}
                  alt="The Awkward Age Book"
                  className="w-9 h-9 rounded-full object-cover border-2 border-[#2D1E36] shadow-sm"
                />
                <img
                  src={`${IMG_BASE}/hernext-screen.webp`}
                  alt="Girlhood: HerNext"
                  className="w-9 h-9 rounded-full object-cover border-2 border-[#2D1E36] shadow-sm"
                />
              </div>

              <div className="pr-1 leading-tight">
                <span className="block text-[10px] font-black uppercase tracking-wider text-[#F4A3B4]">
                  Best Value · Save ₹248
                </span>
                <span className="font-extrabold text-xs sm:text-sm whitespace-nowrap">
                  Complete Growth Bundle
                </span>
              </div>

              <button
                type="button"
                onClick={() => onAddCombo('complete-growth-bundle')}
                className="h-10 px-4 rounded-full bg-[#F4A3B4] hover:bg-[#f090a4] !text-[#2D1E36] text-xs sm:text-sm font-extrabold border-none cursor-pointer inline-flex items-center whitespace-nowrap transition-colors"
              >
                Add · {formatInr(combos.find((c) => c.slug === 'complete-growth-bundle')?.price ?? 1099)}
              </button>

              <button
                type="button"
                onClick={() => setOfferDismissed(true)}
                title="Dismiss offer"
                aria-label="Dismiss offer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border-none cursor-pointer inline-flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
