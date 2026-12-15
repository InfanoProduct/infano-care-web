'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useFamily } from '@/components/shell/family-context';
import { Cover, GigiFace, Icon, ICONS } from '@/components/ui/primitives';
import { Avatar, BGS, DEFAULT_LOOK, HAIR, PRESETS, SCARVES, SKINS, STYLES, TOPS, type Look } from './Avatar';

const PAGE_BG = ['#FDEFF0', '#D4EFE4', '#FFF8E8', '#F1ECFA'];
const POTS = [['#F4A3B4', 'Pink pot'], ['#A992D6', 'Lavender pot'], ['#7FC3A3', 'Mint pot'], ['#F0AF7E', 'Peach pot'], ['#8EBFE0', 'Sky pot']] as const;
type Tab = 'hair' | 'face' | 'colour' | 'extras';
const EXTRAS: [keyof Look, string][] = [['glasses', 'Glasses'], ['clip', 'Flower clip'], ['band', 'Headband'], ['earrings', 'Earrings'], ['bindi', 'Bindi'], ['freck', 'Freckles']];

function Option({ on, label, onClick, children }: { on: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} aria-label={label}
      className={`flex flex-col items-center gap-1 rounded-[22px] bg-white p-2 text-xs font-bold ${on ? 'ring-4 ring-ink' : 'ring-1 ring-[#EADFE7]'}`}>{children}<span>{label}</span></button>
  );
}
function Swatch({ c, on, label, onClick, square }: { c: string; on: boolean; label: string; onClick: () => void; square?: boolean }) {
  return <button type="button" onClick={onClick} aria-pressed={on} aria-label={label} className={`h-12 w-12 border-4 ${square ? 'rounded-2xl' : 'rounded-full'} ${on ? 'border-ink' : 'border-white'}`} style={{ background: c }} />;
}

/** L1 Meet Gigi: hello, Bloom Garden, Pick your look (avatar builder), plant the first seed. Two columns on tablet/desktop. */
export function MeetGigi() {
  const f = useFamily();
  const [i, setI] = useState(0);
  const [tab, setTab] = useState<Tab>('hair');
  const [pot, setPot] = useState(0);
  const [planted, setPlanted] = useState(false);
  const L = f.look;
  const set = (o: Partial<Look>) => f.setLook({ ...L, ...o });
  const hij = L.style === 'hijab';
  const r = (n: number) => Math.floor(Math.random() * n);
  const surprise = () => f.setLook({ style: STYLES[r(8)][0], skin: r(8), hair: r(6), scarf: r(6), top: r(6), bg: r(6), glasses: r(3) === 0, band: r(4) === 0, clip: r(3) === 0, earrings: r(3) === 0, bindi: r(5) === 0, freck: r(4) === 0 });

  const vis = 'flex flex-col items-center justify-center gap-3 lg:min-h-[520px] lg:rounded-[40px] lg:bg-white/55 lg:p-9';
  return (
    <div className="flex min-h-[760px] flex-col gap-5 rounded-[32px] p-5 transition-colors lg:p-10" style={{ background: PAGE_BG[i] }}>
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5" aria-label={`Step ${i + 1} of 4`}>{[0, 1, 2, 3].map((k) => <span key={k} className="h-2 rounded-full transition-all" style={{ width: k === i ? 26 : 8, background: k === i ? '#3D2C4A' : k < i ? '#8A7896' : '#D9CFE0' }} />)}</div>
        <span className="text-[13px] font-bold text-muted2">Step {i + 1} of 4</span>
      </div>

      <div key={i} className="grid flex-1 animate-pop items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
        {i === 0 && (<>
          <div className={vis}><span className="h-[250px] w-[220px] animate-bob overflow-hidden rounded-[36px] border-[6px] border-white shadow-soft lg:h-[400px] lg:w-[340px]"><Cover src="/img/gigi-full.webp" alt="Gigi waving hello" style={{ objectPosition: '50% 18%' }} /></span></div>
          <div className="flex flex-col items-center gap-3.5 text-center lg:items-start lg:text-left">
            <span className="eyebrow text-rose-deep">Say hello</span>
            <div className="max-w-[460px] rounded-[6px_24px_24px_24px] bg-white px-5 py-4 shadow-card">
              <p className="font-display text-[22px] font-semibold leading-snug">“Hi {f.kid.name}! Main hoon Gigi. Is poore safar mein main tumhare saath rahungi.”</p>
              <p className="mt-1.5 text-sm text-muted2">Hi {f.kid.name}! I’m Gigi. I’ll be with you on this whole journey.</p>
            </div>
          </div>
        </>)}
        {i === 1 && (<>
          <div className={vis}>
            <svg viewBox="0 0 346 220" className="w-full max-w-[520px]" role="img" aria-label="An empty garden with 15 soft soil plots">
              <rect width="346" height="220" rx="28" fill="#fff" opacity=".55" /><path d="M0 120 C 90 96, 190 136, 346 108 V192 a28 28 0 0 1-28 28 H28 a28 28 0 0 1-28-28z" fill="#A8D8BE" />
              <g fill="#8FC7A8">{[[40, 140], [85, 146], [130, 150], [175, 146], [220, 140], [265, 134], [310, 130], [62, 178], [107, 182], [152, 184], [197, 182], [242, 178], [287, 172], [130, 204], [220, 204]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="14" ry="6" />)}</g>
              <path d="M290 40a22 22 0 1 0 18 32 18 18 0 1 1-18-32z" fill="#FFF4C7" />
            </svg>
            <span className="flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-bold"><GigiFace size={36} />15 plots, one for every lesson</span>
          </div>
          <div className="flex flex-col items-center gap-3.5 text-center lg:items-start lg:text-left">
            <h1 className="h-display text-[30px] lg:text-[44px]">This is your Bloom Garden</h1>
            <p className="text-[17px] text-[#3F5E50]">Every lesson, chapter and story you finish plants a new flower. Petals you earn buy swings, lanterns and more.</p>
          </div>
        </>)}
        {i === 2 && (<>
          <div className={vis}>
            <span className="h-[180px] w-[180px] overflow-hidden rounded-full shadow-[0_0_0_8px_#fff,0_24px_40px_rgba(61,44,74,.18)] lg:h-[280px] lg:w-[280px]"><Avatar look={L} size="100%" /></span>
            <strong className="font-display text-[26px]">{f.kid.name}</strong>
            <div className="flex flex-wrap justify-center gap-2"><button type="button" onClick={surprise} className="min-h-[46px] rounded-full bg-ink px-5 font-bold text-white">Surprise me</button><span className="inline-flex min-h-[46px] items-center rounded-full bg-white px-3.5 text-[13px] font-bold text-muted">You can change this any time</span></div>
          </div>
          <div className="flex min-w-0 flex-col gap-3.5">
            <h1 className="h-display text-center text-[30px] lg:text-left lg:text-[44px]">Pick your look</h1>
            <span className="eyebrow text-rose-deep">Gigi’s picks</span>
            <div className="flex gap-2.5 overflow-x-auto pb-2 lg:grid lg:grid-cols-8 lg:overflow-visible">
              {PRESETS.map(([name, look]) => { const on = JSON.stringify(look) === JSON.stringify(L); return (
                <button key={name} type="button" onClick={() => f.setLook(look)} aria-pressed={on} aria-label={name} className="flex flex-none flex-col items-center gap-1 text-xs font-bold">
                  <span className={`h-[68px] w-[68px] overflow-hidden rounded-full ${on ? 'ring-4 ring-ink' : 'ring-[3px] ring-white'}`}><Avatar look={look} size="100%" /></span>{name}
                </button>); })}
            </div>
            <div role="tablist" className="flex gap-1 rounded-full bg-white p-1">
              {([['hair', 'Hair'], ['face', 'Face'], ['colour', 'Colours'], ['extras', 'Extras']] as const).map(([k, t]) => (
                <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-[44px] flex-1 rounded-full text-sm font-bold ${tab === k ? 'bg-ink text-white' : ''}`}>{t}</button>
              ))}
            </div>
            {tab === 'hair' && (<>
              <div className="grid grid-cols-4 gap-2.5 lg:gap-3.5">{STYLES.map(([k, label]) => <Option key={k} on={L.style === k} label={label} onClick={() => set({ style: k })}><span className="aspect-square w-full max-w-[92px]"><Avatar look={{ ...L, style: k }} size="100%" /></span></Option>)}</div>
              <span className="text-sm font-bold">{hij ? 'Hijab colour' : 'Hair colour'}</span>
              <div className="flex flex-wrap gap-2.5">{(hij ? SCARVES : HAIR).map(([c, label], k) => <Swatch key={c} c={c} label={label} on={(hij ? L.scarf : L.hair) === k} onClick={() => set(hij ? { scarf: k } : { hair: k })} />)}</div>
            </>)}
            {tab === 'face' && <div className="grid grid-cols-4 gap-2.5 lg:gap-3.5">{SKINS.map((s, k) => <Option key={s[3]} on={L.skin === k} label={s[3]} onClick={() => set({ skin: k })}><span className="aspect-square w-full max-w-[92px]"><Avatar look={{ ...L, skin: k }} size="100%" /></span></Option>)}</div>}
            {tab === 'colour' && (<div className="flex flex-col gap-3.5">
              <span className="text-sm font-bold">My top</span><div className="flex flex-wrap gap-2.5">{TOPS.map(([c, label], k) => <Swatch key={c} c={c} label={label} square on={L.top === k} onClick={() => set({ top: k })} />)}</div>
              <span className="text-sm font-bold">My background</span><div className="flex flex-wrap gap-2.5">{BGS.map(([c, label], k) => <Swatch key={c} c={c} label={label} on={L.bg === k} onClick={() => set({ bg: k })} />)}</div>
            </div>)}
            {tab === 'extras' && (<>
              <div className="grid grid-cols-3 gap-2.5 lg:grid-cols-6">{EXTRAS.map(([k, label]) => <Option key={k} on={!!L[k]} label={(L[k] ? '✓ ' : '') + label} onClick={() => set({ [k]: !L[k] } as Partial<Look>)}><span className="aspect-square w-full max-w-[92px]"><Avatar look={{ ...L, [k]: true }} size="100%" /></span></Option>)}</div>
              <span className="text-[13px] text-muted">Tap to add or take off. More looks are in the garden shop for petals.</span>
            </>)}
          </div>
        </>)}
        {i === 3 && (<>
          <div className={vis}>
            <button
              type="button"
              onClick={() => {
                if (!planted) {
                  setPlanted(true);
                  f.recordEvent('onboarding.seed_planted', { pot }).catch(() => {});
                  f.say('Badge unlocked: Seedling');
                }
              }}
              aria-label="Tap the soil to plant your seed"
            >
              <svg width="260" height="260" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="78" fill="#fff" opacity=".6" />
                {planted && <g className="origin-bottom animate-pop"><path d="M80 112 V 66" stroke="#5FA27F" strokeWidth="5" strokeLinecap="round" /><path d="M80 82 C 64 76, 56 62, 62 52 C 72 58, 78 70, 80 82z" fill="#7FB89A" /><path d="M80 74 C 96 68, 104 54, 98 44 C 88 50, 82 62, 80 74z" fill="#A8D8BE" /><circle cx="80" cy="60" r="7" fill={POTS[pot][0]} /></g>}
                <path d="M44 108 h72 l-8 40 h-56 z" fill={POTS[pot][0]} /><rect x="38" y="100" width="84" height="14" rx="7" fill={POTS[pot][0]} opacity=".85" /><ellipse cx="80" cy="106" rx="34" ry="6" fill="#8A6A55" />
                {!planted && <ellipse cx="80" cy="96" rx="5" ry="7" fill="#B98A62" />}
              </svg>
            </button>
            <span className="h-[84px] w-[84px] overflow-hidden rounded-full shadow-[0_0_0_5px_#fff]"><Avatar look={L} size="100%" /></span>
          </div>
          <div className="flex flex-col items-center gap-3.5 text-center lg:items-start lg:text-left">
            <h1 className="h-display text-[30px] lg:text-[44px]">{planted ? 'Your garden has begun!' : 'Plant your first seed'}</h1>
            <span className="font-bold">Choose your flower pot</span>
            <div className="flex gap-3">{POTS.map(([c, label], k) => <Swatch key={c} c={c} label={label} on={pot === k} onClick={() => setPot(k)} />)}</div>
            {planted ? (<>
              <div className="flex animate-pop items-center gap-3 rounded-[20px] bg-butter px-4 py-3"><Icon d={ICONS.star} size={36} stroke="#F2B544" /><span className="text-left"><strong className="block">Badge unlocked: Seedling</strong><span className="text-sm">+10 petals</span></span></div>
              <span className="flex items-center gap-2 text-sm text-muted"><Icon d={ICONS.lock} size={16} />Your diary and journal stay on this device. Switch profiles when you finish.</span>
            </>) : <span className="font-semibold text-muted">Tap the pot to plant your first seed</span>}
          </div>
        </>)}
      </div>

      <div className="flex gap-2.5 lg:ml-auto lg:w-full lg:max-w-[560px]">
        {i > 0 && !(i === 3 && planted) && <button type="button" onClick={() => setI(i - 1)} className="btn-ghost min-h-[56px]">Back</button>}
        {i < 3 && <button type="button" onClick={() => setI(i + 1)} className="min-h-[56px] flex-1 rounded-full bg-ink text-[17px] font-bold text-white">{i === 0 ? 'Hi Gigi!' : i === 2 ? 'That’s me!' : 'Next'}</button>}
        {i === 3 && planted && <Link href="/dashboard" className="btn min-h-[56px] flex-1">Go to my garden</Link>}
      </div>
    </div>
  );
}
export { DEFAULT_LOOK };
