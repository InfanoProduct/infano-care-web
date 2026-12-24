import { redirect } from 'next/navigation';

export default function LegacyStoreTrackRedirect() {
  redirect('/dashboard/parent/orders');
}
