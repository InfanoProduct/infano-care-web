'use client';

import { useState } from 'react';
import { VOICES_TESTIMONIALS } from './home-data';

type FilterTab = 'all' | 'parent' | 'girl' | 'school';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'Everyone' },
  { key: 'parent', label: 'Parents' },
  { key: 'girl', label: 'Girls' },
  { key: 'school', label: 'Schools' },
];

const IMPACT_METRICS = [
  { value: '3,500+', label: 'girls learning with Infano', color: '#C2456A' },
  { value: '20+', label: 'partner schools', color: '#5A4385' },
  { value: '4.9/5', label: 'parent rating', color: '#1F6B50' },
  { value: '4+', label: 'experts on our council', color: '#7A5A10' },
];

export function HomeChapterEightVoicesSection() {
  const [filter, setFilter] = useState<FilterTab>('all');

  const visibleQuotes = VOICES_TESTIMONIALS.filter(
    (item) => filter === 'all' || item.who === filter
  ).slice(0, 3);

  return (
    <section className="relative overflow-hidden bg-white py-24">
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="pointer-events-none absolute left-[31%] top-[66%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#C2456A" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" className="pointer-events-none absolute left-[31%] top-[31%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#8E73C9" />
      </svg>
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" className="pointer-events-none absolute left-[50%] top-[72%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#2F7F62" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6 flex flex-col gap-9">
        <div className="hm-rv max-w-[760px] mx-auto text-center">
          <div className="font-hand text-[28px] text-[#C2456A]">Chapter eight: in their words</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]">
            What families and schools tell us.
          </h2>
        </div>

        {/* Filter Pills */}
        <div className="hm-rv flex justify-center gap-2 flex-wrap">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                aria-pressed={active}
                className={`min-h-[46px] px-[18px] rounded-full font-extrabold text-[15px] cursor-pointer transition-colors ${
                  active
                    ? 'border-none bg-[#3D2C4A] text-white'
                    : 'border-[1.5px] border-[#E9DDE6] bg-white text-[#3D2C4A] hover:bg-[#FDEFF0]/50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Quote Cards */}
        <div className="hm-rv grid grid-cols-1 md:grid-cols-3 gap-[18px]">
          {visibleQuotes.map((item) => (
            <figure
              key={`${filter}-${item.name}-${item.city}`}
              style={{
                background: item.bg,
                transform: `rotate(${item.rotation})`,
              }}
              className="hm-fade hm-lift2 m-0 relative rounded-[30px_30px_30px_8px] px-6 pt-7 pb-[22px]"
            >
              <span
                aria-hidden="true"
                className="absolute left-5 -top-[18px] font-fraunces font-black text-[90px] leading-none text-[#3D2C4A]/18"
              >
                “
              </span>
              <blockquote className="m-0 text-[18px] font-semibold leading-[1.5] text-[#3D2C4A]">
                {item.quote}
              </blockquote>
              <figcaption className="mt-3.5 text-[14px] text-[#3D2C4A]">
                <strong>{item.name}</strong> · {item.city}
              </figcaption>
            </figure>
          ))}
        </div>

        {/* 4 Metric Cards */}
        <div className="hm-rv grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {IMPACT_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="text-center bg-white border border-[#F1E4E8] rounded-[24px] p-5"
            >
              <strong
                style={{ color: metric.color }}
                className="block font-fraunces text-[38px] sm:text-[42px] leading-none"
              >
                {metric.value}
              </strong>
              <span className="mt-1.5 block text-[14px] font-bold text-[#3D2C4A]">
                {metric.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
