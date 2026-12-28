import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Baloo_2, Noto_Sans, Caveat } from 'next/font/google';
import { SurveyEngine } from '@/features/survey/SurveyEngine';
import { PARENT_PULSE_FALLBACK } from '@/features/survey/parent-pulse-fallback';
import type { PublicSurvey } from '@/services/survey.service';

const baloo = Baloo_2({ subsets: ['latin'], weight: ['700', '800'], variable: '--font-baloo' });
const noto = Noto_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-noto' });
const caveat = Caveat({ subsets: ['latin'], weight: ['700'], variable: '--font-caveat' });

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4005/api';

async function fetchPublicSurvey(slug: string): Promise<PublicSurvey | null> {
  try {
    const res = await fetch(`${API_BASE}/surveys/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (res.ok) return res.json();
  } catch {
    // Fall back below for parent-pulse
  }
  return slug === 'parent-pulse' ? PARENT_PULSE_FALLBACK : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const survey = await fetchPublicSurvey(slug);
  const title = survey ? `${survey.title} | Infano.care` : 'The Parent Pulse Survey | Infano.care';
  const description =
    survey?.subtitle ||
    'Growing up is awkward. This 4-minute anonymous parent survey isn’t. Share your perspective and unlock a free gift.';

  return {
    title,
    description,
    alternates: { canonical: `/survey/${slug}` },
    openGraph: {
      title,
      description,
      type: 'website',
      url: `https://infano.care/survey/${slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function PublicSurveyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const survey = await fetchPublicSurvey(slug);
  if (!survey) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: survey.title,
    description: survey.subtitle || 'Anonymous 4-minute parent research survey by Infano Care.',
    url: `https://infano.care/survey/${survey.slug}`,
    publisher: {
      '@type': 'Organization',
      name: 'Infano Care',
      url: 'https://infano.care',
    },
  };

  return (
    <div className={`${baloo.variable} ${noto.variable} ${caveat.variable}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading survey…</div>}>
        <SurveyEngine survey={survey} />
      </Suspense>
    </div>
  );
}
