'use client';

import { useEffect } from 'react';
import { cleanLegacyStorage } from './privacy';

export function LegacyPrivacyCleanup() {
  useEffect(() => {
    try {
      cleanLegacyStorage(window.localStorage);
    } catch {
      // Storage can be unavailable in restricted browsing contexts.
    }
  }, []);
  return null;
}
