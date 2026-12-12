'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const GigiChatWidget = dynamic(
  () => import('@/features/parent/components/GigiChatWidget').then((module) => module.GigiChatWidget),
  { ssr: false },
);

export function DeferredGigiChatWidget() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    // Keep the initial page interactive before loading the global chat bundle.
    const timer = window.setTimeout(() => setShouldLoad(true), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  return shouldLoad ? <GigiChatWidget /> : null;
}
