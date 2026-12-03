'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';

const emptySubscribe = () => () => {};

export type ParentsNavActive = 'shop' | 'all' | 'quiz' | 'gifts' | 'soon' | 'hernext';

interface ParentsSubNavProps {
  active: ParentsNavActive;
}

const NAV_ITEMS: { key: ParentsNavActive; label: string; href: string }[] = [
  { key: 'shop', label: 'Shop by age', href: '/parents' },
  { key: 'all', label: 'All products', href: '/all-products' },
  { key: 'quiz', label: 'Find her stage', href: '/parents/quiz' },
  { key: 'gifts', label: 'Gifts', href: '/parents/gifts' },
  { key: 'hernext', label: 'HerNext', href: '/course/girlhood-hernext' },
];

export function ParentsSubNav({ active }: ParentsSubNavProps) {
  const { items, openCart } = useCartStore();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 60);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cartCount = mounted ? items.reduce((sum, it) => sum + it.quantity, 0) : 0;

  return (
    <div
      aria-hidden={!visible}
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ease-out ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="bg-[#2E2240] text-white text-[13px] sm:text-[14px] font-bold text-center py-2 px-4">
        Free shipping over ₹999 · Discreet packaging · Cash on delivery · UPI
      </div>

      <header className="bg-[#FFFAF6]/95 backdrop-blur-md border-b border-[#F1E4E8] shadow-[0_10px_30px_-16px_rgba(46,34,64,0.18)]">
        <div className="max-w-[1200px] mx-auto px-6 py-2.5 flex items-center justify-between gap-3.5">
          <Link
            href="/parents"
            className="inline-flex items-center no-underline text-[#3D2C4A] shrink-0"
          >
            <span className="relative block w-[88px] h-[56px] overflow-hidden">
              <Image
                src="/logo/infano-logo-for-light-bg.png"
                alt="Infano"
                fill
                sizes="88px"
                className="object-contain object-left"
                priority
              />
            </span>
            <span className="hand relative z-10 text-[22px] text-[#C2456A] leading-none -ml-2">
              for parents
            </span>
          </Link>

          <nav aria-label="Parents shop navigation" className="hidden md:flex gap-0.5 flex-wrap">
            {NAV_ITEMS.map((item) => {
              const isCurrent = active === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`min-h-[40px] px-3.5 inline-flex items-center rounded-full no-underline font-bold text-[15px] text-[#3D2C4A] transition-colors ${
                    isCurrent ? 'bg-[#FDEFF0]' : 'hover:bg-[#FDEFF0]/60'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Cart, ${cartCount} items`}
            className="relative w-11 h-11 rounded-full bg-white border-[1.5px] border-[#E9DDE6] grid place-items-center shrink-0 hover:border-[#C2456A] transition-colors"
          >
            <ShoppingBag className="w-[20px] h-[20px] text-[#3D2C4A]" strokeWidth={2} />
            <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] rounded-full bg-[#C2456A] text-white text-[11.5px] font-black grid place-items-center px-1">
              {cartCount}
            </span>
          </button>
        </div>
      </header>
    </div>
  );
}
