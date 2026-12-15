import type { Metadata } from 'next';
import { TrustLegalPage } from '@/features/marketing/components/sections/trust/TrustLegalPage';

export const metadata: Metadata = {
  title: {
    absolute: 'Legal & Policies | Terms, Privacy, Refunds & Shipping | Infano Care',
  },
  description:
    'Plain-words summaries and full legal terms for Infano Care by BerryBird Technologies Private Limited: Terms, Privacy Policy, Cancellations & Refunds, Pricing, and Shipping.',
};

export default function LegalPage() {
  return <TrustLegalPage />;
}
