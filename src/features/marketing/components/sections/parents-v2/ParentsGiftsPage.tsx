'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ShopService, type Product } from '@/services/shop.service';
import { useCartStore } from '@/store/cart-store';
import { apiClient } from '@/lib/api-client';
import {
  GIFT_AGES,
  GIFT_PERKS,
  IMG_BASE,
  PARENT_CATALOG,
  formatInr,
  type ParentCatalogItem,
} from './parents-data';
import { ParentsSubNav } from './ParentsSubNav';
import { ParentsProductCard } from './ParentsProductCard';
import './parents.css';

function toFallbackCartItem(item: ParentCatalogItem) {
  return {
    productId: `parent-${item.id}`,
    slug: item.backendSlug ?? item.id,
    title: item.title,
    subtitle: item.sub,
    type: (item.digital ? 'EBOOK' : 'COMBO') as 'EBOOK' | 'COMBO',
    format: (item.digital ? 'DIGITAL' : 'PHYSICAL') as 'DIGITAL' | 'PHYSICAL',
    price: item.price,
    imageUrl: item.covers?.[0]?.img,
    quantity: 1,
  };
}

const OCCASION_PILLS = [
  'Birthdays',
  'Diwali',
  'Mother’s Day',
  'Daughters’ Day',
  'Her first period',
];

const CARD_VALUES = [
  { val: 599, label: '₹599', sub: 'Little Me Starter' },
  { val: 799, label: '₹799', sub: 'Gigi Starter' },
  { val: 1099, label: '₹1,099', sub: 'Gigi + HerNext' },
] as const;

export function ParentsGiftsPage() {
  const { items: cartItems, addItem, openCart } = useCartStore();
  const [backendProducts, setBackendProducts] = useState<Product[]>([]);
  const [reservedIds, setReservedIds] = useState<Record<string, boolean>>({});

  const [ageIndex, setAgeIndex] = useState(2); // Default: Turning 10–14
  const [firstDaughterIdx, setFirstDaughterIdx] = useState(0); // 0: Little Me, 1: Gigi
  const [secondDaughterIdx, setSecondDaughterIdx] = useState(1);
  const [sisAdded, setSisAdded] = useState(false);
  const [cardIndex, setCardIndex] = useState(1); // Default: ₹799
  const [cardAdded, setCardAdded] = useState(false);

  useEffect(() => {
    let active = true;
    ShopService.getProducts()
      .then((res) => {
        if (active && Array.isArray(res)) {
          setBackendProducts(res);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const backendBySlug = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of backendProducts) {
      if (p.slug) map.set(p.slug, p);
    }
    return map;
  }, [backendProducts]);

  const addedIds = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const c of cartItems) {
      map[c.productId] = true;
      map[c.slug] = true;
    }
    for (const [key, val] of Object.entries(PARENT_CATALOG)) {
      if (val.backendSlug && map[val.backendSlug]) map[key] = true;
      if (map[`parent-${key}`]) map[key] = true;
    }
    return map;
  }, [cartItems]);

  const getCatalogItem = useCallback(
    (id: string): ParentCatalogItem => {
      const base = PARENT_CATALOG[id] ?? PARENT_CATALOG['gigi-set'];
      if (!base.backendSlug) return base;
      const live = backendBySlug.get(base.backendSlug);
      if (!live) return base;
      return {
        ...base,
        title: live.title || base.title,
        sub: live.subtitle || base.sub,
        price: Number.isFinite(live.price) && live.price > 0 ? live.price : base.price,
        sep: live.mrp && Number.isFinite(live.mrp) ? live.mrp : base.sep,
      };
    },
    [backendBySlug]
  );

  const handleAdd = useCallback(
    (item: ParentCatalogItem) => {
      const live = item.backendSlug ? backendBySlug.get(item.backendSlug) : undefined;
      addItem(live ?? toFallbackCartItem(item), 1);
      openCart();
    },
    [addItem, backendBySlug, openCart]
  );

  const handleReserve = useCallback(async (item: ParentCatalogItem, phone: string) => {
    try {
      await apiClient.post('/enquiry/submit', {
        type: 'parent_preorder',
        phone: `+91${phone}`,
        details: `Pre-order reservation from Gifts for ${item.title} (${item.id})`,
      });
    } catch {
      // Ignore transient network errors
    }
    setReservedIds((prev) => ({ ...prev, [item.id]: true }));
  }, []);

  const starterOpts = useMemo(
    () => [
      { id: 'bubble-set', short: 'Little Me', item: getCatalogItem('bubble-set') },
      { id: 'gigi-set', short: 'Gigi', item: getCatalogItem('gigi-set') },
    ],
    [getCatalogItem]
  );

  const sA = starterOpts[firstDaughterIdx].item;
  const sB = starterOpts[secondDaughterIdx].item;
  const sisSep = sA.price + sB.price;
  const sisPrice = Math.round(sisSep * 0.9);
  const sisSave = sisSep - sisPrice;

  const handleAddSistersPack = () => {
    addItem(
      {
        productId: `parent-sisters-pack-${sA.id}-${sB.id}`,
        slug: 'sisters-pack',
        title: `Sisters Pack (${starterOpts[firstDaughterIdx].short} + ${starterOpts[secondDaughterIdx].short})`,
        subtitle: 'Any two Starter Sets, 10% off · each gets her own card and stickers',
        type: 'COMBO',
        format: 'PHYSICAL',
        price: sisPrice,
        imageUrl: `${IMG_BASE}/cover-aa.webp`,
        quantity: 1,
      },
      1
    );
    setSisAdded(true);
    openCart();
  };

  const selectedCard = CARD_VALUES[cardIndex];
  const handleAddGiftCard = () => {
    addItem(
      {
        productId: `parent-gift-card-${selectedCard.val}`,
        slug: `gift-a-stage-${selectedCard.val}`,
        title: `Infano Gift a Stage Card (${selectedCard.label})`,
        subtitle: `${selectedCard.sub} · Delivered by WhatsApp or email with your message`,
        type: 'EBOOK',
        format: 'DIGITAL',
        price: selectedCard.val,
        imageUrl: `${IMG_BASE}/cover-bb.webp`,
        quantity: 1,
      },
      1
    );
    setCardAdded(true);
    openCart();
  };

  const activeAge = GIFT_AGES[ageIndex];

  return (
    <div className="ps-wrap min-h-screen bg-[#FFFAF6] text-[#3D2C4A]">
      <ParentsSubNav active="gifts" />

      <main>
        {/* Dark Plum Gift Hero matching ParentsGifts.dc.html */}
        <section className="bg-[#2E2240] text-white py-14 pb-16 overflow-hidden">
          <div className="max-w-[1200px] mx-auto px-6 flex flex-wrap gap-10 items-center">
            <div className="flex-[1_1_460px] flex flex-col gap-4">
              <div className="hand text-[30px] text-[#F4A3B4] leading-none">
                for nieces, granddaughters and goddaughters
              </div>
              <h1 className="m-0 font-black text-[clamp(42px,6vw,72px)] leading-[1.02] text-white">
                Give her the words for growing up
              </h1>
              <p className="m-0 text-[19px] text-[#E7DDEE] leading-[1.55]">
                A gift she&rsquo;ll keep reading long after the birthday. Wrapped, with a card, and
                an invoice without prices.
              </p>
              <div className="flex flex-wrap gap-2">
                {OCCASION_PILLS.map((pill) => (
                  <span
                    key={pill}
                    className="bg-white/12 rounded-full px-3.5 py-1.5 font-bold text-[14px] text-white"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex-[1_1_400px]">
              <div className="relative h-[400px] rounded-[28px] bg-[#5B4670] overflow-hidden flex items-center justify-center">
                <svg
                  aria-hidden="true"
                  width="100%"
                  height="100%"
                  viewBox="0 0 400 300"
                  preserveAspectRatio="xMidYMid slice"
                  className="absolute inset-0"
                >
                  <circle cx="330" cy="60" r="80" fill="#FFFFFF" opacity="0.18" />
                  <circle cx="60" cy="260" r="90" fill="#FFFFFF" opacity="0.14" />
                  <path d="M0 230 C 120 190, 240 260, 400 210 V300 H0z" fill="#FFFFFF" opacity="0.2" />
                </svg>

                <div className="relative z-10 flex flex-col items-center gap-4">
                  <div className="flex items-end justify-center gap-4">
                    <div
                      className="w-[126px] overflow-hidden rounded-[12px] bg-[#2E2240] shadow-xl"
                      style={{ transform: 'rotate(-6deg)' }}
                    >
                      <img
                        src={`${IMG_BASE}/cover-aa.webp`}
                        alt="Gigi & Her Changing Body"
                        className="aspect-[160/218] w-full object-cover"
                      />
                    </div>
                    <div
                      className="w-[126px] overflow-hidden rounded-[12px] bg-[#2E2240] shadow-xl"
                      style={{ transform: 'rotate(5deg)' }}
                    >
                      <img
                        src={`${IMG_BASE}/cover-bb.webp`}
                        alt="My Body, My Bubble"
                        className="aspect-[160/218] w-full object-cover"
                      />
                    </div>
                  </div>
                  <span className="rounded-full bg-[#FFF4C7] px-4 py-1.5 text-[13px] font-bold text-[#3D2C4A]">
                    Ribbon-tied &middot; Handwritten card inside
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Gift Finder matching ParentsGifts.dc.html */}
        <section className="bg-white py-[72px]">
          <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-9">
            <div className="max-w-[760px] mx-auto text-center">
              <div className="hand text-[28px] text-[#C2456A]">Gift finder</div>
              <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]">
                How old is she turning?
              </h2>
            </div>

            <div role="tablist" aria-label="Her age" className="flex flex-wrap gap-2 justify-center">
              {GIFT_AGES.map((g, i) => {
                const on = ageIndex === i;
                return (
                  <button
                    key={g.label}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setAgeIndex(i)}
                    className={`min-h-[56px] px-[22px] rounded-[18px] font-extrabold text-[16px] transition-colors ${
                      on
                        ? 'bg-[#3D2C4A] text-white border-none'
                        : 'border-[1.5px] border-[#E9DDE6] bg-white text-[#3D2C4A] hover:border-[#C2456A]'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>

            <p className="m-0 text-center text-[16px] text-[#4A3A57]">{activeAge.note}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-[22px] items-stretch pt-3.5 max-w-[760px] mx-auto w-full">
              {activeAge.ids.map((id) => {
                const item = getCatalogItem(id);
                return (
                  <ParentsProductCard
                    key={id}
                    item={item}
                    added={Boolean(addedIds[id])}
                    reserved={Boolean(reservedIds[id])}
                    onAdd={handleAdd}
                    onReserve={handleReserve}
                    onOpenCart={openCart}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* Sisters Pack Builder matching ParentsGifts.dc.html */}
        <section className="py-[72px]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-[30px] items-center">
              <div className="flex flex-col gap-3.5">
                <div className="max-w-[760px]">
                  <div className="hand text-[28px] text-[#C2456A]">Sisters Pack</div>
                  <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]">
                    Two daughters? Two stages, one box.
                  </h2>
                  <p className="m-0 text-[18px] text-[#5E4B6B]">
                    Any two Starter Sets, 10% off. Each gets her own card and stickers.
                  </p>
                </div>

                <fieldset className="border-none m-0 p-0 flex flex-col gap-2.5">
                  <legend className="font-extrabold mb-2 text-[#3D2C4A]">
                    Pick two Starter Sets
                  </legend>

                  <div className="flex gap-2 items-center flex-wrap">
                    <span className="font-extrabold min-w-[125px] text-[#3D2C4A]">
                      First daughter
                    </span>
                    {starterOpts.map((opt, idx) => {
                      const on = firstDaughterIdx === idx;
                      return (
                        <button
                          key={`d1-${opt.id}`}
                          type="button"
                          aria-pressed={on}
                          onClick={() => {
                            setFirstDaughterIdx(idx);
                            setSisAdded(false);
                          }}
                          className={`min-h-[48px] px-4 rounded-full font-bold transition-colors ${
                            on
                              ? 'bg-[#3D2C4A] text-white border-none'
                              : 'border-[1.5px] border-[#E9DDE6] bg-white text-[#3D2C4A]'
                          }`}
                        >
                          {opt.short} &middot; {formatInr(opt.item.price)}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex gap-2 items-center flex-wrap">
                    <span className="font-extrabold min-w-[125px] text-[#3D2C4A]">
                      Second daughter
                    </span>
                    {starterOpts.map((opt, idx) => {
                      const on = secondDaughterIdx === idx;
                      return (
                        <button
                          key={`d2-${opt.id}`}
                          type="button"
                          aria-pressed={on}
                          onClick={() => {
                            setSecondDaughterIdx(idx);
                            setSisAdded(false);
                          }}
                          className={`min-h-[48px] px-4 rounded-full font-bold transition-colors ${
                            on
                              ? 'bg-[#3D2C4A] text-white border-none'
                              : 'border-[1.5px] border-[#E9DDE6] bg-white text-[#3D2C4A]'
                          }`}
                        >
                          {opt.short} &middot; {formatInr(opt.item.price)}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              <div className="bg-[#FDEFF0] rounded-[30px] p-7 flex flex-col gap-3 items-start">
                <div className="flex gap-3 items-end">
                  <div
                    className="book tilt w-[100px] h-[132px] shrink-0"
                    style={{ background: sA.bg, color: sA.ink, '--r': '-5deg' } as React.CSSProperties}
                  >
                    <span className="font-['Fraunces',Georgia,serif] font-extrabold text-[15px] relative z-[1]">
                      {sA.cover}
                    </span>
                    <span />
                  </div>
                  <div
                    className="book tilt w-[100px] h-[132px] shrink-0"
                    style={{ background: sB.bg, color: sB.ink, '--r': '5deg' } as React.CSSProperties}
                  >
                    <span className="font-['Fraunces',Georgia,serif] font-extrabold text-[15px] relative z-[1]">
                      {sB.cover}
                    </span>
                    <span />
                  </div>
                </div>

                <span className="text-[13px] font-black tracking-[0.1em] text-[#A8365A]">
                  SISTERS PACK &middot; 10% OFF
                </span>
                <div>
                  <span className="text-[40px] font-black text-[#3D2C4A]">
                    {formatInr(sisPrice)}
                  </span>{' '}
                  <span className="font-bold text-[#24735A]">
                    Separately {formatInr(sisSep)} &middot; you save {formatInr(sisSave)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleAddSistersPack}
                  className={`min-h-[56px] px-[26px] rounded-full border-none text-white font-extrabold text-[17px] inline-flex items-center justify-center gap-2 transition-colors ${
                    sisAdded ? 'bg-[#2F7F62]' : 'bg-[#C2456A] hover:bg-[#a8365a]'
                  }`}
                >
                  {sisAdded ? 'Added to cart ✓' : 'Add Sisters Pack'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Gift a Stage Card matching ParentsGifts.dc.html */}
        <section className="bg-white py-[72px]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-[30px] items-center">
              <div className="relative h-[300px] grid place-items-center">
                <div
                  className="tilt float w-[min(100%,380px)] aspect-[1.6] rounded-[22px] text-[#3D2C4A] p-[22px] flex flex-col justify-between shadow-[0_24px_50px_rgba(61,44,74,0.2)]"
                  style={
                    {
                      '--r': '-4deg',
                      background: 'linear-gradient(135deg, #F4A3B4, #C2B0EA)',
                    } as React.CSSProperties
                  }
                >
                  <span className="font-['Fraunces',Georgia,serif] font-black text-[26px]">
                    infano
                  </span>
                  <span>
                    <span className="block text-[12px] font-black tracking-[0.12em]">
                      GIFT A STAGE
                    </span>
                    <span className="font-['Fraunces',Georgia,serif] font-extrabold text-[34px]">
                      {selectedCard.label}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3.5">
                <div className="max-w-[760px]">
                  <div className="hand text-[28px] text-[#C2456A]">Gift a Stage card</div>
                  <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]">
                    Not sure which book fits?
                  </h2>
                  <p className="m-0 text-[18px] text-[#5E4B6B]">
                    Send a digital card. Her parents choose the right stage for her.
                  </p>
                </div>

                <div role="radiogroup" aria-label="Card value" className="flex flex-wrap gap-2">
                  {CARD_VALUES.map((v, idx) => {
                    const on = cardIndex === idx;
                    return (
                      <button
                        key={v.label}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => {
                          setCardIndex(idx);
                          setCardAdded(false);
                        }}
                        className={`min-h-[56px] px-[18px] rounded-[16px] font-extrabold text-left transition-colors ${
                          on
                            ? 'bg-[#3D2C4A] text-white border-none'
                            : 'border-[1.5px] border-[#E9DDE6] bg-white text-[#3D2C4A]'
                        }`}
                      >
                        {v.label}
                        <span className="block text-[12px] font-bold opacity-85">{v.sub}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="text-[14px] text-[#5E4B6B]">
                  Delivered by WhatsApp or email with your message. Valid for 12 months on any set.
                </span>

                <button
                  type="button"
                  onClick={handleAddGiftCard}
                  className={`min-h-[56px] px-[26px] rounded-full border-none text-white font-extrabold text-[17px] inline-flex items-center justify-center gap-2 self-start transition-colors ${
                    cardAdded ? 'bg-[#2F7F62]' : 'bg-[#C2456A] hover:bg-[#a8365a]'
                  }`}
                >
                  {cardAdded ? 'Added to cart ✓' : 'Send a Gift a Stage card'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Every gift comes with 5 pastel cards matching ParentsGifts.dc.html */}
        <section className="py-[72px]">
          <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-9">
            <div className="max-w-[760px] mx-auto text-center">
              <div className="hand text-[28px] text-[#C2456A]">Every gift comes with</div>
              <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]">
                The little things that make it feel special
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {GIFT_PERKS.map((perk) => (
                <div
                  key={perk.title}
                  className="rounded-[22px] p-[18px] flex flex-col gap-1.5 text-[#3D2C4A]"
                  style={{ background: perk.bg }}
                >
                  <strong className="text-[16px]">{perk.title}</strong>
                  <span className="text-[14px] leading-[1.45]">{perk.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
