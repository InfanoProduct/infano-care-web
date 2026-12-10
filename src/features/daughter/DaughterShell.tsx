import type { ReactNode } from 'react';
import { Page } from '@/components/shell/ModuleHeader';
import { GigiTip } from '@/components/ui/primitives';

export function DaughterShell({ children, gigiTip }: { children: ReactNode; gigiTip?: string }) {
  return (
    <Page>
      {children}
      {gigiTip && <GigiTip>{gigiTip}</GigiTip>}
    </Page>
  );
}
