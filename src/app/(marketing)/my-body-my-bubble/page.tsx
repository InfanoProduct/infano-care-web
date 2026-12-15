import type { Metadata } from 'next';
import { MbbPromoPage } from '@/features/marketing/components/sections/my-body-my-bubble/MbbPromoPage';

export const metadata: Metadata = {
  title: {
    absolute: 'My Body, My Bubble eBook | Interactive Body-Safety Story | Infano Care',
  },
  description:
    'A read-aloud adventure where Tara, Bubbli and Jugnu teach body safety in words a 6-year-old understands, with 20+ interactive games.',
  openGraph: {
    title: 'My Body, My Bubble eBook | Interactive Body-Safety Story | Infano Care',
    description:
      'A read-aloud adventure where Tara, Bubbli and Jugnu teach body safety in words a 6-year-old understands, with 20+ interactive games.',
    url: 'https://infano.care/my-body-my-bubble',
  },
};

export default function MyBodyMyBubblePromoRoute() {
  return <MbbPromoPage />;
}
