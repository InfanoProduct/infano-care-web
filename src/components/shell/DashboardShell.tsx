'use client';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { HER_NAV, PARENT_BOTTOM, PARENT_NAV, type NavItem } from '@/lib/nav';
import { PRODUCTS, type ProductKey } from '@/lib/catalog';
import { Flower, GigiFace, Icon, ICONS } from '@/components/ui/primitives';
import { useFamily } from './family-context';
import { PurchaseSheet } from '@/components/parent/PurchaseSheet';
import { KidAvatar } from '@/components/her/Avatar';
import { useAuthStore } from '@/store/auth-store';
import { useCartStore } from '@/store/cart-store';
import { dashboardPathname, isParentDashboardPath, parentTabs } from '@/lib/dashboard-routes';
import { AuthService } from '@/services/auth.service';

function useNav(her: boolean): NavItem[] {
  const { has, owned, learners, kid } = useFamily();
  const user = useAuthStore((state) => state.user);
  const print = (Object.keys(owned) as ProductKey[]).some((k) => PRODUCTS[k].kind === 'print');
  const onboardingComplete = Boolean(user?.isOnboardingCompleted || user?.onboardingCompletedAt);
  const hasLearnerProfile = Boolean(kid.id && learners.some((learner) => learner.id === kid.id));
  return (her ? HER_NAV : PARENT_NAV).filter((n) =>
    (her || n.href !== parentTabs.report || (onboardingComplete && hasLearnerProfile)) && (!n.show || n.show(has, print))
  );
}

function isCurrent(path: string, tab: string | null, href: string) {
  if (href === '/dashboard') return path === '/dashboard';
  if (href === '/dashboard/parent') return path === '/dashboard/parent' && !tab;
  if (href.startsWith('/dashboard/parent?tab=')) {
    const targetTab = href.split('?tab=')[1];
    return path === '/dashboard/parent' && tab === targetTab;
  }
  return path === href || path.startsWith(href + '/');
}

export function DashboardShell({ children, collapsed, setCollapsed }: {
  children: ReactNode;
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
}) {
  const path = dashboardPathname(usePathname());
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab');
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const onboardingComplete = Boolean(user?.isOnboardingCompleted || user?.onboardingCompletedAt);
  const selectedLearnerId = useAuthStore((s) => s.selectedLearnerId);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const her = !isParentDashboardPath(path);
  const f = useFamily();
  const hasLearnerProfile = Boolean(f.kid.id && f.learners.some((learner) => learner.id === f.kid.id));
  const nav = useNav(her);
  const [drawer, setDrawer] = useState(false);
  const [mounted, setMounted] = useState(false);
  const cartItems = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  useEffect(() => setMounted(true), []);
  const cartCount = mounted ? cartItems.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const switchView = () => {
    setDrawer(false);
    router.push(her ? '/dashboard/parent' : '/dashboard?space=her');
  };

  const handleLogout = () => {
    setDrawer(false);
    void AuthService.logout().catch(() => {});
    clearAuth();
    document.cookie = 'customer-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    router.push('/login');
  };

  const bottom = her ? nav.slice(0, 4) : nav.filter((n) => PARENT_BOTTOM.includes(n.href));
  const parentName = user?.profile?.displayName || user?.username || '';
  const parentLabel = parentName ? `Signed in as ${parentName}` : 'Parent account';

  return (
    <div className={`min-h-screen font-noto ${her ? 'bg-[#FFF8F1]' : 'bg-paper'}`}>
      {/* mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-white/90 px-4 py-3 backdrop-blur min-[900px]:hidden">
        <span className="flex items-center gap-2">
          <Flower size={28} />
          <strong className="text-lg">{her ? 'My space' : 'Parent space'}</strong>
        </span>
        <div className="flex items-center gap-2">
          {!her && (
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open cart (${cartCount} items)`}
              className="relative grid h-11 w-11 place-items-center rounded-full border border-line bg-white text-ink"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-rose px-1 text-[11px] font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          )}
          {(her || f.learners.length > 0) && (
            <button
              type="button"
              onClick={switchView}
              className="min-h-[44px] rounded-full bg-rose-blush px-4 text-sm font-extrabold text-rose-deep"
            >
              {her ? 'Grown-up?' : 'Her garden'}
            </button>
          )}
        </div>
      </header>

      <div className="min-[900px]:grid" style={{ gridTemplateColumns: `${collapsed ? 84 : 264}px minmax(0,1fr)` }}>
        {/* desktop rail */}
        <aside
          className="sticky top-0 hidden h-screen flex-col gap-3 overflow-y-auto border-r border-line bg-white px-3 py-4 transition-all [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[900px]:flex"
          aria-label={her ? 'Her menu' : 'Parent menu'}
        >
          <div className={`flex items-center ${collapsed ? 'flex-col gap-3' : 'justify-between'} px-2`}>
            <span className="flex items-center gap-2">
              <Flower size={30} />
              {!collapsed && (
                <span>
                  <strong className="block text-lg leading-none">{her ? 'infano' : 'Parent space'}</strong>
                  <span className="text-xs font-semibold text-muted2">{her ? 'My space' : parentLabel}</span>
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
              className="grid h-11 w-11 place-items-center rounded-2xl border border-line font-black"
            >
              {collapsed ? '»' : '«'}
            </button>
          </div>
          {(her || (onboardingComplete && hasLearnerProfile)) && <div className={`relative flex items-center gap-3 rounded-2xl ${her ? 'bg-rose-blush' : 'bg-paper'} ${collapsed ? 'justify-center p-2' : 'p-3'}`}>
            <Link
              href={`${parentTabs.settings}?tab=${her ? 'profiles' : 'account'}`}
              aria-label={her ? 'Open learner profile settings' : 'Open your account settings'}
              className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-2 focus-visible:outline-rose"
            />
            <KidAvatar size={40} />
            {!collapsed && (
              <span className="min-w-0 flex-1">
                {f.learners.length > 1 ? (
                  <select
                    value={selectedLearnerId || ''}
                    onChange={(e) => f.setActiveChildId(e.target.value)}
                    aria-label="Switch learner profile"
                    className="relative z-20 w-full truncate bg-transparent font-bold text-ink"
                  >
                    <option value="" disabled>Choose a learner</option>
                    {f.learners.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}, {l.age}
                      </option>
                    ))}
                  </select>
                ) : (
                  <strong className="block truncate">
                    {f.kid.age ? `${f.kid.name}, ${f.kid.age}` : f.kid.name}
                  </strong>
                )}
                <span className="block truncate text-xs text-muted-plum">{f.kid.stage}</span>
              </span>
            )}
          </div>}
          <nav className="flex flex-col gap-1">
            {nav.map((n) => {
              const cur = isCurrent(path, tab, n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={cur ? 'page' : undefined}
                  title={collapsed ? n.label : undefined}
                  className={`flex min-h-[48px] items-center gap-3 rounded-2xl px-3 font-semibold transition hover:bg-mist ${
                    cur ? 'bg-rose-blush text-rose-deep' : ''
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  <Icon d={n.icon} />
                  {!collapsed && <span className="flex-1">{n.label}</span>}
                </Link>
              );
            })}
            {!her && (
              <>
                <button
                  type="button"
                  onClick={openCart}
                  title={collapsed ? `Cart (${cartCount})` : undefined}
                  aria-label={`Open cart (${cartCount} items)`}
                  className={`relative flex min-h-[44px] items-center gap-3 rounded-2xl px-3 font-semibold transition hover:bg-mist ${
                    collapsed ? 'justify-center' : ''
                  }`}
                >
                  <ShoppingBag className="h-5 w-5 flex-none" />
                  {!collapsed && <span className="flex-1 text-left">Cart</span>}
                  {cartCount > 0 && (
                    <span
                      className={`grid h-5 min-w-[20px] place-items-center rounded-full bg-rose px-1.5 text-[11px] font-extrabold text-white ${
                        collapsed ? 'absolute right-2 top-2' : ''
                      }`}
                    >
                      {cartCount}
                    </span>
                  )}
                </button>
                <div className="my-1 border-t border-line" />
                <Link
                  href="/dashboard/parent/settings"
                  title={collapsed ? 'Privacy & consent' : undefined}
                  className={`flex min-h-[44px] items-center gap-3 rounded-2xl px-3 font-semibold text-muted2 transition hover:bg-mist hover:text-ink ${
                    collapsed ? 'justify-center' : ''
                  }`}
                >
                  <Icon d={ICONS.lock} size={18} className="flex-none" />
                  {!collapsed && <span className="flex-1">Privacy &amp; consent</span>}
                </Link>
              </>
            )}
            {her && <div className="my-1 border-t border-line" />}
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? 'Log out' : undefined}
              className={`flex min-h-[44px] items-center gap-3 rounded-2xl px-3 font-semibold text-muted2 transition hover:bg-mist hover:text-ink ${
                collapsed ? 'justify-center' : ''
              }`}
            >
              <Icon d={ICONS.out} size={18} className="flex-none" />
              {!collapsed && <span className="flex-1 text-left">Log out</span>}
            </button>
          </nav>
          <div className="mt-auto flex flex-col gap-2">
            {!collapsed && (
              <div className="flex gap-3 rounded-2xl bg-butter p-3 text-sm">
                <GigiFace size={36} />
                <span>
                  <strong className="block">Gigi’s tip</strong>
                  {her
                    ? 'Write one line in your diary tonight. Just for you.'
                    : 'Ten minutes at bedtime beats an hour on Sunday.'}
                </span>
              </div>
            )}
            {(her || f.learners.length > 0) && (
              <button
                type="button"
                onClick={switchView}
                title={collapsed ? (her ? 'Grown-up? Parent space' : `Open ${f.kid.name}’s garden`) : undefined}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-full px-4 text-left text-[13px] font-bold leading-tight text-white transition hover:opacity-95 ${
                  her ? 'bg-ink' : 'bg-rose shadow-rose'
                } ${collapsed ? 'px-0' : ''}`}
              >
                {her ? (
                  <Icon d={ICONS.lock} size={16} className="flex-none" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 flex-none" />
                )}
                {!collapsed && (
                  <span className="whitespace-nowrap">
                    {her ? 'Grown-up? Parent space' : `Open ${f.kid.name}’s garden`}
                  </span>
                )}
              </button>
            )}
          </div>
        </aside>

        <main className="min-w-0 pb-28 lg:pb-10">{children}</main>
      </div>

      {/* mobile bottom bar + More drawer */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white px-1 pb-2 pt-1 min-[900px]:hidden" aria-label="Main">
        {bottom.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={isCurrent(path, tab, n.href) ? 'page' : undefined}
            className={`flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-bold ${
              isCurrent(path, tab, n.href) ? 'bg-rose-blush text-rose-deep' : 'text-muted-plum'
            }`}
          >
            <Icon d={n.icon} />
            {n.label.split(' ')[0]}
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setDrawer(true)}
          className="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-muted-plum"
        >
          <Icon d={ICONS.dots} />
          More
        </button>
      </nav>
      {drawer && (
        <div className="fixed inset-0 z-40 min-[900px]:hidden" role="dialog" aria-label="More">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink/30" onClick={() => setDrawer(false)} />
          <div className="absolute right-0 top-0 flex h-full w-[300px] animate-rise flex-col gap-2 bg-white p-4">
            {(her || (onboardingComplete && hasLearnerProfile)) && <Link href="/dashboard/picker" onClick={() => setDrawer(false)} className="btn-ghost min-h-[44px]">Switch profile</Link>}
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setDrawer(false)}
                className="flex min-h-[48px] items-center gap-3 rounded-2xl px-3 font-semibold hover:bg-mist"
              >
                <Icon d={n.icon} />
                <span className="flex-1">{n.label}</span>
              </Link>
            ))}
            {(her || f.learners.length > 0) && (
              <button type="button" onClick={switchView} className="mt-2 min-h-[48px] rounded-2xl bg-ink font-bold text-white">
                {her ? 'Grown-up? Parent space' : `Open ${f.kid.name}’s garden`}
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-line font-bold text-muted2"
            >
              <Icon d={ICONS.out} size={18} />
              Log out
            </button>
          </div>
        </div>
      )}

      {!her && <PurchaseSheet />}
      {f.toast && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 animate-pop rounded-full bg-ink px-5 py-3 font-bold text-white shadow-deep lg:bottom-8"
        >
          {f.toast}
        </div>
      )}
    </div>
  );
}

