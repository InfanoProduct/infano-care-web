import PublicSurveyPage, { generateMetadata as generateSurveyMetadata } from '../survey/[slug]/page';

export async function generateMetadata() {
  return generateSurveyMetadata({ params: Promise.resolve({ slug: 'parent-pulse' }) });
}

export default async function PulseAliasPage() {
  return PublicSurveyPage({ params: Promise.resolve({ slug: 'parent-pulse' }) });
}
