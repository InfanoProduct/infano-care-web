import type { ReactNode } from 'react';
import { MarketingFooter } from '@/components/marketing/footer';
import { cssStyle } from './style';

type SchoolTemplateShellProps = {
  pageClass: 'hm' | 'pg' | 'rq' | 'pr' | 'hc' | 'pa';
  activePage: string;
  children: ReactNode;
};

export function SchoolTemplateShell({
  pageClass,
  children,
}: SchoolTemplateShellProps) {
  return (
    <div className={`sx ${pageClass}`} style={cssStyle("container-type: inline-size; position: relative; width: 100%; min-height: 100%; background: #FFFAF6; color: #3D2C4A; font-family: var(--font-noto-sans), 'Noto Sans', system-ui, sans-serif; font-size: 17px; line-height: 1.6; overflow-x: hidden")}>
      {children}
      <MarketingFooter />
    </div>
  );
}
