import Link from 'next/link';
import type { ReactNode } from 'react';

export interface Tab {
  href: string;
  label: string;
  current: boolean;
}

/** Page title and optional sub-tabs (chips). */
export function ModuleHeader({
  title,
  tabs,
  children,
}: {
  code?: string;
  title: string;
  tabs?: Tab[];
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 px-4 pt-5 lg:px-8 lg:pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-3 text-[26px] font-extrabold lg:text-[30px]">
          {title}
        </h1>
        {children}
      </div>
      {tabs && tabs.length > 1 && (
        <div role="tablist" className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              role="tab"
              aria-selected={t.current}
              className={`inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-bold ${
                t.current ? 'bg-ink text-white' : 'border-[1.5px] border-line2 bg-white'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`flex animate-rise flex-col gap-5 px-4 py-5 lg:px-8 ${className}`}>{children}</div>;
}
