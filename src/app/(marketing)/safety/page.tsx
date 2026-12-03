import type { Metadata } from 'next';
import { TrustSafetyPage } from '@/features/marketing/components/sections/trust/TrustSafetyPage';

export const metadata: Metadata = {
  title: {
    absolute: 'Safety & Privacy Promise | Child Safeguarding & DPDP | Infano Care',
  },
  description:
    'How Infano protects your daughter’s privacy, separates parent controls from her personal reflection space, and complies with India’s DPDP Act, 2023.',
};

export default function SafetyPage() {
  return <TrustSafetyPage />;
}
