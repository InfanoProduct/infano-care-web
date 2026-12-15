import type { Metadata } from 'next';
import { TrustHelpPage } from '@/features/marketing/components/sections/trust/TrustHelpPage';

export const metadata: Metadata = {
  title: {
    absolute: 'Help Centre & FAQ | Orders, eBooks, Refunds & Schools | Infano Care',
  },
  description:
    'Quick answers for parents and schools on order tracking, discreet delivery, eBook access, diary privacy, refunds, and school workshops.',
};

export default function HelpPage() {
  return <TrustHelpPage />;
}
