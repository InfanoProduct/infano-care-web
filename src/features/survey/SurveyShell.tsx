'use client';

import React from 'react';
import Link from 'next/link';
import { KadakCupSvg, TickSvg } from './SurveyIcons';
import './survey.css';

interface SurveyShellProps {
  step: number;
  totalSteps: number;
  line: string;
  blocked: boolean;
  isDone: boolean;
  savedLabel: string;
  nextLabel: string;
  onBack: () => void;
  onNext: () => void;
  onRestart: () => void;
  children: React.ReactNode;
}

export function SurveyShell({
  step,
  totalSteps,
  line,
  blocked,
  isDone,
  savedLabel,
  nextLabel,
  onBack,
  onNext,
  onRestart,
  children,
}: SurveyShellProps) {
  const pct = Math.round((step / totalSteps) * 100);
  const teaY = Math.round(86 - (step / totalSteps) * 56);
  const mouth = isDone
    ? 'M38 64c6 8 22 8 28 0'
    : blocked
    ? 'M42 66h20'
    : 'M40 64c5 5 19 5 24 0';
  const stepLabel = step === 0 ? 'Welcome' : isDone ? 'All done' : `Step ${step} of ${totalSteps - 1}`;
  const timeLeft = isDone
    ? 'Chai: full'
    : `~${Math.max(1, Math.round((totalSteps - step) * 0.4))} min left`;

  return (
    <div
      className="sv min-h-[100dvh] w-full flex flex-col"
      style={{
        fontFamily: "var(--font-noto, 'Noto Sans'), system-ui, sans-serif",
        color: '#2E2240',
        background: 'linear-gradient(180deg, #FFF6EC 0%, #FDEFF3 100%)',
      }}
    >
      {/* Top Brand & Progress Bar */}
      <header className="sticky top-0 z-20 w-full backdrop-blur-md bg-[#FFF6EC]/90 border-b border-[#F1E3D6]/70">
        <div className="max-w-4xl mx-auto h-[76px] md:h-[84px] flex items-center gap-3 md:gap-5 px-4 md:px-6">
          <Link href="/" aria-label="Infano.care Home" className="flex-none flex items-center">
            <img
              src="/logo/infano-logo-for-light-bg.png"
              alt="Infano.care"
              className="h-11 md:h-14 w-auto object-contain"
            />
          </Link>

          {step > 0 && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="flex-none w-[40px] h-[40px] rounded-full border border-[#E7D3C2] bg-white flex items-center justify-center shadow-xs hover:bg-[#FFF6EC]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2E2240" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
          )}

          <div className="flex-1 min-w-0">
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label="Survey progress"
              className="h-[10px] rounded-full overflow-hidden"
              style={{ background: '#F1E3D6' }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${pct}%`,
                  background: 'linear-gradient(90deg,#E2A673,#C8814A)',
                  transition: 'width .5s cubic-bezier(.3,1.3,.5,1)',
                }}
              />
            </div>
            <div className="flex justify-between text-[11.5px] font-bold mt-[4px]" style={{ color: '#8A6E5A' }}>
              <span>{stepLabel}</span>
              <span>{timeLeft}</span>
            </div>
          </div>

          <div
            className="flex-none inline-flex items-center gap-[4px] rounded-full bg-white px-[10px] py-[6px] text-[11.5px] font-extrabold shadow-xs"
            style={{ color: '#2F6B3B' }}
          >
            <TickSvg size={12} color="#2F6B3B" />
            <span className="hidden sm:inline">{savedLabel}</span>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-6 pt-4 pb-28 flex flex-col">
        {/* Kadak Mascot + Speech Bubble */}
        <div className="flex items-center gap-2 md:gap-3 mb-4">
          <div className="svbob flex-none">
            <KadakCupSvg teaY={teaY} mouth={mouth} />
          </div>
          <div
            key={step}
            className="svin flex-1 min-w-0 bg-white rounded-[18px_18px_18px_4px] px-4 py-3 text-[14px] md:text-[15px] leading-[1.4] font-semibold"
            style={{ boxShadow: '0 6px 14px rgba(46,34,64,.07)' }}
          >
            {line}
          </div>
        </div>

        {/* Step Content */}
        <div className="flex-1">{children}</div>
      </main>

      {/* Sticky Footer CTA */}
      <footer
        className="sticky bottom-0 z-20 w-full backdrop-blur-md border-t border-[#F1E3D6]/70"
        style={{ background: 'rgba(253, 239, 243, 0.92)' }}
      >
        <div className="max-w-md mx-auto px-4 py-3 md:py-4">
          {!isDone ? (
            <button
              type="button"
              onClick={onNext}
              disabled={blocked}
              className="w-full min-h-[54px] rounded-full border-0 text-white font-extrabold text-[19px] md:text-[20px]"
              style={{
                fontFamily: "var(--font-baloo, 'Baloo 2'), sans-serif",
                background: blocked ? '#C9BBD6' : '#A8365A',
                boxShadow: blocked ? 'none' : '0 12px 24px rgba(168,54,90,.3)',
                transition: 'background .2s',
              }}
            >
              {nextLabel}
            </button>
          ) : (
            <button
              type="button"
              onClick={onRestart}
              className="w-full min-h-[54px] rounded-full border-2 border-[#5A4385] bg-white text-[#5A4385] font-extrabold text-[18px]"
              style={{ fontFamily: "var(--font-baloo, 'Baloo 2'), sans-serif" }}
            >
              Start again
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
