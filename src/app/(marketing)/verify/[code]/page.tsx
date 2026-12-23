import { redirect } from 'next/navigation';

export default async function LegacyVerifyRedirect({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  redirect(`/verify/certificate/${encodeURIComponent(code)}`);
}
