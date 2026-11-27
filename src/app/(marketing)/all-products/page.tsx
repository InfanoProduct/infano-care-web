import type { Metadata } from 'next';
import { AllProductsLandingPage } from '@/features/marketing/components/sections/all-products/AllProductsLandingPage';

export const metadata: Metadata = {
  title: {
    absolute: 'All Products | Books, eBooks & Courses | Infano Care',
  },
  description:
    'A book to hold, an eBook to tap through, a course to play. Pick the format that fits her, or put them together and save.',
  openGraph: {
    title: 'All Products | Books, eBooks & Courses | Infano Care',
    description:
      'A book to hold, an eBook to tap through, a course to play. Pick the format that fits her, or put them together and save.',
    url: 'https://infano.care/all-products',
  },
};

export default function AllProductsPage() {
  return <AllProductsLandingPage />;
}
