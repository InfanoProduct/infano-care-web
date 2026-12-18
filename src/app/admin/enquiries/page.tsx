'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function EnquiriesRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/support?tab=LANDING_ENQUIRY');
  }, [router]);

  return null;
}
