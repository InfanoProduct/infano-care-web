'use client';
/*
 * <MyBodyMyBubble /> · the full interactive eBook as one React client component.
 * It covers the whole screen (like a reader app), keeps the reader's progress in localStorage,
 * and cleans up its audio, microphone and timers when it unmounts.
 */
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { mountBook } from './engine';
import type { MyBodyMyBubbleProps } from './types';
import './book.css';

const FONTS = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap';

function ensureFonts() {
  if (document.querySelector('link[data-mbmb-fonts]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = FONTS; l.dataset.mbmbFonts = '';
  document.head.appendChild(l);
}

export default function MyBodyMyBubble({
  assetBase = '/my-body-my-bubble/',
  storageKey,
  loadFonts = true,
  className = '',
  exitHref,
  initialState,
  onStateChange,
}: MyBodyMyBubbleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const initialStateRef = useRef(initialState);
  const onStateChangeRef = useRef(onStateChange);
  initialStateRef.current = initialState;
  onStateChangeRef.current = onStateChange;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (loadFonts) ensureFonts();
    // the page behind the book should not scroll or bounce while reading
    const html = document.documentElement, prev = html.style.overflow;
    html.style.overflow = 'hidden';
    const unmount = mountBook({
      root: el,
      assetBase,
      storageKey,
      initialState: initialStateRef.current,
      onStateChange: (nextState) => onStateChangeRef.current?.(nextState),
    });
    return () => { unmount(); html.style.overflow = prev; };
  }, [assetBase, storageKey, loadFonts]);

  return (
    <div className={`fixed inset-0 z-[60] overflow-hidden ${className}`}>
      <div
        ref={ref}
        className="mbmb-root h-full w-full overflow-hidden"
        aria-label="My Body, My Bubble, an interactive story"
      />
      {exitHref && (
        <Link
          href={exitHref}
          aria-label="Back to Reading Space"
          className="fixed bottom-4 left-4 z-[70] inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white/95 px-3.5 text-xs font-extrabold text-[#3D2C4A] shadow-md backdrop-blur transition hover:bg-white"
        >
          <ArrowLeft size={14} />
          <span>Reading Space</span>
        </Link>
      )}
    </div>
  );
}
