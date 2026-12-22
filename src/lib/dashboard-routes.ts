export const parentTabs = {
  home: '/dashboard/parent',
  report: '/dashboard/parent/progress',
  shop: '/dashboard/parent/shop',
  sessions: '/dashboard/parent/sessions',
  track: '/dashboard/parent/track',
  orders: '/dashboard/parent/orders',
  settings: '/dashboard/parent/settings',
  help: '/dashboard/parent/help',
  gift: '/dashboard/parent/gift',
  talks: '/dashboard/parent/talks',
} as const;

export function dashboardPathname(path: string) {
  return path.replace(/^\/(en-us|en-uk|en-fr|fr)(?=\/)/i, '');
}

export function isParentDashboardPath(path: string) {
  path = dashboardPathname(path);
  return path === parentTabs.home || path.startsWith(`${parentTabs.home}/`) ||
    path === '/dashboard/settings' || path === '/dashboard/payments' ||
    path === '/dashboard/orders' || path.startsWith('/dashboard/orders/');
}

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function getParentView(path: string) {
  path = dashboardPathname(path);
  const page = Object.entries(parentTabs).find(([, href]) => href === path)?.[0];
  if (page) return { tab: page };
  if (path === `${parentTabs.report}/ebook`) return { tab: 'ebook' };
  const invoice = /^\/dashboard\/parent\/orders\/([^/]+)\/invoice$/.exec(path);
  if (invoice) return { tab: 'invoice', orderId: safeDecode(invoice[1]) };
  const tracking = /^\/dashboard\/parent\/track\/([^/]+)$/.exec(path);
  if (tracking) return { tab: 'track', orderId: safeDecode(tracking[1]) };
  return null;
}

export function getDashboardRedirect(path: string, query: URLSearchParams) {
  path = dashboardPathname(path);
  const tab = query.get('tab');
  if (path === parentTabs.home && tab) {
    if (tab.startsWith('invoice')) {
      const id = query.get('order') || tab.slice('invoice'.length);
      return id ? `${parentTabs.orders}/${encodeURIComponent(id)}/invoice` : parentTabs.orders;
    }
    const known = Object.entries(parentTabs).find(([key]) => key === tab);
    return known?.[1] ?? null;
  }

  if (path === '/dashboard/orders') return parentTabs.orders;
  const oldOrder = /^\/dashboard\/orders\/([^/]+)$/.exec(path);
  if (oldOrder) return `${parentTabs.orders}/${oldOrder[1]}/invoice`;

  if (path === '/dashboard/parent/course-preview') {
    return `/dashboard/parent/preview${query.size ? `?${query}` : ''}`;
  }

  if (path === '/dashboard/badges') {
    const badge = query.get('badge');
    if (tab === 'shop') return '/dashboard/badges/shop';
    if (tab === 'how') return '/dashboard/badges/how-petals-work';
    if (tab === 'detail' && badge) return `/dashboard/badges/detail/${encodeURIComponent(badge)}`;
  }

  if (path === '/dashboard/journal') {
    if (tab === 'worry') return '/dashboard/journal/worry-jar';
    if (tab === 'write') return '/dashboard/journal/write';
  }
  return null;
}
