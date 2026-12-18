'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TransactionsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/orders?tab=transactions');
  }, [router]);

  return null;
}
