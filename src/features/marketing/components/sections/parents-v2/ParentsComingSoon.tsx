'use client';

import React from 'react';
import Link from 'next/link';
import { SOON_IDS, type ParentCatalogItem } from './parents-data';
import { ParentsProductCard } from './ParentsProductCard';

interface ParentsComingSoonProps {
  addedIds: Record<string, boolean>;
  reservedIds: Record<string, boolean>;
  onAdd: (item: ParentCatalogItem) => void;
  onReserve: (item: ParentCatalogItem, phone: string) => Promise<void> | void;
  onOpenCart: () => void;
  getCatalogItem: (id: string) => ParentCatalogItem;
}

export function ParentsComingSoon({
  addedIds,
  reservedIds,
  onAdd,
  onReserve,
  onOpenCart,
  getCatalogItem,
}: ParentsComingSoonProps) {
  return (
    <section id="coming-soon" className="py-[72px]" aria-labelledby="coming-soon-title">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-9">
        <div className="flex flex-wrap justify-between gap-4 items-end">
          <div className="max-w-[760px]">
            <div className="hand text-[28px] text-[#C2456A]">Coming to the shelf</div>
            <h2
              id="coming-soon-title"
              className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]"
            >
              Reserve free. Pay only when it ships.
            </h2>
            <p className="m-0 text-[18px] text-[#5E4B6B]">
              Parent books, the First Period Care Kit and new titles for every age.
            </p>
          </div>

          <Link
            href="/all-products"
            className="min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent text-[#3D2C4A] font-extrabold text-[17px] no-underline inline-flex items-center justify-center hover:bg-[#FDEFF0] transition-colors"
          >
            See everything coming
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[22px] items-stretch pt-3.5">
          {SOON_IDS.map((id) => {
            const item = getCatalogItem(id);
            return (
              <ParentsProductCard
                key={id}
                item={item}
                added={Boolean(addedIds[id])}
                reserved={Boolean(reservedIds[id])}
                noRibbon
                noDetail
                onAdd={onAdd}
                onReserve={onReserve}
                onOpenCart={onOpenCart}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
