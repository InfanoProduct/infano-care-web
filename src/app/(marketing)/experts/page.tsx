import type { Metadata } from 'next';
import { TrustExpertsPage } from '@/features/marketing/components/sections/trust/TrustExpertsPage';

export const metadata: Metadata = {
  title: {
    absolute: 'Our Expert Council | Medical & Psychology Reviewers | Infano Care',
  },
  description:
    'Meet the four specialists — gynaecologist, counselling psychologist, clinical nutritionist and soft-skills coach — who review Infano’s books and HerNext lessons.',
};

export default function ExpertsPage() {
  return <TrustExpertsPage />;
}
