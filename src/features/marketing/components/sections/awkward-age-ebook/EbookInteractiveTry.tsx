'use client';

import {
  ACTIVITY_TABS,
  IMG_BASE,
  MOODS,
  MYTH_QUESTIONS,
  SCENARIOS,
  SORT_ITEMS,
} from './awkward-age-ebook-data';

interface EbookInteractiveTryProps {
  act: number;
  mi: number;
  ma: 'myth' | 'fact' | null;
  kit: Record<number, boolean>;
  sortDone: boolean;
  mood: number | null;
  moodNote: string;
  si: number;
  sa: number | null;
  stars: number;
  onSelectAct: (idx: number) => void;
  onAnswerMyth: (choice: 'myth' | 'fact') => void;
  onNextMyth: () => void;
  onToggleKit: (idx: number) => void;
  onCheckSort: () => void;
  onSelectMood: (idx: number) => void;
  onChangeMoodNote: (val: string) => void;
  onSelectScenarioOpt: (idx: number) => void;
  onNextScenario: () => void;
}

export function EbookInteractiveTry({
  act,
  mi,
  ma,
  kit,
  sortDone,
  mood,
  moodNote,
  si,
  sa,
  stars,
  onSelectAct,
  onAnswerMyth,
  onNextMyth,
  onToggleKit,
  onCheckSort,
  onSelectMood,
  onChangeMoodNote,
  onSelectScenarioOpt,
  onNextScenario,
}: EbookInteractiveTryProps) {
  const activeTab = ACTIVITY_TABS[act];
  const mt = MYTH_QUESTIONS[mi];
  const rightCount = SORT_ITEMS.filter((x, i) => x[1] === !!kit[i]).length;
  const kitCount = Object.values(kit).filter(Boolean).length;
  const scn = SCENARIOS[si];

  return (
    <section className="relative overflow-hidden bg-[#E3DAF5] py-[72px]">
      {/* Decorative shapes */}
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" className="absolute left-[87%] top-[79%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[79%] top-[87%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#F7B4C3" />
      </svg>
      <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" className="absolute left-[4%] top-[82%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFE08A" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="absolute left-[56%] top-[69%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" className="absolute left-[87%] top-[60%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#F7B4C3" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" className="absolute left-[48%] top-[56%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#FFE08A" />
      </svg>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" className="absolute left-[18%] top-[8%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" className="absolute left-[52%] top-[11%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#F7B4C3" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" className="absolute left-[46%] top-[84%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFE08A" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div id="try" className="scroll-mt-24" />
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Try it right here</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Four of the activities inside
          </h2>
          <p className="m-0 text-[18px] text-[#5E4B6B]">
            These are real kinds of activities from the eBook. Go on, play one.
          </p>
        </div>

        {/* Activity Tabs */}
        <div
          role="tablist"
          aria-label="Activities"
          className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2.5"
        >
          {ACTIVITY_TABS.map(([, title, sub, bg, ink], idx) => {
            const on = act === idx;
            return (
              <button
                key={title}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => onSelectAct(idx)}
                className="flex gap-3 items-center text-left min-h-[68px] py-2.5 px-[14px] rounded-[20px] text-[#3D2C4A] transition-all"
                style={
                  on
                    ? {
                        border: `2.5px solid ${ink}`,
                        background: '#FFFFFF',
                        boxShadow: '0 10px 24px rgba(61,44,74,.12)',
                      }
                    : {
                        border: '1.5px solid rgba(255,255,255,.6)',
                        background: 'rgba(255,255,255,.6)',
                      }
                }
              >
                <span
                  className="flex-none w-10 h-10 rounded-[12px] grid place-items-center font-black"
                  style={{ background: bg, color: ink }}
                >
                  {idx + 1}
                </span>
                <span>
                  <strong className="block">{title}</strong>
                  <span className="text-[13px] text-[#6E5B7A]">{sub}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive Tablet Frame */}
        <div className="bg-[#1E1530] rounded-[34px] p-[14px] shadow-[0_30px_60px_rgba(46,34,64,0.28)] max-w-[820px] w-full mx-auto">
          <div
            className="relative rounded-[22px] min-h-[420px] p-[26px] flex flex-col gap-4 overflow-hidden"
            style={{ background: activeTab[3] }}
          >
            <div className="flex justify-between items-center gap-2.5">
              <span className="bg-white/85 rounded-full py-1 px-3 text-[12px] font-black tracking-[0.08em]">
                CHAPTER {activeTab[5]} · {activeTab[1].toUpperCase()}
              </span>
              <span className="bg-white rounded-full py-1 px-3 text-[13px] font-extrabold">
                ✿ {stars} petals
              </span>
            </div>

            {/* 1. Myth or Fact */}
            {act === 0 && (
              <div key={`m-${mi}`} className="pop flex flex-col gap-[14px]">
                <span className="text-[13px] font-extrabold text-[#A8365A]">
                  Statement {mi + 1} of 3
                </span>
                <p className="m-0 font-['Fraunces',serif] font-extrabold text-[clamp(22px,2.6cqi,30px)] leading-[1.25]">
                  “{mt[0]}”
                </p>
                <div className="flex gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onAnswerMyth('myth')}
                    className={`flex-[1_1_160px] min-h-[64px] rounded-[18px] font-black text-[18px] transition-colors ${
                      ma === 'myth'
                        ? 'border-none bg-[#C2456A] text-white'
                        : 'border-2 border-[#E9DDE6] bg-white text-[#3D2C4A]'
                    }`}
                  >
                    Myth
                  </button>
                  <button
                    type="button"
                    onClick={() => onAnswerMyth('fact')}
                    className={`flex-[1_1_160px] min-h-[64px] rounded-[18px] font-black text-[18px] transition-colors ${
                      ma === 'fact'
                        ? 'border-none bg-[#2F7F62] text-white'
                        : 'border-2 border-[#E9DDE6] bg-white text-[#3D2C4A]'
                    }`}
                  >
                    Fact
                  </button>
                </div>

                {ma !== null && (
                  <>
                    <div className="pop bg-white rounded-[18px] py-[14px] px-4 flex gap-3 items-start">
                      <span
                        className="flex-none w-9 h-9 rounded-full text-white grid place-items-center font-black"
                        style={{ background: ma === mt[1] ? '#2F7F62' : '#C2456A' }}
                      >
                        {ma === mt[1] ? '✓' : '!'}
                      </span>
                      <span>
                        <strong>
                          {ma === mt[1]
                            ? `You got it! It’s a ${mt[1]}.`
                            : `Not quite. It’s a ${mt[1]}.`}
                        </strong>
                        <br />
                        {mt[2]}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onNextMyth}
                      className="self-end min-h-[48px] px-5 rounded-full border-none bg-[#3D2C4A] text-white font-extrabold"
                    >
                      {mi < 2 ? 'Next statement' : 'Start again'}
                    </button>
                  </>
                )}
              </div>
            )}

            {/* 2. Sort It */}
            {act === 1 && (
              <div className="pop flex flex-col gap-[14px]">
                <p className="m-0 font-['Fraunces',serif] font-extrabold text-[24px]">
                  Pack Gigi’s school period kit. Tap what belongs in it.
                </p>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
                  {SORT_ITEMS.map(([label, isCorrect], idx) => {
                    const on = !!kit[idx];
                    let styleClass =
                      'border-2 border-dashed border-[#D9C8D3] bg-white text-[#3D2C4A]';
                    if (sortDone) {
                      styleClass =
                        isCorrect === on
                          ? 'border-2 border-[#2F7F62] bg-[#EEF8F1] text-[#14523E]'
                          : 'border-2 border-[#C2456A] bg-[#FDEFF0] text-[#A8365A]';
                    } else if (on) {
                      styleClass = 'border-2 border-[#8A6410] bg-[#FFF4C7] text-[#3D2C4A]';
                    }

                    return (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={on}
                        onClick={() => onToggleKit(idx)}
                        className={`min-h-[64px] rounded-[18px] font-extrabold text-[15px] flex gap-2 items-center justify-center transition-colors ${styleClass}`}
                      >
                        {on ? '✓' : '+'} {label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-3 items-center flex-wrap justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      aria-hidden="true"
                      className="w-[70px] h-[56px] rounded-[12px_12px_18px_18px] bg-[#F4A3B4] relative shadow-[inset_0_-8px_0_rgba(0,0,0,0.08)]"
                    >
                      <span className="absolute left-1/2 -top-2.5 w-[30px] h-[14px] -ml-[15px] border-4 border-[#C2456A] border-b-0 rounded-t-[12px]" />
                    </div>
                    <strong>{kitCount} in the kit</strong>
                  </div>
                  <button
                    type="button"
                    onClick={onCheckSort}
                    className="min-h-[48px] px-5 rounded-full border-none bg-[#3D2C4A] text-white font-extrabold"
                  >
                    Check my kit
                  </button>
                </div>

                {sortDone && (
                  <div className="pop bg-white rounded-[18px] py-[14px] px-4">
                    <strong>
                      {rightCount === 6
                        ? 'Perfect kit! Gigi is ready for anything.'
                        : `${rightCount} of 6 right. Try again!`}
                    </strong>
                    <br />
                    Pads, spare underwear, wipes and a small bag for disposal. Lip gloss and comics are nice, but not for this kit.
                  </div>
                )}
              </div>
            )}

            {/* 3. Mood Check-in */}
            {act === 2 && (
              <div className="pop flex flex-col gap-[14px]">
                <p className="m-0 font-['Fraunces',serif] font-extrabold text-[24px]">
                  How are you feeling today?
                </p>
                <div role="radiogroup" aria-label="Feelings" className="flex flex-wrap gap-2.5">
                  {MOODS.map(([label, color], idx) => {
                    const on = mood === idx;
                    const mouthClass =
                      idx === 0 || idx === 4
                        ? 'border-b-[3px] border-[#3D2C4A] rounded-b-[10px]'
                        : idx === 2 || idx === 3
                          ? 'border-t-[3px] border-[#3D2C4A] rounded-t-[10px] top-[28px]'
                          : 'border-b-[3px] border-[#3D2C4A] w-[12px]';

                    return (
                      <button
                        key={label}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => onSelectMood(idx)}
                        className="flex flex-col items-center gap-1.5 min-w-[92px] min-h-[92px] p-2.5 rounded-[20px] font-extrabold text-[#3D2C4A] transition-colors"
                        style={
                          on
                            ? { border: '2.5px solid #24735A', background: '#FFFFFF' }
                            : { border: '1.5px solid rgba(255,255,255,.7)', background: 'rgba(255,255,255,.6)' }
                        }
                      >
                        <span
                          aria-hidden="true"
                          className="w-[42px] h-[42px] rounded-full relative"
                          style={{ background: color }}
                        >
                          <span className="absolute left-[11px] top-[14px] w-[5px] h-[5px] rounded-full bg-[#3D2C4A]" />
                          <span className="absolute right-[11px] top-[14px] w-[5px] h-[5px] rounded-full bg-[#3D2C4A]" />
                          <span
                            className={`absolute left-[13px] top-6 w-4 h-2 ${mouthClass}`}
                          />
                        </span>
                        {label}
                      </button>
                    );
                  })}
                </div>

                {mood !== null && (
                  <div className="pop bg-white rounded-[18px] py-[14px] px-4 flex flex-col gap-2.5">
                    <span>
                      <strong>Gigi’s tip:</strong> {MOODS[mood][2]}
                    </span>
                    <label className="flex flex-col gap-1.5 text-[13px] font-extrabold">
                      My private note
                      <textarea
                        rows={2}
                        value={moodNote}
                        onChange={(e) => onChangeMoodNote(e.target.value)}
                        className="rounded-[12px] border-[1.5px] border-[#E9DDE6] p-2.5 text-[15px] font-normal text-[#3D2C4A]"
                      />
                    </label>
                    <span className="inline-flex gap-1.5 items-center text-[12px] font-bold text-[#24735A]">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#24735A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3" />
                      </svg>
                      Only she sees her notes. Parents never do.
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* 4. What would you do? */}
            {act === 3 && (
              <div key={`s-${si}`} className="pop flex flex-col gap-[14px]">
                <span className="text-[13px] font-extrabold text-[#5A4385]">
                  Situation {si + 1} of 2
                </span>
                <p className="m-0 font-['Fraunces',serif] font-extrabold text-[clamp(21px,2.4cqi,28px)] leading-[1.25]">
                  {scn[0]}
                </p>
                <div className="flex flex-col gap-2.5">
                  {scn[1].map(([label, , isBest], idx) => {
                    let styleClass = 'border-2 border-[#E9DDE6] bg-white';
                    if (sa !== null) {
                      if (isBest) styleClass = 'border-[2.5px] border-[#2F7F62] bg-[#EEF8F1]';
                      else if (sa === idx) styleClass = 'border-[2.5px] border-[#C2456A] bg-[#FDEFF0]';
                      else styleClass = 'border-2 border-[#E9DDE6] bg-white opacity-60';
                    }
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => onSelectScenarioOpt(idx)}
                        className={`min-h-[56px] py-2.5 px-4 rounded-[16px] text-left font-extrabold text-[16px] flex gap-2.5 items-center text-[#3D2C4A] transition-colors ${styleClass}`}
                      >
                        <span className="flex-none w-[30px] h-[30px] rounded-full bg-white border-2 border-[#C2B0EA] grid place-items-center font-black">
                          {'ABC'[idx]}
                        </span>
                        {label}
                      </button>
                    );
                  })}
                </div>

                {sa !== null && (
                  <>
                    <div className="pop bg-white rounded-[18px] py-[14px] px-4 flex gap-3 items-center">
                      <span className="flex-none w-[44px] h-[44px] rounded-full overflow-hidden bg-[#CDBDF0]">
                        <img
                          src={`${IMG_BASE}/cover-aa.webp`}
                          alt=""
                          className="w-full h-full object-cover object-[50%_60%]"
                        />
                      </span>
                      <span>
                        <strong>Gigi says:</strong> {scn[1][sa][1]}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onNextScenario}
                      className="self-end min-h-[48px] px-5 rounded-full border-none bg-[#3D2C4A] text-white font-extrabold"
                    >
                      {si === 0 ? 'Next situation' : 'Start again'}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <p className="m-0 text-center text-[14px] text-[#6E5B7A]">
          Petals she earns here are just for fun. In the eBook, every activity follows a chapter of the story.
        </p>
      </div>
    </section>
  );
}
