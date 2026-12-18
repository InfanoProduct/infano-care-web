'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NewsletterRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/support?tab=NEWSLETTER');
  }, [router]);

  return null;
}
