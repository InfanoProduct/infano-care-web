'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import {
  clearConversionMarkers, lifetime, marketingPage, parentAudience,
  parseChoices, preferenceKey, trackMarketing, type Choices,
} from '@/lib/marketing-events';
import { startMarketing } from '@/lib/marketing-transport';

const enabled = process.env.NODE_ENV === 'production' || process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true';
const none = { analytics: false, ads: false };
const button = 'rounded-xl border border-[#6b4877] px-3 py-2 text-sm font-semibold text-[#543060] hover:bg-[#f6effa] focus-visible:outline-2 cursor-pointer';

function readChoices() {
  try { return parseChoices(localStorage.getItem(preferenceKey)); }
  catch { return null; }
}

function eligible() {
  const { user, activeProfile } = useAuthStore.getState();
  return parentAudience(user?.role, activeProfile?.type) && marketingPage(window.location.pathname);
}

export function Analytics() {
  const path = usePathname();
  const role = useAuthStore(s => s.user?.role);
  const profile = useAuthStore(s => s.activeProfile?.type);
  if (!enabled || !path || !marketingPage(path) || !parentAudience(role, profile)) return null;
  return <Consent path={path} />;
}

function Consent({ path }: { path: string }) {
  const [saved, setSaved] = useState<ReturnType<typeof parseChoices>>();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState(false);
  const [draft, setDraft] = useState<Choices>(none);

  useEffect(() => {
    const refresh = () => {
      const next = readChoices();
      setSaved(next);
      setDraft(next ?? none);
      setEditing(false);
      clearConversionMarkers(!next || (!next.ads && !next.analytics));
    };
    const sync = (event: StorageEvent) => {
      if (event.key === preferenceKey || event.key === null) refresh();
    };
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) refresh();
    };
    refresh();
    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', restore);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', restore);
    };
  }, []);

  useEffect(() => {
    if (!saved) return;
    const expiry = window.setInterval(() => {
      if (Date.now() >= saved.at + lifetime) {
        clearConversionMarkers(true);
        setSaved(null);
        setDraft(none);
      }
    }, 60000);
    return () => window.clearInterval(expiry);
  }, [saved]);

  useEffect(() => {
    if (!saved || (!saved.analytics && !saved.ads)) return;
    const allowed = () => {
      const current = readChoices();
      return !!eligible() && current !== null && current.at === saved.at &&
        current.analytics === saved.analytics && current.ads === saved.ads;
    };
    if (!allowed()) return;
    let stop: () => void;
    try { stop = startMarketing(saved, allowed); }
    catch { return; }
    window.addEventListener('pagehide', stop);
    return () => {
      window.removeEventListener('pagehide', stop);
      stop();
    };
  }, [saved]);

  useEffect(() => {
    if (!saved || (!saved.analytics && !saved.ads)) return;
    const page = marketingPage(path);
    trackMarketing('page_view');
    if (page === 'product') trackMarketing('view_item');
    if (page === 'checkout') trackMarketing('begin_checkout');
  }, [path, saved]);

  function choose({ analytics, ads }: Choices) {
    const choice = { version: 1, analytics, ads, at: Date.now() };
    try {
      localStorage.setItem(preferenceKey, JSON.stringify(choice));
      if (!analytics && !ads) clearConversionMarkers(true);
      setSaved(choice);
      setDraft(choice);
      setEditing(false);
      setError(false);
    } catch {
      try { localStorage.removeItem(preferenceKey); } catch { /* Blocked storage. */ }
      setSaved(null);
      setError(true);
    }
  }

  if (saved === undefined) return null;
  if (saved && !editing) return (
    <button type="button" onClick={() => setEditing(true)}
      className="fixed left-3 bottom-3 z-[70] rounded-full bg-white text-xs font-semibold px-3 py-2 shadow-md border border-[#e3d4e6] text-[#543060] cursor-pointer">
      Cookie settings
    </button>
  );

  return (
    <section aria-label="Cookie preferences" aria-live="polite"
      className="fixed inset-x-3 bottom-3 z-[80] mx-auto max-w-2xl max-h-[85dvh] overflow-auto rounded-2xl border border-[#e3d4e6] bg-white p-5 shadow-xl text-[#392542]">
      <h2 className="text-lg font-bold">Your privacy choices</h2>
      <p className="my-2 text-sm leading-relaxed">
        Essential storage keeps your cart and sign-in working. With your permission,
        we use Mixpanel, Google and Meta to measure shopping and advertising on parent pages. You can change
        your choices anytime. <a className="underline" href="/legal#privacy">Privacy policy</a>
      </p>
      {editing && (
        <fieldset className="grid gap-3 my-4 text-sm">
          <legend className="sr-only">Optional purposes</legend>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={draft.analytics}
              onChange={e => setDraft({ ...draft, analytics: e.target.checked })} />
            <span><strong>Analytics</strong> — Mixpanel measures page visits, cart actions and purchases.</span>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={draft.ads}
              onChange={e => setDraft({ ...draft, ads: e.target.checked })} />
            <span><strong>Advertising</strong> — Meta measures ads and conversions.</span>
          </label>
          <p>Choosing both also enables Google Tag Manager for Google Analytics and advertising.
            We remember your choices on this browser for 180 days.</p>
        </fieldset>
      )}
      {error && <p role="alert">We couldn’t save your choice. Optional tracking is off.</p>}
      <div className="grid gap-2 sm:grid-cols-3">
        <button className={button} type="button" onClick={() => choose({ analytics: true, ads: true })}>Accept all</button>
        <button className={button} type="button" onClick={() => choose(none)}>Reject all</button>
        {editing
          ? <button className={button} type="button" onClick={() => choose(draft)}>Save preferences</button>
          : <button className={button} type="button" onClick={() => setEditing(true)}>Manage preferences</button>}
      </div>
    </section>
  );
}
