import { notFound } from 'next/navigation';
import { getParentView } from '@/lib/dashboard-routes';
import ParentDashboardPage from '../page';

export default async function ParentSectionPage({ params }: { params: Promise<{ section: string[] }> }) {
  const { section } = await params;
  if (!getParentView('/dashboard/parent/' + section.map(encodeURIComponent).join('/'))) notFound();

  return <ParentDashboardPage />;
}
