import { Metadata } from 'next';
import { TrustAboutPage } from '@/features/marketing/components/sections/trust/TrustAboutPage';

export const metadata: Metadata = {
  title: {
    absolute: 'About Us | Our Mission & Experts | Infano Care',
  },
  description: "Learn about Infano Care's journey, our mission to transform adolescent female healthcare and education in India, and the expert medical council guiding our puberty programs.",
  openGraph: {
    title: 'About Us | Our Mission & Experts | Infano Care',
    description: "Learn about Infano Care's journey, our mission to transform adolescent female healthcare and education in India, and the expert medical council guiding our puberty programs.",
    url: 'https://infano.care/about',
    images: [
      {
        url: '/og-images/about-og.png',
        width: 1200,
        height: 630,
        alt: 'About Infano Care',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Us | Our Mission & Experts | Infano Care',
    description: "Learn about Infano Care's journey, our mission to transform adolescent female healthcare and education in India, and the expert medical council guiding our puberty programs.",
    images: ['/og-images/about-og.png'],
  },
};

export default function AboutPage() {
  return <TrustAboutPage />;
}
