'use client';

import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { dashboardPathname } from '@/lib/dashboard-routes';
import { clearParentGrant } from '@/lib/parent-access';
import { useAuthStore } from '@/store/auth-store';
import { OnboardingService } from '@/services/onboarding.service';
import { ParentPinModal } from './ParentPinModal';

type Status = {
  mode: string;
  verified: boolean;
  granted: boolean;
  canWithdraw: boolean;
  hasParentPin: boolean;
  version: string;
  notices: Record<'en' | 'hi',Record<string,string>>;
};
const status = () => apiClient.get<Status>('/family/status');

export function MessageChoices() {
  const [data,setData] = useState<{version:string;choices:Record<string,boolean>}>();
  const [error,setError] = useState(false);
  const [busy,setBusy] = useState(false);
  useEffect(()=>{
    apiClient.get<NonNullable<typeof data>>('/family/preferences').then(setData).catch(()=>setError(true));
  },[]);
  async function change(channel:string,enabled:boolean) {
    if (!data || busy) return;
    setBusy(true);
    setError(false);
    try {
      await apiClient.patch('/family/preferences',{channel,enabled,version:data.version});
      setData({...data,choices:{...data.choices,[channel]:enabled}});
    } catch { setError(true); }
    finally { setBusy(false); }
  }
  const labels = {whatsappOrders:'Send order updates by WhatsApp.',whatsappMarketing:'Send offers by WhatsApp.',emailMarketing:'Send offers by email.'};
  return <section className="space-y-4">
    <h3 className="h-display text-xl">Optional messages</h3>
    {error && <p role="alert">Could not confirm preferences. Reload to retry.</p>}
    {data && Object.entries(labels).map(([key,label])=><label key={key} className="flex gap-3">
      <input type="checkbox" disabled={busy} checked={data.choices[key]} onChange={e=>change(key,e.target.checked)} />{label}
    </label>)}
  </section>;
}

export function DeletionStatus() {
  const [jobs,setJobs] = useState<Array<{id:string;status:string;createdAt:string}>>([]);
  const [error,setError] = useState(false);
  useEffect(()=>{
    let active = true;
    apiClient.get<{jobs:typeof jobs}>('/parent/deletions').then(data=>{
      if (active) setJobs(data.jobs);
    }).catch(()=>{if (active) setError(true);});
    return ()=>{active=false;};
  },[]);
  return <section className="space-y-2 text-sm">
    <h3 className="font-bold">Privacy requests</h3>
    {error && <p>Request status unavailable. Unlock Parent Space and reload.</p>}
    {jobs.map(job=><p key={job.id} className="break-words">
      {new Date(job.createdAt).toLocaleDateString()} ? {job.status==='complete'?'Deletion complete':'Profile removed. Cleanup pending.'} Reference {job.id}
    </p>)}
    <p>For access, correction, nomination or deletion, email <a className="underline" href="mailto:support@infano.care">support@infano.care</a>. Leave out private writing and identity documents.</p>
  </section>;
}

export function WithdrawConsent() {
  const client = useQueryClient();
  const [failed,setFailed] = useState(false);
  async function withdraw() {
    if (!confirm('Stop learning access and withdraw all family permissions? This does not delete existing records.')) return;
    try {
      await apiClient.delete('/family/consent');
      clearParentGrant();
      useAuthStore.getState().clearAuth();
      client.clear();
      location.replace('/login');
    } catch { setFailed(true); }
  }
  return <div className="space-y-3 text-sm">
    <p>Withdrawal stops access for all learners and cancels optional messages. Contact support@infano.care separately for deletion.</p>
    <button className="font-bold underline" onClick={withdraw}>Withdraw family consent</button>
    {failed && <p role="alert">Could not confirm withdrawal. Unlock Parent Space and retry.</p>}
  </div>;
}

export function FamilyConsent() {
  const userId = useAuthStore(s=>s.user?.id);
  const [data,setData] = useState<Status>();
  const [locale,setLocale] = useState<'en'|'hi'>('en');
  const [choices,setChoices] = useState<Record<string,boolean>>({});
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const [pin,setPin] = useState(false);
  const load = useCallback(async () => {
    try {
      const result = await status();
      setData(result);
      setPin(!(await OnboardingService.getParentAccess()).unlocked);
    } catch { setError('Unable to check access. Reload to retry.'); }
  },[]);
  useEffect(()=>{ void load(); },[load]);
  const hi = locale === 'hi';
  async function submit(proof?:string) {
    if (!data || busy) return;
    setBusy(true);
    setError('');
    try {
      if (proof) {
        await apiClient.post('/family/verify',{proof,locale});
        await load();
      } else {
        const values = Object.fromEntries(Object.keys(data.notices.en).map(k=>[k,!!choices[k]]));
        await apiClient.post('/onboarding/parent-consent',{...values,locale,version:data.version});
        location.replace('/onboarding');
      }
    } catch { setError(hi ? 'पुष्टि नहीं हुई। फिर कोशिश करें।' : 'Could not confirm. Please retry or reload.'); }
    finally { setBusy(false); }
  }
  return <section lang={locale} className="space-y-4 rounded-3xl bg-white p-6 text-sm shadow-sm">
    <h2 className="text-xl font-bold">{hi ? 'अभिभावक की सहमति' : 'Parent consent'}</h2>
    <button className="underline" onClick={()=>{setLocale(hi?'en':'hi');setChoices({});}}>{hi?'English':'हिन्दी'}</button>
    {error && <p role="alert">{error}</p>}
    {data && <>
      <ParentPinModal open={pin} userId={userId} onSuccess={()=>setPin(false)} onClose={()=>location.assign('/dashboard/picker')} />
      {Object.entries(data.notices[locale]).map(([key,label],i)=>
        <label key={key} className="flex items-start gap-3">
          <input type="checkbox" disabled={!data.verified || busy} checked={!!choices[key]}
            onChange={e=>setChoices({...choices,[key]:e.target.checked})} className="mt-1 size-4 shrink-0" />
          <span>{label} <b>{i<3 ? (hi?'अनिवार्य':'Required') : (hi?'वैकल्पिक':'Optional')}</b></span>
        </label>)}
      <p><a className="underline" href="/legal#privacy">Privacy policy</a> · <a className="underline" href="/legal#terms">Terms</a></p>
      {data.verified ?
        <button className="btn disabled:opacity-50" disabled={busy || !choices.service || !choices.guardian || !choices.child} onClick={()=>submit()}>{hi?'सहमति दें और आगे बढ़ें':'Agree and continue'}</button>
        : data.mode === 'local-test' ? <div className="space-y-3">
          <p>Local simulation only. Use synthetic accounts.</p>
          <button disabled={busy} className="btn" onClick={()=>submit('simulate-pass')}>Simulate verified adult</button>
          <button disabled={busy} className="ml-3 underline" onClick={()=>submit('simulate-fail')}>Simulate failure</button>
        </div> : <p role="status">{hi?'वयस्क सत्यापन अभी उपलब्ध नहीं है।':'Adult verification is currently unavailable.'}</p>}
      {data.canWithdraw && <WithdrawConsent />}
      {!pin && data.hasParentPin && <DeletionStatus />}
    </>}
    <a className="block underline" href="/dashboard/parent/orders">Orders</a>
    <a className="block underline" href="/dashboard/parent/help">Help</a>
  </section>;
}

export function FamilyGate({children}:{children:ReactNode}) {
  const path = dashboardPathname(usePathname());
  const her = useSearchParams().get('space') === 'her';
  const {user,activeProfile,selectedLearnerId} = useAuthStore();
  if (!['PARENT','GUARDIAN'].includes(user?.role ?? '') ||
      /^\/dashboard\/(orders|parent\/(orders|track|help|shop|sessions))(\/|$)/.test(path)) return children;
  const learner = /^\/dashboard\/(journey|reading-space|badges|diary|journal|meet-gigi|courses)(\/|$)/.test(path) ||
    (path === '/dashboard' && (her || activeProfile?.type === 'DAUGHTER'));
  if (learner && !selectedLearnerId) return <a href="/dashboard/picker">Choose a learner</a>;
  const id = learner ? selectedLearnerId : null;
  return <Access key={user?.id+':'+(id ?? 'family')} id={id}>{children}</Access>;
}

function Access({id,children}:{id:string|null;children:ReactNode}) {
  const userId = useAuthStore(s=>s.user?.id);
  const client = useQueryClient();
  const [state,setState] = useState<'loading'|'pin'|'ready'|'blocked'>('loading');
  const [attempt,retry] = useState(0);
  useEffect(()=>{
    let live = true;
    let pending = false;
    async function check() {
      if (pending) return;
      pending = true;
      try {
        const data = await status();
        if (!live) return;
        if (!data.granted) throw new Error();
        if (id) {
          const response = await apiClient.post<{unlocked?:boolean;needsPin?:boolean}>('/family/enter',{learnerId:id});
          if (!live) return;
          if (response.needsPin) { setState('pin'); return; }
          if (!response.unlocked) throw new Error();
          clearParentGrant();
        }
        setState('ready');
      } catch {
        if (live) { setState('blocked'); client.clear(); }
      } finally { pending = false; }
    }
    void check();
    const lock = () => { if (id) {setState('pin');client.clear();} };
    const onShow = (event:PageTransitionEvent) => { if (event.persisted) location.reload(); };
    window.addEventListener('pageshow',onShow);
    window.addEventListener('learner-locked',lock);
    window.addEventListener('focus',check);
    const timer = setInterval(check,30000);
    return ()=>{
      live=false;
      clearInterval(timer);
      window.removeEventListener('focus',check);
      window.removeEventListener('learner-locked',lock);
      window.removeEventListener('pageshow',onShow);
      void client.cancelQueries();
      client.clear();
    };
  },[client,id,attempt]);
  if (state==='ready') return children;
  if (state==='pin') return <ParentPinModal open userId={userId} onSuccess={()=>retry(n=>n+1)} onClose={()=>location.replace('/dashboard/picker')} />;
  if (state==='blocked') return <main className="mx-auto max-w-lg space-y-5 p-8">
    <h1 className="text-xl font-bold">Family access needs confirmation</h1>
    <Link className="btn" href="/onboarding">Review verification and consent</Link>
    <a className="block underline" href="/dashboard/parent/orders">View orders</a>
    <a className="block underline" href="/dashboard/parent/help">Get help</a>
  </main>;
  return (
    <div
      role="status"
      aria-label="Loading"
      className="min-h-screen flex items-center justify-center bg-[#FFFAF7]"
    >
      <Loader2 className="h-7 w-7 animate-spin text-[#C2456A]" />
      <span className="sr-only">Checking family access…</span>
    </div>
  );
}
