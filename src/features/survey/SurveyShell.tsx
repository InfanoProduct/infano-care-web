'use client';

import React from 'react';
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
      className="min-h-screen w-full flex items-center justify-center sm:py-6 sm:px-4"
      style={{ background: 'linear-gradient(180deg, #FBF4EE 0%, #F8E8EE 100%)' }}
    >
      <div
        className="sv w-full sm:w-[390px] h-[100dvh] sm:h-[844px] sm:rounded-[32px] sm:shadow-[0_24px_60px_rgba(46,34,64,0.18)] sm:border sm:border-white/70 relative overflow-hidden flex flex-col"
        style={{
          fontFamily: "var(--font-noto, 'Noto Sans'), system-ui, sans-serif",
          color: '#2E2240',
          background: 'linear-gradient(180deg, #FFF6EC 0%, #FDEFF3 100%)',
        }}
      >
        {/* Top bar */}
        <div className="flex-none h-[60px] flex items-center gap-[10px] px-[14px]">
          <button
            type="button"
            onClick={onBack}
            disabled={step === 0}
            aria-label="Back"
            className="flex-none w-[44px] h-[44px] rounded-full border-0 flex items-center justify-center"
            style={{ background: step === 0 ? 'transparent' : '#FFFFFF' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2E2240" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>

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
            className="flex-none inline-flex items-center gap-[4px] rounded-full bg-white px-[9px] py-[5px] text-[11px] font-extrabold"
            style={{ color: '#2F6B3B' }}
          >
            <TickSvg size={12} color="#2F6B3B" />
            {savedLabel}
          </div>
        </div>

        {/* Kadak Mascot + Speech Bubble */}
        <div className="flex-none px-[16px] pb-[4px] flex items-center gap-[4px]">
          <div className="svbob flex-none">
            <KadakCupSvg teaY={teaY} mouth={mouth} />
          </div>
          <div
            key={step}
            className="svin flex-1 min-w-0 bg-white rounded-[18px_18px_18px_4px] px-[12px] py-[8px] text-[13.5px] leading-[1.35] font-semibold"
            style={{ boxShadow: '0 6px 14px rgba(46,34,64,.07)' }}
          >
            {line}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="svscroll flex-1 min-h-0 overflow-y-auto px-[18px] pt-[6px] pb-[22px]">
          {children}
        </div>

        {/* Sticky Footer CTA */}
        <div
          className="flex-none px-[18px] pt-[10px] pb-[20px]"
          style={{ background: '#FDEFF3', boxShadow: '0 -10px 20px rgba(253,239,243,.9)' }}
        >
          {!isDone ? (
            <button
              type="button"
              onClick={onNext}
              disabled={blocked}
              className="w-full min-h-[56px] rounded-full border-0 text-white font-extrabold text-[20px]"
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
              className="w-full min-h-[56px] rounded-full border-2 border-[#5A4385] bg-white text-[#5A4385] font-extrabold text-[18px]"
              style={{ fontFamily: "var(--font-baloo, 'Baloo 2'), sans-serif" }}
            >
              Start again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
