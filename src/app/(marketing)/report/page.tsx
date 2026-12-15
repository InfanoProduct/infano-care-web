import type { Metadata } from 'next';
import { TrustReportPage } from '@/features/marketing/components/sections/trust/TrustReportPage';

export const metadata: Metadata = {
  title: {
    absolute: 'Report a Concern & Grievance Officer | Infano Care',
  },
  description:
    'Report a child safety concern, content error, DPDP personal data request, or order grievance to Infano’s Grievance Officer.',
};

export default function ReportPage() {
  return <TrustReportPage />;
}
