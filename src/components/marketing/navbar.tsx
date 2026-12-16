'use client';

import { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useCartStore } from '@/store/cart-store';
import { useRegion } from '@/hooks/use-region';
import { useShopProducts, formatInrLive } from '@/hooks/use-shop-products';
import { InfanoLogo } from './InfanoLogo';
import { NAV_CATEGORIES, type NavCategory } from './navbar-data';

const emptySubscribe = () => () => {};

export function MarketingNavbar() {
  const [openMenu, setOpenMenu] = useState<NavCategory['id'] | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const { isAuthenticated } = useAuthStore();
  const { items: cartItems, openCart } = useCartStore();
  const { getLocalizedLink } = useRegion();
  const { getPrice } = useShopProducts();

  const liveNavSubtitles: Record<string, string> = (() => {
    const book = getPrice('the-awkward-age-book');
    const ebook = getPrice('the-awkward-age-ebook');
    const course = getPrice('girlhood-hernext-foundation');
    const wb = getPrice('the-awkward-age-workbook');
    const bubble = getPrice('my-body-my-bubble-ebook');
    const growth = getPrice('complete-growth-bundle');
    const map: Record<string, string> = {};
    if (book !== null) map['The Awkward Age book'] = `${formatInrLive(book)} · 230 pages`;
    if (ebook !== null) map['The Awkward Age eBook'] = `${formatInrLive(ebook)} · with activities`;
    if (course !== null) map['GirlHood: HerNext'] = `${formatInrLive(course)} · Expert-led course`;
    if (wb !== null) map['Gigi’s Field Guide'] = `Workbook · ${formatInrLive(wb)}`;
    if (bubble !== null) map['My Body, My Bubble eBook'] = `${formatInrLive(bubble)} · Ages 6–10`;
    if (growth !== null && book !== null && wb !== null && course !== null) {
      const save = book + wb + course - growth;
      if (save > 0) {
        map['All products & combos'] = `Save up to ${formatInrLive(save)}`;
        map['Book + Workbook + HerNext'] = `${formatInrLive(growth)} · save ${formatInrLive(save)}`;
      } else {
        map['Book + Workbook + HerNext'] = formatInrLive(growth);
      }
    }
    return map;
  })();

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpenMenu(null);
    setMobileDrawerOpen(false);
  }

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const cartCount = mounted
    ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const cleanPath = (pathname || '/').replace(/^\/en-(us|uk)/, '') || '/';

  // Close mega-menu on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Track scroll progress for bottom indicator bar
  useEffect(() => {
    const updateProgress = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0);
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#2E2240] text-white text-[13px] sm:text-[14px] font-bold text-center py-2 px-4">
        New:{' '}
        <Link
          href={getLocalizedLink('/gigi-the-awkward-age-ebook')}
          className="text-[#F4A3B4] underline decoration-[#F4A3B4]/60 underline-offset-2 hover:text-white transition-colors"
        >
          The Awkward Age eBook with activities
        </Link>{' '}
        · opens the minute you pay · Free delivery over ₹599
      </div>

      {/* Sticky Glass Header */}
      <header
        onMouseLeave={() => setOpenMenu(null)}
        className="sticky top-0 z-50 bg-[#FFFAF6]/95 backdrop-blur-md border-b border-[#F1E4E8]"
      >
        {/* Scroll Progress Bar */}
        <span
          aria-hidden="true"
          style={{ transform: `scaleX(${scrollProgress})` }}
          className="pointer-events-none absolute left-0 -bottom-[2px] h-[3px] w-full origin-left bg-gradient-to-r from-[#F4A3B4] via-[#B79CE6] to-[#8ED1A8] transition-transform duration-75"
        />

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3.5">
          {/* Logo */}
          <InfanoLogo href={getLocalizedLink('/')} variant="light" />

          {/* Desktop Navigation with Mega Menus */}
          <nav className="hidden lg:block" aria-label="Main">
            <ul className="list-none m-0 p-0 flex items-center gap-0.5">
              {NAV_CATEGORIES.map((category) => {
                const isOpen = openMenu === category.id;
                const isRouteActive = category.matchPrefixes.some((prefix) =>
                  cleanPath.startsWith(prefix)
                );

                return (
                  <li
                    key={category.id}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(category.id)}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenu((prev) => (prev === category.id ? null : category.id))
                      }
                      aria-expanded={isOpen}
                      className={`min-h-[44px] px-3.5 inline-flex items-center gap-1.5 rounded-full font-bold text-[15px] transition-colors cursor-pointer ${
                        isOpen || isRouteActive
                          ? 'bg-[#FDEFF0] text-[#A8365A]'
                          : 'bg-transparent text-[#3D2C4A] hover:bg-[#FDEFF0]/60'
                      }`}
                    >
                      <span>{category.label}</span>
                      <ChevronDown
                        size={14}
                        strokeWidth={2.5}
                        aria-hidden="true"
                        className={`transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : 'rotate-0'
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div
                        className={`hm-megain absolute top-[calc(100%+10px)] ${category.offsetClass} z-[60] bg-white border border-[#F1E4E8] rounded-[26px] p-[18px] shadow-[0_30px_60px_rgba(46,34,64,0.18)]`}
                      >
                        <div className="flex gap-[22px] items-stretch">
                          {category.columns.map((col) => (
                            <div
                              key={col.heading}
                              className="flex flex-col gap-0.5 min-w-[210px]"
                            >
                              <span className="text-[11px] font-black tracking-[0.12em] text-[#9A8AA3] px-2.5 pb-1.5">
                                {col.heading}
                              </span>
                              {col.items.map((item) => (
                                <Link
                                  key={item.title}
                                  href={getLocalizedLink(item.href)}
                                  onClick={() => setOpenMenu(null)}
                                  className="flex flex-col px-2.5 py-2 rounded-[14px] no-underline text-[#3D2C4A] hover:bg-[#FDEFF0] transition-colors"
                                >
                                  <strong className="text-[15px] font-bold">
                                    {item.title}
                                  </strong>
                                  <span className="text-[12.5px] text-[#6E5B7A]">
                                    {liveNavSubtitles[item.title] ?? item.subtitle}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          ))}

                          {category.feature && (
                            <Link
                              href={getLocalizedLink(category.feature.href)}
                              onClick={() => setOpenMenu(null)}
                              style={{ background: category.feature.bg }}
                              className="hm-lift2 relative overflow-hidden w-[230px] shrink-0 rounded-[22px] p-[18px] no-underline text-[#3D2C4A] flex flex-col gap-1"
                            >
                              <span
                                aria-hidden="true"
                                className="hm-wob absolute -right-10 -bottom-10 w-[130px] h-[130px] bg-white/60 pointer-events-none"
                              />
                              <span className="relative text-[11px] font-black tracking-[0.1em] text-[#A8365A]">
                                {category.feature.badge}
                              </span>
                              <strong className="relative font-[var(--font-fraunces)] text-[21px] leading-[1.1] font-black">
                                {category.feature.title}
                              </strong>
                              <span className="relative text-[13px] font-bold">
                                {liveNavSubtitles[category.feature.title] ?? category.feature.subtitle}
                              </span>
                              <span className="relative mt-auto pt-2 font-black text-[#A8365A]">
                                Go →
                              </span>
                            </Link>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link
                href={getLocalizedLink('/dashboard')}
                className="hidden lg:inline-flex min-h-[44px] px-3 items-center gap-1.5 font-extrabold text-[15px] text-[#3D2C4A] no-underline hover:text-[#A8365A] transition-colors"
              >
                <User size={18} strokeWidth={2.2} aria-hidden="true" />
                <span>Workspace</span>
              </Link>
            ) : (
              <Link
                href={getLocalizedLink('/login')}
                className="hidden lg:inline-flex min-h-[44px] px-3 items-center gap-1.5 font-extrabold text-[15px] text-[#3D2C4A] no-underline hover:text-[#A8365A] transition-colors"
              >
                <User size={18} strokeWidth={2.2} aria-hidden="true" />
                <span>Log in</span>
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label={`Cart, ${cartCount} items`}
              className="relative w-[46px] h-[46px] rounded-full bg-white border-[1.5px] border-[#E9DDE6] grid place-items-center text-[#3D2C4A] hover:bg-[#FDEFF0] transition-colors cursor-pointer"
            >
              <ShoppingBag size={20} strokeWidth={2} aria-hidden="true" />
              <span className="absolute -top-[3px] -right-[3px] min-w-[20px] h-[20px] px-1 rounded-full bg-[#C2456A] text-white text-[11px] font-black grid place-items-center">
                {cartCount}
              </span>
            </button>

            <Link
              href={getLocalizedLink('/parents/quiz')}
              className="hidden lg:inline-flex min-h-[46px] px-5 rounded-full bg-[#C2456A] text-white font-extrabold text-[15px] no-underline items-center shadow-[0_8px_18px_rgba(194,69,106,0.3)] hover:bg-[#a8365a] transition-colors"
            >
              Find her stage
            </Link>

            <button
              type="button"
              onClick={() => setMobileDrawerOpen((prev) => !prev)}
              aria-expanded={mobileDrawerOpen}
              aria-label="Menu"
              className="lg:hidden w-[46px] h-[46px] rounded-full border-none bg-[#3D2C4A] text-white grid place-items-center cursor-pointer"
            >
              {mobileDrawerOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileDrawerOpen && (
          <div className="lg:hidden hm-megain px-5 pb-5 pt-1 bg-white border-t border-[#F1E4E8] max-h-[calc(100vh-110px)] overflow-y-auto">
            {NAV_CATEGORIES.map((category) => (
              <details
                key={category.id}
                className="border-b border-[#F1E4E8] group"
              >
                <summary className="min-h-[56px] flex items-center justify-between font-extrabold text-[17px] text-[#3D2C4A] cursor-pointer list-none">
                  <span>{category.label}</span>
                  <span aria-hidden="true" className="text-xl font-bold text-[#9A8AA3]">
                    +
                  </span>
                </summary>
                <div className="pb-3 flex flex-col">
                  {category.columns.flatMap((col) =>
                    col.items.map((item) => (
                      <Link
                        key={`${col.heading}-${item.title}`}
                        href={getLocalizedLink(item.href)}
                        onClick={() => setMobileDrawerOpen(false)}
                        className="min-h-[44px] flex items-center px-2 text-[#3D2C4A] no-underline font-semibold hover:text-[#A8365A]"
                      >
                        {item.title}
                      </Link>
                    ))
                  )}
                </div>
              </details>
            ))}

            <div className="grid grid-cols-2 gap-2.5 mt-3.5">
              <Link
                href={getLocalizedLink(isAuthenticated ? '/dashboard' : '/login')}
                onClick={() => setMobileDrawerOpen(false)}
                className="min-h-[50px] px-4 rounded-full border-2 border-[#3D2C4A] bg-transparent text-[#3D2C4A] font-extrabold text-[16px] no-underline inline-flex items-center justify-center"
              >
                {isAuthenticated ? 'Workspace' : 'Log in'}
              </Link>
              <Link
                href={getLocalizedLink('/parents/quiz')}
                onClick={() => setMobileDrawerOpen(false)}
                className="min-h-[50px] px-4 rounded-full bg-[#C2456A] text-white font-extrabold text-[16px] no-underline inline-flex items-center justify-center"
              >
                Find her stage
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
