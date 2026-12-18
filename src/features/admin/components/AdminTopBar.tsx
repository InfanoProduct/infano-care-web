'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronRight, Command, Menu, Search, X } from 'lucide-react';

export interface QuickJumpItem {
  label: string;
  href: string;
  group?: string;
}

interface AdminTopBarProps {
  onOpenMobileMenu: () => void;
  quickJumpItems: QuickJumpItem[];
}

const SEGMENT_LABELS: Record<string, string> = {
  admin: 'Admin',
  dashboard: 'Dashboard',
  orders: 'Orders',
  products: 'Store',
  course: 'HerNext Course',
  programs: 'Learning Programs',
  schools: 'School Partnerships',
  'sessions-calendar': 'Sessions Calendar',
  users: 'User Management',
  blogs: 'Blogs',
  posts: 'Posts',
  authors: 'Authors',
  categories: 'Categories',
  ctas: 'CTAs',
  assets: 'Assets',
  connect: 'Connect',
  circles: 'Circles',
  peers: 'Peers',
  events: 'Events',
  friends: 'Friends',
  'expert-consultations': 'Experts & Consultations',
  calendar: 'My Calendar',
  support: 'Support Desk',
  enquiries: 'Lead Detail',
  settings: 'Settings',
  new: 'New',
  edit: 'Edit',
  batches: 'Batches',
  demos: 'Demos',
  enrollments: 'Enrollments',
  application: 'Application',
  assessment: 'Assessment',
};

function formatSegment(segment: string): string {
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
  if (segment.length > 16) return `${segment.slice(0, 8)}…`;
  return segment.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function AdminTopBar({ onOpenMobileMenu, quickJumpItems }: AdminTopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const breadcrumbs = useMemo(() => {
    const parts = pathname.split('/').filter(Boolean);
    return parts.map((part, idx) => ({
      label: formatSegment(part),
      href: '/' + parts.slice(0, idx + 1).join('/'),
      isLast: idx === parts.length - 1,
    }));
  }, [pathname]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickJumpItems;
    return quickJumpItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.group || '').toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q)
    );
  }, [query, quickJumpItems]);

  const handleSelect = (href: string) => {
    setPaletteOpen(false);
    setQuery('');
    router.push(href);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-background/85 backdrop-blur-md border-b border-border/60 px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-xl border border-border bg-white text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <Menu size={18} />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0 overflow-hidden">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.href}>
                {idx > 0 && <ChevronRight size={14} className="text-slate-400 shrink-0" />}
                {crumb.isLast || crumb.href === '/admin' ? (
                  <span
                    className={`truncate ${
                      crumb.isLast ? 'font-bold text-slate-900' : 'font-medium text-slate-500'
                    }`}
                  >
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="font-medium text-slate-500 hover:text-primary transition-colors truncate"
                  >
                    {crumb.label}
                  </Link>
                )}
              </React.Fragment>
            ))}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 shadow-2xs transition-colors cursor-pointer shrink-0"
        >
          <Search size={14} className="text-slate-400" />
          <span className="hidden sm:inline">Quick Jump</span>
          <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-500 border border-slate-200">
            <Command size={10} />K
          </kbd>
        </button>
      </header>

      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center pt-20 p-4"
          onClick={() => setPaletteOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-100">
              <Search size={17} className="text-slate-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filteredItems.length > 0) {
                    handleSelect(filteredItems[0].href);
                  }
                }}
                placeholder="Jump to any admin section..."
                className="flex-1 text-sm outline-none text-slate-900 placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                aria-label="Close quick jump"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 p-2">
              {filteredItems.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  No matching sections found.
                </div>
              ) : (
                filteredItems.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleSelect(item.href)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left hover:bg-primary/5 transition-colors cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-slate-800">{item.label}</span>
                    {item.group && (
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {item.group}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
