'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';

export interface FloatingOfferConfig {
  badgeText: string;
  title: string;
  ctaLabel: string;
  images: { src: string; alt: string }[];
  onAdd: () => void | Promise<void>;
}

interface FloatingCartOfferWidgetProps {
  offer: FloatingOfferConfig;
}

function formatInr(n: number) {
  return `₹${n.toLocaleString('en-IN')}`;
}

export function FloatingCartOfferWidget({ offer }: FloatingCartOfferWidgetProps) {
  const [offerDismissed, setOfferDismissed] = useState(false);
  const { items: storeCartItems, openCart, clearCart } = useCartStore();
  const cartCount = storeCartItems.reduce((sum, it) => sum + it.quantity, 0);
  const cartSum = storeCartItems.reduce((sum, it) => sum + it.price * it.quantity, 0);

  if (cartCount > 0) {
    return (
      <div className="pop fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-20px)] sm:w-auto max-w-[660px] bg-[#2D1E36]/95 backdrop-blur-md border border-white/15 text-white rounded-2xl sm:rounded-full p-2.5 sm:p-2 sm:pl-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3.5 shadow-[0_20px_50px_rgba(45,30,54,0.4)]">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-[#C2456A] border-2 border-white/25 flex items-center justify-center shrink-0">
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

          <div className="pr-1 leading-tight min-w-0 flex-1">
            <span className="block text-[10px] font-black uppercase tracking-wider text-[#F4A3B4] whitespace-nowrap">
              {cartCount} {cartCount === 1 ? 'item' : 'items'} · {formatInr(cartSum)}
            </span>
            <span className="block font-extrabold text-xs sm:text-sm whitespace-nowrap truncate max-w-[180px] sm:max-w-[220px]">
              {storeCartItems[0]?.title || offer.title}
              {storeCartItems.length > 1 ? ` +${storeCartItems.length - 1} more` : ''}
            </span>
          </div>

          <button
            type="button"
            onClick={clearCart}
            title="Clear cart"
            aria-label="Clear cart"
            className="sm:hidden w-8 h-8 rounded-full bg-white/10 hover:bg-red-500/80 text-white/80 hover:text-white border-none cursor-pointer inline-flex items-center justify-center shrink-0 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={openCart}
            className="flex-1 sm:flex-initial h-9 sm:h-10 px-3.5 sm:px-4 rounded-full bg-[#F4A3B4] hover:bg-[#f090a4] !text-[#2D1E36] text-xs sm:text-sm font-extrabold border-none cursor-pointer inline-flex items-center justify-center whitespace-nowrap transition-colors"
          >
            View cart
          </button>

          <Link
            href="/checkout"
            className="flex-1 sm:flex-initial h-9 sm:h-10 px-3.5 sm:px-4 rounded-full bg-white hover:bg-[#FFF5F7] !text-[#2D1E36] text-xs sm:text-sm font-extrabold no-underline inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <span>Checkout</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={clearCart}
            title="Clear cart"
            aria-label="Clear cart"
            className="hidden sm:inline-flex w-9 h-9 rounded-full bg-white/10 hover:bg-red-500/80 text-white/80 hover:text-white border-none cursor-pointer items-center justify-center shrink-0 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (offerDismissed) {
    return null;
  }

  return (
    <div className="pop fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-20px)] sm:w-auto max-w-[660px] bg-[#2D1E36]/95 backdrop-blur-md border border-white/15 text-white rounded-2xl sm:rounded-full p-2.5 sm:p-2 sm:pl-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3.5 shadow-[0_20px_50px_rgba(45,30,54,0.4)]">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <div className="flex items-center -space-x-2 shrink-0">
          {offer.images.map((img) => (
            <img
              key={img.src}
              src={img.src}
              alt={img.alt}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border-2 border-[#2D1E36] shadow-sm"
            />
          ))}
        </div>

        <div className="pr-1 leading-tight min-w-0 flex-1">
          <span className="block text-[10px] font-black uppercase tracking-wider text-[#F4A3B4] truncate">
            {offer.badgeText}
          </span>
          <span className="block font-extrabold text-xs sm:text-sm truncate">
            {offer.title}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOfferDismissed(true)}
          title="Dismiss offer"
          aria-label="Dismiss offer"
          className="sm:hidden w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border-none cursor-pointer inline-flex items-center justify-center shrink-0 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        <button
          type="button"
          onClick={() => void offer.onAdd()}
          className="w-full sm:w-auto h-9 sm:h-10 px-4 rounded-full bg-[#F4A3B4] hover:bg-[#f090a4] !text-[#2D1E36] text-xs sm:text-sm font-extrabold border-none cursor-pointer inline-flex items-center justify-center whitespace-nowrap transition-colors"
        >
          {offer.ctaLabel}
        </button>

        <button
          type="button"
          onClick={() => setOfferDismissed(true)}
          title="Dismiss offer"
          aria-label="Dismiss offer"
          className="hidden sm:inline-flex w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border-none cursor-pointer items-center justify-center shrink-0 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
