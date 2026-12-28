'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { surveyService, type PublicSurvey, type SurveyBand } from '@/services/survey.service';
import { SurveyShell } from './SurveyShell';
import { BoxItemSvg, FaceSvg, SurveyIcon, TickSvg } from './SurveyIcons';

const IMG = {
  prd01: '/survey/3ee7c23fbbc330ab317f1362d48947e7.webp',
  prd02: '/survey/253d35267cf0903ee7db543cc68b3d4d.webp',
  prd03: '/survey/c71b693be765f1453171700c295cdb7d.webp',
  prd04: '/survey/8f6d8107af4dc02ca18b690f245dfb03.webp',
  coverAA: '/survey/320170bff4026cd37dfcbc21f9272434.webp',
  coverBB: '/survey/115cd14e2f69b334a5a3f461bff3e202.webp',
  coverFG: '/survey/b47abbab95ac3eaea83b00f8d83d7176.webp',
  hernext: '/survey/78878c3c10134ba83bbb44afeb574254.webp',
  tara: '/survey/09832e925264e2f8695d7cf02dc3d4d0.webp',
  gigi: '/survey/2ac684dd9dfece82c4a6f2d1bb88a26b.webp',
  fTara: '/survey/43276614dbb886171775486abb784de9.webp',
  fBubbli: '/survey/2a96ac10db120b281134df8213b7478a.webp',
  fJugnu: '/survey/2614890e156ee7fa5941650b77cd8d83.webp',
  fGigi: '/survey/d7041ab438149e32c1d0cccba8fdd44b.webp',
  fMumma: '/survey/7031d1482a88bc1676b25951489e2637.webp',
  fPapa: '/survey/7e79f1f977f3226aa2f8c203d7fca4af.webp',
  fDadi: '/survey/c50f1ebffbdb2c2bb5f86b9e0f9f4452.webp',
  fZoya: '/survey/5fb3ae06328e2a6788d4d08da47c041e.webp',
};

const MOUTH = [
  'M13 28c4-4 10-4 14 0',
  'M13 27h14',
  'M13 26c4 2 10 2 14 0',
  'M12 24c4 5 12 5 16 0',
  'M11 23c4 7 14 7 18 0',
];
const FACE = ['#F7C6C6', '#FCE1B8', '#FFF1B8', '#D9F0D2', '#BFE8D0'];
const READY_LABELS = ['Hiding', 'Need a script', 'Getting there', 'Mostly', 'Bring it on'];
const READY_FULL = ['Hiding in the bathroom', 'I need a script', 'Getting there', 'Mostly ready', 'Bring it on!'];
const HURDLES = [
  ["Don’t know what to say", 'chat'],
  ['Never the right time', 'clock'],
  ['She shuts down', 'moody'],
  ['Family disagrees', 'people'],
  ['No sources I trust', 'q'],
];
const RANK_ITEMS = [
  { title: 'Quarterly Box', sub: 'Books, workbooks, cards, maps, stickers', kind: 'box', img: '', pos: '50% 30%' },
  { title: 'Monthly gamified missions', sub: 'A new playful mission each month', kind: 'img', img: IMG.prd02, pos: '50% 30%' },
  { title: 'Talk Deck', sub: 'Play and learn together', kind: 'cards', img: '', pos: '50% 30%' },
  { title: 'Digital course with experts', sub: 'Short lessons, your pace', kind: 'img', img: IMG.hernext, pos: '50% 8%' },
  { title: 'Live sessions with experts', sub: 'Ask questions, live', kind: 'img', img: IMG.prd03, pos: '50% 30%' },
  { title: 'Mentor for her journey', sub: 'Support for my daughter', kind: 'img', img: IMG.prd04, pos: '50% 30%' },
];
const REACTS = ['Take my money', 'Tell me more', 'Not sure', 'Not for us'];
const WORRIES = ['Price', 'Too much stuff', 'She won’t engage', 'I’d DIY it', 'Age fit'];
const FEELS = ['Too cheap', 'Bargain', 'Fair', 'Pricey', 'Too much'];
const PAY_MODES = ['Yearly', 'Quarterly', 'Monthly', 'No-cost EMI'];
const TRUST_ITEMS = [
  ['Doctors made it', 'doc'],
  ['I preview first', 'eye'],
  ['School recommends', 'school'],
  ['Friends use it', 'people'],
  ['Clear privacy', 'shield'],
  ['Free trial', 'gift'],
];
const APPROVE_MODES = ['Every topic', 'Sensitive ones', 'No, trust experts'];
const WHO_LIST = [
  { label: 'Mother', img: IMG.fMumma },
  { label: 'Father', img: IMG.fPapa },
  { label: 'Guardian', img: IMG.fDadi },
];
const CITIES = ['Metro', 'Big city', 'Smaller town'];
const SOURCES = ['School', 'Doctor', 'Work', 'Society', 'A friend', 'Online'];
const LINES = [
  'Hi, I’m Kadak. Your chai fills as you go.',
  'Only fine print, promise.',
  'Just her age. No names, no horoscopes.',
  'We’ve all been there. Usually at dinner.',
  '“Hiding in the bathroom” is valid.',
  'Your wishlist, your order.',
  'Go on, open it. It’s for her.',
  'Money talk. Still easier than The Talk.',
  'Almost full!',
  'Last real question.',
  'Skip anything. I won’t sulk.',
  'Easiest talk of your year!',
];
const CONFETTI = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 19 + 5) % 94}%`,
  bg: ['#FFD37A', '#F7A8C4', '#A8E0F0', '#C8B6F5', '#B9E3C6'][i % 5],
  delay: `${((i * 7) % 25) / 10}s`,
  dur: `${2.8 + ((i * 3) % 16) / 10}s`,
}));

interface SurveyEngineProps {
  survey: PublicSurvey;
}

export function SurveyEngine({ survey }: SurveyEngineProps) {
  const searchParams = useSearchParams();
  const srcChannel = searchParams.get('src') || 'direct';
  const bands: SurveyBand[] = useMemo(() => survey.config?.bands || [], [survey.config]);

  const [step, setStep] = useState(0);
  const [cAdult, setCAdult] = useState(false);
  const [cResearch, setCResearch] = useState(false);
  const [cCall, setCCall] = useState(false);
  const [cUpdates, setCUpdates] = useState(false);
  const [bandIdx, setBandIdx] = useState(-1);
  const [probs, setProbs] = useState<number[]>([]);
  const [ready, setReady] = useState(-1);
  const [hurdle, setHurdle] = useState(-1);
  const [order, setOrder] = useState<number[]>([]);
  const [boxOpen, setBoxOpen] = useState(false);
  const [react, setReact] = useState(-1);
  const [worries, setWorries] = useState<number[]>([]);
  const [tierIdx, setTierIdx] = useState(-1);
  const [noTier, setNoTier] = useState(false);
  const [feel, setFeel] = useState(-1);
  const [maxPay, setMaxPay] = useState(-1);
  const [entry, setEntry] = useState(-1);
  const [payMode, setPayMode] = useState(-1);
  const [trust, setTrust] = useState<number[]>([]);
  const [approve, setApprove] = useState(-1);
  const [who, setWho] = useState(-1);
  const [city, setCity] = useState(-1);
  const [srcFound, setSrcFound] = useState(-1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [shared, setShared] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [saving, setSaving] = useState(false);

  const [responseId, setResponseId] = useState<string | null>(null);
  const [responseCode, setResponseCode] = useState('PP-26-0412');
  const [resumeToken, setResumeToken] = useState<string | null>(null);
  const stepEnteredAt = useRef<number>(Date.now());
  const storageKey = `infano_survey_${survey.slug}`;

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const stored = typeof window !== 'undefined' ? window.localStorage.getItem(storageKey) : null;
        const parsed = stored ? JSON.parse(stored) : null;
        const deviceType = typeof window !== 'undefined' && window.innerWidth < 640 ? 'mobile' : 'desktop';
        const res = await surveyService.startOrResume(survey.slug, {
          resumeToken: parsed?.resumeToken,
          channel: srcChannel,
          linkCode: srcChannel,
          deviceType,
        });
        if (!active) return;
        setResponseId(res.responseId);
        setResponseCode(res.responseCode);
        setResumeToken(res.resumeToken);
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(storageKey, JSON.stringify({ resumeToken: res.resumeToken, at: Date.now() }));
        }
        if (res.resumed && res.lastStep > 0 && !res.completedAt) {
          setStep(Math.min(res.lastStep, 11));
          if (res.ageBand) {
            const idx = bands.findIndex((b) => b.id === res.ageBand);
            if (idx >= 0) setBandIdx(idx);
          }
          for (const c of res.consents) {
            if (c.type === 'adult') setCAdult(c.granted);
            if (c.type === 'research') setCResearch(c.granted);
            if (c.type === 'call') setCCall(c.granted);
            if (c.type === 'updates') setCUpdates(c.granted);
          }
          for (const a of res.answers) {
            if (a.questionId === 'Q04' && Array.isArray(a.value)) setProbs(a.value);
            if (a.questionId === 'Q05' && typeof a.value === 'number') setReady(a.value);
            if (a.questionId === 'Q06' && typeof a.value === 'number') setHurdle(a.value);
            if (a.questionId === 'Q07' && Array.isArray(a.value)) setOrder(a.value);
            if (a.questionId === 'Q08' && typeof a.value === 'number') setReact(a.value);
            if (a.questionId === 'Q09' && Array.isArray(a.value)) setWorries(a.value);
            if (a.questionId === 'Q12' && typeof a.value === 'number') setMaxPay(a.value);
          }
        }
      } catch {
        // Offline / preview graceful fallback
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [survey.slug, srcChannel, storageKey, bands]);

  const band0 = bands[bandIdx < 0 ? Math.min(2, bands.length - 1) : bandIdx] || bands[0];
  const tiers = band0?.tiers || [];
  const tSel = tierIdx >= 0 && tierIdx < tiers.length ? tiers[tierIdx] : null;
  const payMin = band0?.payMin ?? 1000;
  const payMax = band0?.payMax ?? 20000;
  const currentMaxPay =
    maxPay < 0 ? (tSel ? Math.min(payMax, Math.max(payMin, tSel.priceNum || payMin)) : payMin) : maxPay;

  const N = 11;
  const need = [
    true,
    cAdult && cResearch,
    bandIdx >= 0,
    probs.length > 0,
    ready >= 0 && hurdle >= 0,
    order.length >= 3,
    react >= 0,
    noTier || (tierIdx >= 0 && feel >= 0),
    entry >= 0 && payMode >= 0,
    trust.length > 0 && approve >= 0,
    true,
  ];
  const blocked = step < N && !need[step];

  const persistCurrentStep = async (nextStep: number) => {
    if (!responseId || !resumeToken) return;
    setSaving(true);
    const screenMs = Math.max(0, Date.now() - stepEnteredAt.current);
    stepEnteredAt.current = Date.now();
    try {
      const answers: { questionId: string; value: any; screenMs?: number }[] = [];
      let consents: { type: 'adult' | 'research' | 'call' | 'updates'; granted: boolean }[] | undefined;
      let contact: { firstName: string; whatsapp: string } | null | undefined;

      if (step === 1) {
        consents = [
          { type: 'adult', granted: cAdult },
          { type: 'research', granted: cResearch },
          { type: 'call', granted: cCall },
          { type: 'updates', granted: cUpdates },
        ];
        answers.push({ questionId: 'Q01', value: { adult: cAdult, research: cResearch }, screenMs });
        answers.push({ questionId: 'Q02', value: { call: cCall, updates: cUpdates }, screenMs });
      } else if (step === 2 && band0) {
        answers.push({ questionId: 'Q03', value: band0.id, screenMs });
      } else if (step === 3) {
        answers.push({ questionId: 'Q04', value: probs, screenMs });
      } else if (step === 4) {
        answers.push({ questionId: 'Q05', value: ready, screenMs });
        answers.push({ questionId: 'Q06', value: HURDLES[hurdle]?.[0] ?? hurdle, screenMs });
      } else if (step === 5) {
        answers.push({ questionId: 'Q07', value: order.map((i) => RANK_ITEMS[i]?.title ?? i), screenMs });
      } else if (step === 6) {
        answers.push({ questionId: 'Q08', value: REACTS[react] ?? react, screenMs });
        answers.push({ questionId: 'Q09', value: worries.map((i) => WORRIES[i] ?? i), screenMs });
      } else if (step === 7) {
        answers.push({ questionId: 'Q10', value: noTier ? 'None' : tSel?.name ?? 'None', screenMs });
        if (!noTier && feel >= 0) answers.push({ questionId: 'Q11', value: FEELS[feel] ?? feel, screenMs });
        if (!noTier) answers.push({ questionId: 'Q12', value: currentMaxPay, screenMs });
      } else if (step === 8) {
        answers.push({ questionId: 'Q13', value: entry, screenMs });
        answers.push({ questionId: 'Q14', value: PAY_MODES[payMode] ?? payMode, screenMs });
      } else if (step === 9) {
        answers.push({ questionId: 'Q15', value: trust.map((i) => TRUST_ITEMS[i]?.[0] ?? i), screenMs });
        answers.push({ questionId: 'Q16', value: APPROVE_MODES[approve] ?? approve, screenMs });
      } else if (step === 10) {
        if (who >= 0) answers.push({ questionId: 'Q17', value: WHO_LIST[who]?.label, screenMs });
        if (city >= 0) answers.push({ questionId: 'Q18', value: CITIES[city], screenMs });
        if (srcFound >= 0) answers.push({ questionId: 'Q19', value: SOURCES[srcFound], screenMs });
        if (cCall && name.trim() && phone.trim()) {
          contact = { firstName: name.trim(), whatsapp: phone.trim() };
        }
      }

      await surveyService.saveStep(responseId, resumeToken, {
        step: nextStep,
        ageBand: bandIdx >= 0 && band0 ? band0.id : undefined,
        completed: nextStep >= N,
        answers,
        consents,
        contact,
      });
    } catch {
      // Non-blocking autosave
    } finally {
      setSaving(false);
    }
  };

  const handleNext = async () => {
    if (blocked) return;
    const nextStep = Math.min(N, step + 1);
    setStep(nextStep);
    await persistCurrentStep(nextStep);
  };

  const handleBack = () => {
    setStep((s) => Math.max(0, s - 1));
  };

  const handleRestart = () => {
    if (typeof window !== 'undefined') window.localStorage.removeItem(storageKey);
    setStep(0);
    setCAdult(false);
    setCResearch(false);
    setCCall(false);
    setCUpdates(false);
    setBandIdx(-1);
    setProbs([]);
    setReady(-1);
    setHurdle(-1);
    setOrder([]);
    setBoxOpen(false);
    setReact(-1);
    setWorries([]);
    setTierIdx(-1);
    setNoTier(false);
    setFeel(-1);
    setMaxPay(-1);
    setEntry(-1);
    setPayMode(-1);
    setTrust([]);
    setApprove(-1);
    setWho(-1);
    setCity(-1);
    setSrcFound(-1);
    setName('');
    setPhone('');
    setShared(false);
    setDeleted(false);
  };

  const handleShare = async () => {
    setShared(true);
    const url = typeof window !== 'undefined' ? `${window.location.origin}/pulse?src=friend` : 'https://infano.care/pulse?src=friend';
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({ title: survey.title, text: '4-min parent survey from Infano Care — takes 4 mins and unlocks a free gift!', url }).catch(() => {});
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(url).catch(() => {});
      toast.success('Share link copied!');
    }
    if (responseId && resumeToken) {
      surveyService.recordEvent(responseId, resumeToken, { event: 'share_clicked', step: 11 }).catch(() => {});
    }
  };

  const handleWithdraw = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!responseId || !resumeToken) return;
    try {
      await surveyService.withdrawResponse(responseId, resumeToken);
      if (typeof window !== 'undefined') window.localStorage.removeItem(storageKey);
      setDeleted(true);
      toast.success('Your answers have been deleted.');
    } catch {
      toast.error('Could not delete response right now.');
    }
  };

  const nextLabel =
    step === 0 ? 'Pour me a chai' : step === 10 ? 'Get my gift' : step === 1 ? 'Yes, start' : 'Next';

  const ENTRY_ITEMS = [
    { title: 'Birthday Box trial', sub: '₹2,999, credited if you join', kind: 'gift', img: '' },
    { title: 'Free preview first', sub: 'Tara episode + Talk Deck card', kind: 'img', img: IMG.prd04 },
    { title: 'Start with a book', sub: 'Gigi or Bubble book', kind: 'img', img: band0?.id === '8' ? IMG.coverBB : IMG.coverAA },
    { title: 'Via her school', sub: 'Class programme', kind: 'school', img: '' },
    { title: 'If work paid for it', sub: 'Employee benefit', kind: 'brief', img: '' },
    { title: 'None of these', sub: 'Not for us', kind: 'nope', img: '' },
  ];

  const YEAR_DOTS =
    band0?.id === '11-12'
      ? [
          ['Age 11', 'Cycle Ready', 'gift'],
          ['Age 12', 'Signal Strength', 'phone'],
          ['Both', 'Boxes', 'box'],
          ['Monthly', 'Live sessions', 'people'],
          ['For you', 'Talk Coach', 'chat'],
        ]
      : [
          ['Month 0', 'Birthday Box', 'gift'],
          ['3 · 6 · 9', 'Quarterly boxes', 'box'],
          ['Monthly', 'A mission', 'phone'],
          ['Most months', 'Live session', 'people'],
          ['For you', 'Talk Coach', 'chat'],
        ];

  return (
    <SurveyShell
      step={step}
      totalSteps={N}
      line={LINES[step] || LINES[0]}
      blocked={blocked}
      isDone={step >= N}
      savedLabel={saving ? 'Saving…' : step === 0 ? 'Autosave' : 'Saved'}
      nextLabel={nextLabel}
      onBack={handleBack}
      onNext={handleNext}
      onRestart={handleRestart}
    >
      {/* s0: Welcome */}
      {step === 0 && (
        <div className="svin max-w-2xl mx-auto">
          <div className="relative h-[330px] md:h-[360px]">
            <div
              className="svblob"
              style={{
                position: 'absolute',
                left: '50%',
                top: 40,
                width: 260,
                height: 260,
                marginLeft: -130,
                borderRadius: '46% 54% 52% 48%',
                background: 'radial-gradient(circle at 35% 30%,#FFE6D2,#F7C3DA 70%)',
              }}
            />
            <img src={IMG.fTara} alt="" className="svfl1 left-[18px] md:left-[12%] top-[30px] w-[82px] h-[82px] md:w-[96px] md:h-[96px]" style={{ position: 'absolute', borderRadius: '50%', border: '4px solid #FFFFFF', boxShadow: '0 10px 22px rgba(46,34,64,.18)', objectFit: 'cover' }} />
            <img src={IMG.fGigi} alt="" className="svfl2 right-[14px] md:right-[10%] top-[16px] w-[92px] h-[92px] md:w-[108px] md:h-[108px]" style={{ position: 'absolute', borderRadius: '50%', border: '4px solid #FFFFFF', boxShadow: '0 10px 22px rgba(46,34,64,.18)', objectFit: 'cover' }} />
            <img src={IMG.fBubbli} alt="" className="svfl2 left-[4px] md:left-[8%] top-[196px] w-[68px] h-[68px] md:w-[80px] md:h-[80px]" style={{ position: 'absolute', borderRadius: '50%', border: '4px solid #FFFFFF', boxShadow: '0 10px 22px rgba(46,34,64,.18)', objectFit: 'cover' }} />
            <img src={IMG.fJugnu} alt="" className="svfl1 right-[24px] md:right-[12%] top-[214px] w-[70px] h-[70px] md:w-[82px] md:h-[82px]" style={{ position: 'absolute', borderRadius: '50%', border: '4px solid #FFFFFF', boxShadow: '0 10px 22px rgba(46,34,64,.18)', objectFit: 'cover' }} />
            <img src={IMG.fMumma} alt="" className="svfl3 left-[42%] top-[266px] w-[58px] h-[58px] md:w-[66px] md:h-[66px]" style={{ position: 'absolute', borderRadius: '50%', border: '4px solid #FFFFFF', boxShadow: '0 10px 22px rgba(46,34,64,.18)', objectFit: 'cover' }} />
            <div className="svpop" style={{ position: 'absolute', left: 0, right: 0, top: 102, textAlign: 'center' }}>
              <div className="text-[38px] md:text-[46px] font-extrabold leading-[0.98]" style={{ fontFamily: "var(--font-baloo, 'Baloo 2'), sans-serif" }}>
                Growing up<br />is awkward.
              </div>
              <div className="text-[34px] md:text-[40px] font-bold text-[#A8365A]" style={{ fontFamily: "var(--font-caveat, 'Caveat'), cursive", transform: 'rotate(-3deg)', marginTop: 2 }}>
                This survey isn’t.
              </div>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 mt-2">
            <span className="svchip"><SurveyIcon name="clock" size={16} /> 4 min</span>
            <span className="svchip"><SurveyIcon name="lock" size={16} /> No names</span>
            <span className="svchip"><SurveyIcon name="gift" size={16} /> A gift</span>
          </div>
          <div className="text-center text-[13.5px] text-[#6B5A78] mt-3">For parents of girls aged 8 to 12</div>
        </div>
      )}

      {/* s1: Consent */}
      {step === 1 && (
        <div className="svin">
          <div className="svh">Quick yes?</div>
          <div className="flex flex-col gap-[10px] mt-[14px]">
            {[
              { on: cAdult, toggle: () => setCAdult(!cAdult), title: 'I’m her parent, 18+', tag: 'NEEDED', icon: 'user' },
              { on: cResearch, toggle: () => setCResearch(!cResearch), title: 'Use my answers for research', tag: 'NEEDED', icon: 'chart' },
              { on: cCall, toggle: () => setCCall(!cCall), title: 'Happy to do a 20-min call', tag: 'OPTIONAL', icon: 'phone' },
              { on: cUpdates, toggle: () => setCUpdates(!cUpdates), title: 'Tell me at launch', tag: 'OPTIONAL', icon: 'bell' },
            ].map((c) => (
              <button
                key={c.title}
                type="button"
                onClick={c.toggle}
                role="switch"
                aria-checked={c.on}
                className="svrow"
                style={{
                  borderColor: c.on ? '#5A4385' : 'rgba(90,67,133,.10)',
                  background: c.on ? '#FFFFFF' : 'rgba(255,255,255,.6)',
                }}
              >
                <span className="svtic" style={{ color: c.on ? '#FFFFFF' : '#5A4385', background: c.on ? '#5A4385' : '#F4ECF6' }}>
                  <SurveyIcon name={c.icon} size={22} />
                </span>
                <span className="flex-1 min-w-0 text-left">
                  <b className="text-[15px] block">{c.title}</b>
                  <span className="block text-[11.5px] font-extrabold tracking-[.08em]" style={{ color: c.tag === 'NEEDED' ? '#A8365A' : '#5E9C6B' }}>
                    {c.tag}
                  </span>
                </span>
                <span className="svsw" style={{ background: c.on ? '#2F8F6B' : '#D9CDE3' }}>
                  <span className="svknob" style={{ transform: `translateX(${c.on ? '18px' : '0px'})` }} />
                </span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-[6px] mt-[16px] mb-[8px] text-[#5A4385] font-extrabold text-[14px]">
            <SurveyIcon name="eye" size={18} /> What happens to my answers
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="svmini">Only Infano’s research team sees it</div>
            <div className="svmini">Never sold, never for ads</div>
            <div className="svmini">Deleted after 12 months</div>
            <div className="svmini">Delete link at the end</div>
          </div>
        </div>
      )}

      {/* s2: Her Age */}
      {step === 2 && (
        <div className="svin">
          <div className="svh">How old is she?</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-[14px]">
            {bands.map((b, i) => {
              const on = bandIdx === i;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setBandIdx(i);
                    setTierIdx(-1);
                    setFeel(-1);
                    setMaxPay(-1);
                    setProbs([]);
                    setBoxOpen(false);
                  }}
                  aria-pressed={on}
                  className={`svage ${on ? 'svsel' : ''}`}
                  style={{ borderColor: on ? b.color : '#FFFFFF', background: b.tint }}
                >
                  <img src={b.img} alt="" className="absolute inset-0 w-full h-full object-cover object-top" />
                  <span
                    className="absolute left-0 right-0 bottom-0 h-[70%]"
                    style={{ background: `linear-gradient(180deg, rgba(0,0,0,0), ${b.color})` }}
                  />
                  <span
                    className="absolute left-[10px] bottom-[30px] font-extrabold text-[44px] leading-none text-white"
                    style={{ fontFamily: "var(--font-baloo, 'Baloo 2'), sans-serif", textShadow: '0 2px 8px rgba(0,0,0,.25)' }}
                  >
                    {b.chip}
                  </span>
                  <span className="absolute left-[10px] bottom-[10px] text-[13px] font-extrabold text-white">{b.name}</span>
                  <span className="svtick" style={{ opacity: on ? 1 : 0 }}>
                    <TickSvg />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* s3: Sound familiar? */}
      {step === 3 && band0 && (
        <div className="svin">
          <div className="svh">Sound familiar?</div>
          <div className="svsub">Each card is a topic we cover. Tap all that apply.</div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-[10px] md:gap-3">
            {band0.probs.map((p, i) => {
              const on = probs.includes(i);
              const noneIdx = band0.probs.length - 1;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    let next = on ? probs.filter((x) => x !== i) : [...probs, i];
                    if (i === noneIdx && !on) next = [noneIdx];
                    else next = next.filter((x) => x !== noneIdx);
                    setProbs(next);
                  }}
                  aria-pressed={on}
                  className={`svtile ${on ? 'svsel' : ''}`}
                  style={{
                    minHeight: 86,
                    background: on ? '#FFFFFF' : 'rgba(255,255,255,.6)',
                    borderColor: on ? '#5A4385' : 'rgba(90,67,133,.10)',
                  }}
                >
                  <span className="svtic" style={{ color: on ? '#FFFFFF' : '#5A4385', background: on ? '#5A4385' : '#F4ECF6' }}>
                    <SurveyIcon name={p.icon} />
                  </span>
                  <span className="flex flex-col gap-[3px]">
                    <span className="svtopic">{p.topic}</span>
                    <span className="svtl">{p.label}</span>
                  </span>
                  <span className="svtick" style={{ opacity: on ? 1 : 0 }}>
                    <TickSvg />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* s4: Readiness & Hurdle */}
      {step === 4 && band0 && (
        <div className="svin">
          <div className="svh">Ready to talk about {band0.topic}?</div>
          <div className="flex flex-col items-center my-[10px] mb-[6px]">
            <div className={`svbig ${ready >= 0 ? 'svsel' : ''}`}>
              <FaceSvg face={FACE[ready < 0 ? 2 : ready]} mouth={MOUTH[ready < 0 ? 2 : ready]} size={104} />
            </div>
            <div
              className="min-h-[34px] text-[28px] font-bold text-[#5A4385]"
              style={{ fontFamily: "var(--font-caveat, 'Caveat'), cursive" }}
            >
              {ready < 0 ? 'Tap a face' : READY_FULL[ready]}
            </div>
          </div>
          <div className="grid grid-cols-5 gap-[6px]">
            {READY_LABELS.map((label, i) => {
              const on = ready === i;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setReady(i)}
                  aria-pressed={on}
                  className={`svface ${on ? 'svsel' : ''}`}
                  style={{ borderColor: on ? '#5A4385' : 'rgba(90,67,133,.10)', background: on ? '#FFFFFF' : 'rgba(255,255,255,.6)' }}
                >
                  <FaceSvg face={FACE[i]} mouth={MOUTH[i]} size={34} />
                  <span className="text-[11px] leading-[1.15] font-bold">{label}</span>
                </button>
              );
            })}
          </div>
          <div className="svlab">WHAT GETS IN THE WAY?</div>
          <div className="grid grid-cols-2 gap-[10px]">
            {HURDLES.map(([label, ic], i) => {
              const on = hurdle === i;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setHurdle(i)}
                  aria-pressed={on}
                  className={`svtile ${on ? 'svsel' : ''}`}
                  style={{
                    minHeight: 74,
                    background: on ? '#FFFFFF' : 'rgba(255,255,255,.6)',
                    borderColor: on ? '#5A4385' : 'rgba(90,67,133,.10)',
                  }}
                >
                  <span className="svtic" style={{ color: on ? '#FFFFFF' : '#5A4385', background: on ? '#5A4385' : '#F4ECF6' }}>
                    <SurveyIcon name={ic} />
                  </span>
                  <span className="svtl">{label}</span>
                  <span className="svtick" style={{ opacity: on ? 1 : 0 }}>
                    <TickSvg />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* s5: Top 3 */}
      {step === 5 && (
        <div className="svin">
          <div className="svh">Pick your top 3</div>
          <div className="svsub">What would help most? Tap in order.</div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-[10px] md:gap-3">
            {RANK_ITEMS.map((k, i) => {
              const pos = order.indexOf(i);
              const on = pos >= 0;
              return (
                <button
                  key={k.title}
                  type="button"
                  onClick={() => {
                    if (on) setOrder(order.filter((x) => x !== i));
                    else if (order.length < 3) setOrder([...order, i]);
                  }}
                  className={`svpic ${on ? 'svsel' : ''}`}
                  style={{ borderColor: on ? '#A8365A' : 'rgba(90,67,133,.10)' }}
                >
                  <span
                    className="block h-[92px] relative overflow-hidden"
                    style={{ background: k.kind === 'box' ? '#FFE9EF' : k.kind === 'cards' ? '#EEE8FB' : '#EEE' }}
                  >
                    {k.kind === 'img' && <img src={k.img} alt="" className="w-full h-full object-cover" style={{ objectPosition: k.pos }} />}
                    {k.kind === 'box' && (
                      <span className="flex h-full items-center justify-center">
                        <svg width="70" height="63" viewBox="0 0 100 90" aria-hidden="true">
                          <rect x="10" y="36" width="80" height="50" rx="6" fill="#F59BA0" />
                          <rect x="44" y="36" width="12" height="50" fill="#FFD37A" />
                          <rect x="4" y="18" width="92" height="20" rx="5" fill="#E07AA0" />
                          <rect x="44" y="18" width="12" height="20" fill="#FFD37A" />
                          <path d="M50 18c-8-14-22-8-12 0M50 18c8-14 22-8 12 0" stroke="#FFD37A" strokeWidth="5" fill="none" strokeLinecap="round" />
                        </svg>
                      </span>
                    )}
                    {k.kind === 'cards' && (
                      <span className="svwob flex h-full items-center justify-center">
                        <BoxItemSvg kind="cards" />
                      </span>
                    )}
                  </span>
                  <span className="block px-[10px] py-[8px] text-left">
                    <b className="block text-[13.5px] leading-[1.2]">{k.title}</b>
                    <span className="block text-[11.5px] leading-[1.3] text-[#5E5168] mt-[2px]">{k.sub}</span>
                  </span>
                  <span
                    className="svrank"
                    style={{
                      background: on ? '#A8365A' : 'rgba(46,34,64,.45)',
                      transform: `scale(${on ? 1.15 : 1})`,
                    }}
                  >
                    {on ? String(pos + 1) : '+'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* s6: Peek inside her year */}
      {step === 6 && band0 && (
        <div className="svin">
          <div className="svh">Peek inside her year</div>
          <div className="svsub">{band0.name} · age {band0.age}</div>
          <div className="svstage" style={{ background: band0.tint }}>
            {!boxOpen ? (
              <button
                type="button"
                onClick={() => setBoxOpen(true)}
                aria-label="Open the Birthday Box"
                className="absolute inset-0 border-0 bg-transparent flex flex-col items-center justify-center gap-[6px]"
              >
                <span className="svwob">
                  <svg width="150" height="135" viewBox="0 0 100 90" aria-hidden="true">
                    <rect x="10" y="36" width="80" height="50" rx="6" fill="#F59BA0" />
                    <rect x="44" y="36" width="12" height="50" fill="#FFD37A" />
                    <rect x="4" y="18" width="92" height="20" rx="5" fill="#E07AA0" />
                    <rect x="44" y="18" width="12" height="20" fill="#FFD37A" />
                    <path d="M50 18c-8-14-22-8-12 0M50 18c8-14 22-8 12 0" stroke="#FFD37A" strokeWidth="5" fill="none" strokeLinecap="round" />
                  </svg>
                </span>
                <span className="text-[26px] font-bold text-[#2E2240]" style={{ fontFamily: "var(--font-caveat, 'Caveat'), cursive" }}>
                  Tap to open the Birthday Box
                </span>
              </button>
            ) : (
              <>
                <div className="absolute left-1/2 bottom-[10px] -ml-[50px]">
                  <svg width="100" height="80" viewBox="0 0 100 80" aria-hidden="true">
                    <rect x="8" y="26" width="84" height="50" rx="6" fill="#F59BA0" />
                    <rect x="44" y="26" width="12" height="50" fill="#FFD37A" />
                    <g className="svlid">
                      <rect x="2" y="12" width="96" height="16" rx="5" fill="#E07AA0" />
                    </g>
                    <path d="M8 26l-6-10M92 26l6-10" stroke="#E07AA0" strokeWidth="4" />
                  </svg>
                </div>
                <div className="absolute inset-[10px_10px_96px] grid grid-cols-3 gap-[6px] content-start">
                  {band0.box.map((it, i) => (
                    <div
                      key={it.label}
                      className="svfly flex flex-col items-center gap-[2px] text-center"
                      style={{ animationDelay: `${(0.15 + i * 0.12).toFixed(2)}s` }}
                    >
                      <span
                        className="w-[66px] h-[66px] rounded-[16px] bg-white flex items-center justify-center overflow-hidden"
                        style={{ boxShadow: '0 8px 16px rgba(46,34,64,.14)' }}
                      >
                        {it.kind === 'img' && it.src ? (
                          <img src={it.src} alt="" className="w-full h-full object-cover object-top" />
                        ) : (
                          <BoxItemSvg kind={it.kind} />
                        )}
                      </span>
                      <span className="text-[11px] font-extrabold leading-[1.15]">{it.label}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="svyear">
            {YEAR_DOTS.map(([when, what, ic]) => (
              <div key={when} className="flex flex-col items-center gap-1 text-center flex-1 min-w-0">
                <span className="w-[34px] h-[34px] rounded-full text-white flex items-center justify-center" style={{ background: band0.color }}>
                  <SurveyIcon name={ic} size={18} />
                </span>
                <span className="text-[10.5px] font-extrabold leading-[1.1]">{when}</span>
                <span className="text-[10.5px] leading-[1.15] text-[#5E5168]">{what}</span>
              </div>
            ))}
          </div>

          <div className="svlab">YOUR GUT REACTION</div>
          <div className="grid grid-cols-4 gap-[6px]">
            {REACTS.map((label, i) => {
              const faceIdx = [4, 3, 1, 0][i];
              const on = react === i;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setReact(i)}
                  aria-pressed={on}
                  className={`svface ${on ? 'svsel' : ''}`}
                  style={{ borderColor: on ? '#5A4385' : 'rgba(90,67,133,.10)', background: on ? '#FFFFFF' : 'rgba(255,255,255,.6)' }}
                >
                  <FaceSvg face={FACE[faceIdx]} mouth={MOUTH[faceIdx]} size={40} />
                  <span className="text-[11px] leading-[1.15] font-bold">{label}</span>
                </button>
              );
            })}
          </div>

          {react >= 1 && (
            <div className="svin">
              <div className="svlab">WHAT WOULD MAKE IT A NO?</div>
              <div className="flex flex-wrap gap-2">
                {WORRIES.map((label, i) => {
                  const on = worries.includes(i);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setWorries(on ? worries.filter((x) => x !== i) : [...worries, i])}
                      aria-pressed={on}
                      className="svpill"
                      style={{
                        background: on ? '#5A4385' : '#FFFFFF',
                        borderColor: on ? '#5A4385' : 'rgba(90,67,133,.14)',
                        color: on ? '#FFFFFF' : '#2E2240',
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* s7: Money talk */}
      {step === 7 && band0 && (
        <div className="svin">
          <div className="svh">Money talk</div>
          <div className="svsub">Less awkward than the period talk. Prices {band0.per}.</div>
          <div className="flex flex-col gap-[10px]">
            {tiers.map((t, i) => {
              const on = tierIdx === i && !noTier;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTierIdx(i);
                    setNoTier(false);
                    setMaxPay(-1);
                  }}
                  aria-pressed={on}
                  className={`svtier ${on ? 'svsel' : ''}`}
                  style={{ borderColor: on ? band0.color : 'rgba(90,67,133,.08)', background: on ? band0.tint : '#FFFFFF' }}
                >
                  <span className="flex-none w-[62px] h-[62px] rounded-[16px] bg-white flex items-center justify-center">
                    <BoxItemSvg kind={t.kind === 'tab' ? 'tablet' : t.kind === 'box' ? 'journal' : 'guide'} />
                  </span>
                  <span className="flex-1 min-w-0 text-left">
                    <b className="block text-[19px] leading-[1.1]" style={{ fontFamily: "var(--font-baloo, 'Baloo 2'), sans-serif" }}>
                      {t.name}
                    </b>
                    <span className="text-[12.5px] text-[#5E5168]">{t.inc}</span>
                  </span>
                  <span className="text-right">
                    <b className="text-[18px] block">{t.price}</b>
                    <span className="text-[11.5px] text-[#5E5168]">{t.month}</span>
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setNoTier(true);
                setTierIdx(-1);
              }}
              aria-pressed={noTier}
              className="svpill self-center"
              style={{ borderStyle: 'dashed', borderColor: noTier ? '#5A4385' : '#D9CDE3', background: '#FFFFFF', color: '#5E5168' }}
            >
              None of these
            </button>
          </div>

          {tSel && !noTier && (
            <div className="svin">
              <div className="svlab">{tSel.name.toUpperCase()} AT {tSel.price} FEELS…</div>
              <div className="grid grid-cols-5 gap-[6px]">
                {FEELS.map((label, i) => {
                  const faceIdx = [2, 4, 3, 1, 0][i];
                  const on = feel === i;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setFeel(i)}
                      aria-pressed={on}
                      className={`svface ${on ? 'svsel' : ''}`}
                      style={{ borderColor: on ? '#5A4385' : 'rgba(90,67,133,.10)', background: on ? '#FFFFFF' : 'rgba(255,255,255,.6)' }}
                    >
                      <FaceSvg face={FACE[faceIdx]} mouth={MOUTH[faceIdx]} size={34} />
                      <span className="text-[11px] leading-[1.15] font-bold">{label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="svlab">MOST YOU’D HAPPILY PAY</div>
              <div className="rounded-[20px] bg-white px-[14px] py-[12px]">
                <div className="flex items-center gap-[10px]">
                  <span className="svcoin">₹</span>
                  <span className="text-[28px] font-extrabold text-[#5A4385]" style={{ fontFamily: "var(--font-baloo, 'Baloo 2'), sans-serif" }}>
                    ₹{currentMaxPay.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[12px] text-[#6B5A78]">{band0.per}</span>
                </div>
                <input
                  type="range"
                  min={payMin}
                  max={payMax}
                  step={500}
                  value={currentMaxPay}
                  onChange={(e) => setMaxPay(parseInt(e.target.value, 10))}
                  aria-label="The most you would pay"
                  className="w-full accent-[#5A4385] mt-[6px]"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* s8: First step */}
      {step === 8 && (
        <div className="svin">
          <div className="svh">Your first step?</div>
          <div className="svsub">The one you’d actually do.</div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-[10px] md:gap-3">
            {ENTRY_ITEMS.map((k, i) => {
              const on = entry === i;
              return (
                <button
                  key={k.title}
                  type="button"
                  onClick={() => setEntry(i)}
                  aria-pressed={on}
                  className={`svpic ${on ? 'svsel' : ''}`}
                  style={{ borderColor: on ? '#5A4385' : 'rgba(90,67,133,.10)' }}
                >
                  <span
                    className="block h-[80px] relative overflow-hidden"
                    style={{ background: k.kind === 'img' ? '#EEE' : ['#FFE9EF', '', '', '#E7ECFB', '#E3F4EC', '#F4F0F2'][i] }}
                  >
                    {k.kind === 'img' ? (
                      <img src={k.img} alt="" className="w-full h-full object-cover" style={{ objectPosition: '50% 30%' }} />
                    ) : (
                      <span className="flex h-full items-center justify-center text-[#5A4385]">
                        <SurveyIcon name={k.kind} size={40} />
                      </span>
                    )}
                    <span className="svtick" style={{ opacity: on ? 1 : 0, top: 8, right: 8 }}>
                      <TickSvg />
                    </span>
                  </span>
                  <span className="block px-[10px] py-[8px] text-left">
                    <b className="block text-[13.5px] leading-[1.2]">{k.title}</b>
                    <span className="text-[11.5px] text-[#5E5168]">{k.sub}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="svlab">PAY HOW?</div>
          <div className="flex flex-wrap gap-2">
            {PAY_MODES.map((label, i) => {
              const on = payMode === i;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setPayMode(i)}
                  aria-pressed={on}
                  className="svpill"
                  style={{
                    background: on ? '#5A4385' : '#FFFFFF',
                    borderColor: on ? '#5A4385' : 'rgba(90,67,133,.14)',
                    color: on ? '#FFFFFF' : '#2E2240',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* s9: Trust */}
      {step === 9 && (
        <div className="svin">
          <div className="svh">What earns your trust?</div>
          <div className="svsub">Pick up to 3.</div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-[10px] md:gap-3">
            {TRUST_ITEMS.map(([label, ic], i) => {
              const on = trust.includes(i);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (on) setTrust(trust.filter((x) => x !== i));
                    else if (trust.length < 3) setTrust([...trust, i]);
                  }}
                  aria-pressed={on}
                  className={`svtile ${on ? 'svsel' : ''}`}
                  style={{
                    minHeight: 74,
                    background: on ? '#FFFFFF' : 'rgba(255,255,255,.6)',
                    borderColor: on ? '#5A4385' : 'rgba(90,67,133,.10)',
                  }}
                >
                  <span className="svtic" style={{ color: on ? '#FFFFFF' : '#5A4385', background: on ? '#5A4385' : '#F4ECF6' }}>
                    <SurveyIcon name={ic} />
                  </span>
                  <span className="svtl">{label}</span>
                  <span className="svtick" style={{ opacity: on ? 1 : 0 }}>
                    <TickSvg />
                  </span>
                </button>
              );
            })}
          </div>
          <div className="svlab">PREVIEW TOPICS BEFORE SHE SEES THEM?</div>
          <div className="flex flex-wrap gap-2">
            {APPROVE_MODES.map((label, i) => {
              const on = approve === i;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setApprove(i)}
                  aria-pressed={on}
                  className="svpill"
                  style={{
                    background: on ? '#5A4385' : '#FFFFFF',
                    borderColor: on ? '#5A4385' : 'rgba(90,67,133,.14)',
                    color: on ? '#FFFFFF' : '#2E2240',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* s10: About you */}
      {step === 10 && (
        <div className="svin">
          <div className="svh">A bit about you</div>
          <div className="svsub">All optional. Kadak won’t sulk.</div>
          <div className="grid grid-cols-3 gap-2">
            {WHO_LIST.map((w, i) => {
              const on = who === i;
              return (
                <button
                  key={w.label}
                  type="button"
                  onClick={() => setWho(i)}
                  aria-pressed={on}
                  className={`svwho ${on ? 'svsel' : ''}`}
                  style={{ borderColor: on ? '#5A4385' : 'rgba(90,67,133,.10)', background: on ? '#FFFFFF' : 'rgba(255,255,255,.6)' }}
                >
                  <img src={w.img} alt="" className="w-full aspect-square rounded-[16px] object-cover object-top block" />
                  <span className="text-[13px] font-extrabold">{w.label}</span>
                </button>
              );
            })}
          </div>
          <div className="svlab">YOU LIVE IN</div>
          <div className="flex flex-wrap gap-2">
            {CITIES.map((label, i) => {
              const on = city === i;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setCity(i)}
                  aria-pressed={on}
                  className="svpill"
                  style={{ background: on ? '#5A4385' : '#FFFFFF', borderColor: on ? '#5A4385' : 'rgba(90,67,133,.14)', color: on ? '#FFFFFF' : '#2E2240' }}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="svlab">HOW DID YOU FIND US?</div>
          <div className="flex flex-wrap gap-2">
            {SOURCES.map((label, i) => {
              const on = srcFound === i;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSrcFound(i)}
                  aria-pressed={on}
                  className="svpill"
                  style={{ background: on ? '#5A4385' : '#FFFFFF', borderColor: on ? '#5A4385' : 'rgba(90,67,133,.14)', color: on ? '#FFFFFF' : '#2E2240' }}
                >
                  {label}
                </button>
              );
            })}
          </div>
          {cCall && (
            <div className="svin">
              <div className="svlab">FOR YOUR 20-MIN CALL</div>
              <div className="grid grid-cols-2 gap-2">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="First name" aria-label="First name" className="svinput" />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="WhatsApp +91" aria-label="WhatsApp number" className="svinput" />
              </div>
              <div className="text-[12px] text-[#6B5A78] mt-[6px]">Kept apart from your answers.</div>
            </div>
          )}
        </div>
      )}

      {/* s11: Gift & Share */}
      {step >= 11 && (
        <div className="svin">
          <div className="relative h-[210px]">
            {CONFETTI.map((c, idx) => (
              <span
                key={idx}
                className="svconf"
                style={{ left: c.left, background: c.bg, animationDelay: c.delay, animationDuration: c.dur }}
              />
            ))}
            <img src={IMG.tara} alt="" className="svjump absolute left-[6px] bottom-0 w-[120px] h-[132px] object-cover object-top rounded-[24px]" />
            <img src={IMG.gigi} alt="" className="svjump2 absolute right-[6px] bottom-0 w-[120px] h-[132px] object-cover object-top rounded-[24px]" />
            <div className="svpop absolute left-0 right-0 top-[18px] text-center">
              <div className="text-[34px] font-extrabold leading-none" style={{ fontFamily: "var(--font-baloo, 'Baloo 2'), sans-serif" }}>
                Chai’s ready!
              </div>
              <div className="text-[26px] font-bold text-[#A8365A]" style={{ fontFamily: "var(--font-caveat, 'Caveat'), cursive" }}>
                Thank you
              </div>
            </div>
          </div>

          <div className="svgift">
            <img src={IMG.prd04} alt="" className="w-full h-[130px] object-cover block" style={{ objectPosition: '50% 30%' }} />
            <div className="px-4 py-[14px]">
              <div className="text-[12px] font-extrabold tracking-[.14em] text-[#FFD37A]">UNLOCKED</div>
              <div className="text-[21px] font-extrabold leading-[1.12]" style={{ fontFamily: "var(--font-baloo, 'Baloo 2'), sans-serif" }}>
                Free Tara episode + a Talk Deck card
              </div>
              <a
                href="/course"
                onClick={() => {
                  if (responseId && resumeToken) {
                    surveyService.recordEvent(responseId, resumeToken, { event: 'gift_opened', step: 11 }).catch(() => {});
                  }
                }}
                className="flex items-center justify-center min-h-[48px] mt-[10px] rounded-full bg-white text-[#5A4385] font-extrabold no-underline"
              >
                Watch together
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="svpill mt-3 mx-auto flex border-[#5A4385] bg-white text-[#5A4385]"
          >
            {shared ? 'Link copied!' : 'Share with a parent friend'}
          </button>

          <div className="mt-[10px] text-[12px] text-[#6B5A78] text-center">
            {responseCode} ·{' '}
            {deleted ? (
              <span>Deleted</span>
            ) : (
              <a href="#delete" onClick={handleWithdraw} className="text-[#6B5A78] underline">
                delete my answers
              </a>
            )}
          </div>
        </div>
      )}
    </SurveyShell>
  );
}
