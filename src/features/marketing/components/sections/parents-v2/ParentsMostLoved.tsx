'use client';

import React from 'react';
import { LOVED_IDS, type ParentCatalogItem } from './parents-data';
import { ParentsProductCard } from './ParentsProductCard';

interface ParentsMostLovedProps {
  addedIds: Record<string, boolean>;
  reservedIds: Record<string, boolean>;
  onAdd: (item: ParentCatalogItem) => void;
  onReserve: (item: ParentCatalogItem, phone: string) => Promise<void> | void;
  onOpenCart: () => void;
  getCatalogItem: (id: string) => ParentCatalogItem;
}

export function ParentsMostLoved({
  addedIds,
  reservedIds,
  onAdd,
  onReserve,
  onOpenCart,
  getCatalogItem,
}: ParentsMostLovedProps) {
  return (
    <section id="most-loved" className="py-[72px]" aria-labelledby="most-loved-title">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-9">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Most loved right now</div>
          <h2
            id="most-loved-title"
            className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]"
          >
            For girls 10 to 14, where most families start
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[22px] items-stretch pt-3.5">
          {LOVED_IDS.map((id) => {
            const item = getCatalogItem(id);
            return (
              <ParentsProductCard
                key={id}
                item={item}
                added={Boolean(addedIds[id])}
                reserved={Boolean(reservedIds[id])}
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
