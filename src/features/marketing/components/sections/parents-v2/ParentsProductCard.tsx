'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { ReserveProductModal } from '@/components/shop/ReserveProductModal';
import { CoverKind, ParentCatalogItem, formatInr } from './parents-data';

interface ParentsProductCardProps {
  item: ParentCatalogItem;
  added?: boolean;
  reserved?: boolean;
  noRibbon?: boolean;
  noDetail?: boolean;
  onAdd?: (item: ParentCatalogItem) => void;
  onReserve?: (item: ParentCatalogItem, phone: string) => Promise<void> | void;
  onOpenCart?: () => void;
}

const COVER_DIMS: Record<CoverKind, { w: string; h: string }> = {
  book: { w: '86px', h: '119px' },
  wb: { w: '86px', h: '110px' },
  land: { w: '150px', h: '123px' },
  phone: { w: '56px', h: '110px' },
};

const ROTATIONS = ['-6deg', '3deg', '9deg'];

export function ParentsProductCard({
  item,
  added = false,
  reserved = false,
  noRibbon = false,
  noDetail = false,
  onAdd,
  onOpenCart,
}: ParentsProductCardProps) {
  const [reserveOpen, setReserveOpen] = useState(false);
  const [localReserved, setLocalReserved] = useState(false);
  const isReserved = reserved || localReserved;

  const soon = item.kind === 'reserve';
  const shelfBg = soon
    ? '#F6F1F4'
    : item.stage === 1
      ? '#FFF1E6'
      : item.stage === 3
        ? '#F1ECFA'
        : '#FDEFF0';

  const noteText = item.note
    ? item.note
    : soon
      ? 'Expected price · reserve free'
      : item.sep
        ? `Separately ${formatInr(item.sep)} · you save ${formatInr(item.sep - item.price)}`
        : 'Free shipping over ₹999';

  const hasImg = Boolean(item.covers && item.covers.length > 0);
  const showRibbon = Boolean(item.ribbon && !noRibbon);

  return (
    <article
      className={`lift bg-white rounded-[26px] relative p-5 flex flex-col gap-3 ${
        showRibbon ? 'border-[3px] border-[#C2456A]' : 'border border-[#F1E4E8]'
      }`}
    >
      {showRibbon && (
        <span className="absolute -top-[13px] left-5 bg-[#C2456A] text-white rounded-full px-3.5 py-1 text-[12px] font-black tracking-[0.08em] uppercase">
          {item.ribbon}
        </span>
      )}

      {/* Cover / Book Shelf */}
      <div
        className="h-[170px] rounded-[18px] flex items-center justify-center"
        style={{ background: shelfBg }}
      >
        {hasImg ? (
          <div className="flex items-end pl-4">
            {item.covers!.map((c, idx) => {
              const isPhone = c.kind === 'phone';
              const dim = COVER_DIMS[c.kind];
              return (
                <div
                  key={`${item.id}-${idx}`}
                  className="tilt -ml-4 relative flex-none overflow-hidden bg-[#1E1530] shadow-[0_12px_22px_rgba(61,44,74,0.25)]"
                  style={
                    {
                      '--r': ROTATIONS[idx] || '0deg',
                      width: dim.w,
                      height: dim.h,
                      borderRadius: isPhone ? '14px' : '2px 5px 5px 2px',
                      padding: isPhone ? '4px' : '0',
                    } as React.CSSProperties
                  }
                >
                  <img
                    src={c.img}
                    alt={item.title}
                    className="w-full h-full object-cover object-top block"
                    style={{ borderRadius: isPhone ? '10px' : '0' }}
                  />
                  {!isPhone && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(0,0,0,.28) 0, rgba(255,255,255,.25) 3%, rgba(0,0,0,.1) 6%, rgba(0,0,0,0) 11%)',
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className="book w-[112px] h-[146px]"
            style={{ background: item.bg, color: item.ink }}
          >
            <span className="font-['Fraunces',Georgia,serif] font-extrabold text-[16px] leading-[1.1] relative z-10">
              {item.cover}
            </span>
            <span className="text-[10px] font-extrabold tracking-[0.12em] opacity-75">
              INFANO
            </span>
          </div>
        )}
      </div>

      {/* Availability Chip */}
      <span
        className={`self-start rounded-full px-3 py-[3px] text-[12px] font-extrabold ${
          soon ? 'bg-[#FFF4C7] text-[#8A6410]' : 'bg-[#D4EFE4] text-[#24735A]'
        }`}
      >
        {soon
          ? `Coming ${item.when} · reserve free`
          : item.digital
            ? 'Online · starts today'
            : 'Available now · ships in 6–7 days'}
      </span>

      {/* Title & Subtitle */}
      <div>
        <h3 className="m-0 text-[21px] leading-[1.2] font-extrabold">{item.title}</h3>
        <span className="text-[14px] font-bold text-[#6E5B7A]">{item.sub}</span>
      </div>

      {/* Included bullets */}
      <ul className="m-0 p-0 list-none flex flex-col gap-[5px] text-[14px] text-[#4A3A57]">
        {item.inside.map((bullet) => (
          <li key={bullet} className="flex gap-2 items-start">
            <Check
              className="w-4 h-4 text-[#24735A] shrink-0 mt-1"
              strokeWidth={3}
              aria-hidden="true"
            />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>

      {/* Price */}
      <div className="mt-auto flex flex-col gap-0.5">
        <span className="text-[26px] font-black leading-tight">
          {soon ? `Expected ${formatInr(item.price)}` : formatInr(item.price)}
        </span>
        <span
          className={`text-[13px] font-bold ${
            item.sep && !soon ? 'text-[#24735A]' : 'text-[#6E5B7A]'
          }`}
        >
          {noteText}
        </span>
      </div>

      {/* Actions */}
      {item.kind === 'add' && (
        <>
          <button
            type="button"
            onClick={() => onAdd?.(item)}
            className={`min-h-[52px] rounded-full font-extrabold text-[16px] border-none text-white transition-colors ${
              added ? 'bg-[#2F7F62]' : 'bg-[#C2456A] hover:bg-[#A8365A]'
            }`}
          >
            {added ? 'Added to cart ✓' : `Add to cart · ${formatInr(item.price)}`}
          </button>
          {added && (
            <button
              type="button"
              onClick={onOpenCart}
              className="text-center font-extrabold text-[14px] text-[#A8365A] bg-transparent border-none p-0 hover:underline"
            >
              View cart →
            </button>
          )}
        </>
      )}

      {item.kind === 'link' && (
        <Link
          href={item.href || '/course/girlhood-hernext'}
          className="min-h-[52px] rounded-full border-2 border-[#3D2C4A] text-[#3D2C4A] font-extrabold text-[16px] no-underline inline-flex items-center justify-center hover:bg-[#3D2C4A] hover:text-white transition-colors"
        >
          See the course
        </Link>
      )}

      {soon && !isReserved && (
        <button
          type="button"
          onClick={() => setReserveOpen(true)}
          className="min-h-[52px] rounded-full font-extrabold text-[16px] bg-white text-[#3D2C4A] border-2 border-[#3D2C4A] hover:bg-[#FDEFF0] transition-colors"
        >
          Reserve free · pay when it ships
        </button>
      )}

      {soon && isReserved && (
        <div className="pop bg-[#D4EFE4] rounded-[16px] px-3.5 py-3 text-[14px] text-[#14523E]">
          <strong>Reserved for you.</strong> We&rsquo;ll WhatsApp you before it ships.
        </div>
      )}

      <ReserveProductModal
        target={reserveOpen ? { id: item.id, title: item.title, subtitle: item.sub } : null}
        onClose={() => setReserveOpen(false)}
        onReserved={() => setLocalReserved(true)}
      />

      {item.detail && !noDetail && (
        <Link
          href={item.detail}
          className="text-center font-bold text-[14px] text-[#A8365A] no-underline hover:underline"
        >
          Look inside →
        </Link>
      )}
    </article>
  );
}
