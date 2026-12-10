import { ICONS } from '@/components/ui/primitives';
import type { ProductKey } from './catalog';
import { parentTabs } from './dashboard-routes';

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  show?: (has: (k: ProductKey) => boolean, printBought: boolean) => boolean;
}

export const PARENT_NAV: NavItem[] = [
  { href: '/dashboard/parent', label: 'Home', icon: ICONS.home },
  { href: parentTabs.report, label: 'Progress', icon: ICONS.chart },
  { href: parentTabs.shop, label: 'Shop', icon: ICONS.bag },
  { href: parentTabs.gift, label: 'Redeem a gift', icon: ICONS.gift },
  { href: parentTabs.track, label: 'Track the book', icon: ICONS.truck, show: (_h, print) => print },
  { href: parentTabs.orders, label: 'Orders & billing', icon: ICONS.box },
  { href: parentTabs.settings, label: 'Settings', icon: ICONS.gear },
  { href: parentTabs.help, label: 'Help & support', icon: ICONS.help },
];

export const PARENT_BOTTOM = [
  '/dashboard/parent',
  parentTabs.report,
  parentTabs.shop,
  parentTabs.orders,
];

export const HER_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Home', icon: ICONS.home },
  { href: '/dashboard/journey', label: 'Journey', icon: ICONS.map, show: (has) => has('course') },
  {
    href: '/dashboard/reading-space',
    label: 'Library',
    icon: ICONS.lib,
    show: (has) => (['ebook', 'book', 'wb', 'bubble'] as ProductKey[]).some(has),
  },
  { href: '/dashboard/badges', label: 'Badges & garden', icon: ICONS.star },
  { href: '/dashboard/diary', label: 'Diary', icon: ICONS.check },
  { href: '/dashboard/journal', label: 'Journal', icon: ICONS.lib },
  { href: '/dashboard/meet-gigi', label: 'Meet Gigi', icon: ICONS.heart },
];
