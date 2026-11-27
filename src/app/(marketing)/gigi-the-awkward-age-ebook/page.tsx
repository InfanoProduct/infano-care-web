import type { Metadata } from 'next';
import { AwkwardAgeEbookPage } from '@/features/marketing/components/sections/awkward-age-ebook/AwkwardAgeEbookPage';

export const metadata: Metadata = {
  title: {
    absolute: 'The Awkward Age eBook | Interactive Puberty Guide | Infano Care',
  },
  description:
    'The Awkward Age, made interactive. She reads Gigi’s story, then busts myths, sorts, checks in with her feelings and makes choices, right on the screen.',
  openGraph: {
    title: 'The Awkward Age eBook | Interactive Puberty Guide | Infano Care',
    description:
      'The Awkward Age, made interactive. She reads Gigi’s story, then busts myths, sorts, checks in with her feelings and makes choices, right on the screen.',
    url: 'https://infano.care/gigi-the-awkward-age-ebook',
  },
};

export default function TheAwkwardAgeEbookRoute() {
  return <AwkwardAgeEbookPage />;
}
