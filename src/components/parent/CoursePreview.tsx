'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { bestPriceFor, inr, PRODUCTS } from '@/lib/catalog';
import { LESSONS, WORLDS } from '@/lib/course';
import { useFamily } from '@/components/shell/family-context';
import { ModuleHeader, Page } from '@/components/shell/ModuleHeader';
import { Cover, GigiFace, Icon, ICONS } from '@/components/ui/primitives';

type Stage = 'idle' | 'playing' | 'done';

/** PV1 course overview + PV2 free preview with paywall at the end. Shown only until the course is bought. */
export function CoursePreview() {
  const f = useFamily();
  const watch = useSearchParams().get('view') === 'watch';
  const [stage, setStage] = useState<Stage>('idle');
  useEffect(() => { if (stage !== 'playing') return; const t = window.setTimeout(() => setStage('done'), 6000); return () => window.clearTimeout(t); }, [stage]);
  const best = bestPriceFor('course', f.owned, f.kid.ageBand);
  const tabs = [{ href: '/dashboard/parent/course-preview', label: 'PV1 · Course overview', current: !watch }, { href: '/dashboard/parent/course-preview?view=watch', label: 'PV2 · Watch the free preview', current: watch }];

  return (
    <>
      <ModuleHeader code="PV1 · PV2" title="Course preview" tabs={tabs} />
      <Page>
        {f.has('course') && <div className="rounded-2xl bg-mint-light p-4 font-bold text-mint-ink">The course is unlocked. All 15 lessons are in {f.kid.name}’s journey.</div>}
        {!f.has('course') && !watch && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-plum px-5 py-4 text-white">
            <span className="flex items-center gap-3"><GigiFace size={44} /><strong>Lesson 1.1 is free to watch. The other 14 unlock with the course.</strong></span>
            <Link href="/dashboard/parent/course-preview?view=watch" className="inline-flex min-h-[46px] items-center rounded-full bg-white px-5 font-extrabold text-plum">Watch the free preview</Link>
          </div>
        )}
        {!f.has('course') && watch && (
          <div className="mx-auto w-full max-w-[980px] overflow-hidden rounded-[26px] border-[5px] border-sky bg-plum-night text-white">
            <div className="relative grid aspect-video w-full place-items-center bg-[radial-gradient(circle_at_30%_30%,#4A3570,#1C1326)]">
              {stage === 'idle' && <Cover src="/img/lesson-1-1.webp" className="absolute inset-0" />}
              <span className="absolute left-3 top-3 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold">FREE PREVIEW · 1.1 The Menstrual Cycle</span>
              {stage === 'idle' && (
                <button type="button" onClick={() => setStage('playing')} aria-label="Play the free preview" className="relative grid h-[84px] w-[84px] place-items-center rounded-full bg-white shadow-[0_0_0_12px_rgba(255,255,255,.14)]"><Icon d={ICONS.play} size={32} stroke="#C2456A" /></button>
              )}
              {stage === 'playing' && (
                <div className="flex flex-col items-center gap-3 p-5 text-center"><GigiFace size={96} className="animate-bob border-4" /><strong className="text-lg">“A period is your body’s monthly reset. Let’s see why it happens.”</strong><span className="text-sm text-lav">Hinglish with English captions</span></div>
              )}
              {stage === 'done' && (
                <div className="absolute inset-0 flex animate-pop flex-col items-center justify-center gap-3 bg-plum-night/90 p-5 text-center">
                  <span className="eyebrow text-rose-soft">That’s the end of the free preview</span>
                  <strong className="max-w-xl text-2xl leading-tight lg:text-3xl">Unlock all 15 lessons for {f.kid.name}</strong>
                  <span className="max-w-lg text-sm text-lav">4 worlds, games after every video, badges and her private reflections. Lifetime access in her space.</span>
                  <div className="flex max-w-2xl flex-wrap justify-center gap-1.5">
                    {['1.2 Menstruation & puberty', '1.3 Flow & irregularities', 'World 2 · Care Cove', 'World 3 · Comfort Hills', 'World 4 · Brave Heart Valley'].map((l) => (
                      <span key={l} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-bold"><Icon d={ICONS.lock} size={11} width={2.6} />{l}</span>
                    ))}
                  </div>
                  <div className="mt-1 flex flex-wrap justify-center gap-2.5">
                    <button type="button" className="btn" onClick={() => { setStage('idle'); f.openPurchase(best.viaBundle?.id || 'course'); }}>Unlock all 15 lessons · {inr(best.pay)}</button>
                    <button type="button" onClick={() => setStage('playing')} className="min-h-[52px] rounded-full border-2 border-white/60 px-5 font-bold">Watch again</button>
                  </div>
                  <span className="text-xs text-lav">{best.viaBundle ? 'Your earlier purchase is credited. ' : ''}Pay here with Razorpay. No checkout page.</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 px-4 py-3">
              <span className="min-w-[72px] text-xs font-bold tabular-nums">{stage === 'done' ? '2:00 / 2:00' : stage === 'playing' ? 'Playing…' : '0:00 / 2:00'}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20"><div className={`h-full rounded-full bg-rose-soft ${stage === 'playing' ? 'animate-pvbar' : ''}`} style={{ width: stage === 'done' ? '100%' : '0%' }} /></div>
              {stage === 'playing' && <button type="button" onClick={() => setStage('done')} className="min-h-[40px] rounded-full border-[1.5px] border-white/50 px-3.5 text-sm font-bold">Skip to end</button>}
            </div>
          </div>
        )}
        {!watch && (
          <div className="grid gap-4 md:grid-cols-2">
            {WORLDS.map((w) => (
              <section key={w.n} className="overflow-hidden rounded-[24px] border border-line bg-white">
                <div className="flex items-center justify-between px-4 py-3" style={{ background: w.bg }}><strong className="font-display text-lg">{w.n} · {w.name}</strong><span className="text-xs font-extrabold" style={{ color: w.ink }}>{LESSONS.filter((l) => l.world === w.n).length} lessons</span></div>
                <ul className="flex flex-col p-2">
                  {LESSONS.filter((l) => l.world === w.n).map((l) => (
                    <li key={l.id} className="flex min-h-[48px] items-center gap-3 px-2">
                      <span className="grid h-9 w-9 place-items-center rounded-full text-xs font-extrabold text-white" style={{ background: w.color }}>{l.id}</span>
                      <span className="flex-1"><strong className="block text-sm">{l.title}</strong><span className="text-xs text-muted2">{l.activity}</span></span>
                      {l.id === '1.1' ? <Link href="/dashboard/parent/course-preview?view=watch" className="chip bg-rose-blush text-rose-deep">FREE · Watch</Link> : !f.has('course') && <Icon d={ICONS.lock} size={16} className="text-muted2" />}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
        <p className="text-center text-sm text-muted2">{PRODUCTS.course.sub}</p>
      </Page>
    </>
  );
}
