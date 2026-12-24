'use client';

import React, { forwardRef, useEffect, useRef, useState } from 'react';
import {
  CERTIFICATE_BADGES,
  CERTIFICATE_PROMISES,
  CERTIFICATE_THEMES,
  CERT_HEIGHT,
  CERT_WIDTH,
  type CertificateArtworkProps,
} from './certificate/certificate-config';
import {
  BuntingFlags,
  FlowerMeadow,
  NightStarsLayer,
  ScallopedBadgeMedallion,
  TwinkleSparkles,
  WaxSeal,
} from './certificate/certificate-decorations';
import './certificate/certificate-artwork.css';

export type { CertificateArtworkProps, CertificateTheme } from './certificate/certificate-config';
export { CERTIFICATE_PROMISES, CERTIFICATE_THEMES } from './certificate/certificate-config';

export const CertificateArtwork = forwardRef<HTMLDivElement, CertificateArtworkProps>(
  function CertificateArtwork(
    {
      recipientName,
      courseTitle,
      certificateCode,
      issuedAt,
      petals = 340,
      lessonsCount = 15,
      badgesCount = 4,
      theme = 'bloom',
      promise = CERTIFICATE_PROMISES[0],
      founderName = 'Infano Care',
      motion = true,
      verifyLabel = 'infano.care/verify/certificate',
    },
    ref
  ) {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(0.6);

    // Keep exact 1600×1131 pixel-perfect layout scaled responsively to container width
    useEffect(() => {
      const el = wrapperRef.current;
      if (!el) return;

      const update = () => {
        const w = el.clientWidth;
        if (w > 0) setScale(Math.min(1, w / CERT_WIDTH));
      };
      update();

      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    const t = CERTIFICATE_THEMES[theme] || CERTIFICATE_THEMES.bloom;

    const formattedDate = new Date(issuedAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const statsText = `${lessonsCount} lessons · ${badgesCount} badges · ${petals} petals`;

    // Scale down very long names gracefully so they stay on one elegant line
    const nameLen = (recipientName || '').trim().length;
    const nameFontSize = nameLen > 20 ? 74 : nameLen > 14 ? 96 : nameLen > 10 ? 114 : 132;

    return (
      <div
        ref={wrapperRef}
        data-cert-outer
        className="relative mx-auto w-full max-w-[1000px] overflow-hidden rounded-[18px] shadow-2xl"
        style={{ height: `${Math.round(CERT_HEIGHT * scale)}px` }}
      >
        <div
          data-cert-scale
          style={{
            width: `${CERT_WIDTH}px`,
            height: `${CERT_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {/* Export Target Ref — exact 1600×1131 unscaled A4 landscape canvas */}
          <div
            ref={ref}
            className={`ct relative overflow-hidden w-[1600px] h-[1131px] select-none ${
              motion ? '' : 'ct-static'
            }`}
            style={{ background: t.bg, color: t.ink, fontFamily: "var(--font-noto-sans), 'Noto Sans', system-ui, sans-serif" }}
          >
            <div className={motion ? 'absolute inset-0' : 'still absolute inset-0'}>
              {/* Theme Background Layers */}
              {t.stars && <NightStarsLayer />}
              <div
                className="absolute -left-[180px] -top-[200px] w-[720px] h-[720px] rounded-full blur-[30px] pointer-events-none"
                style={{ background: t.glow1 }}
              />
              <div
                className="absolute -right-[160px] -bottom-[260px] w-[760px] h-[760px] rounded-full blur-[30px] pointer-events-none"
                style={{ background: t.glow2 }}
              />

              {/* Double Rounded Ornamental Frame */}
              <div
                className="absolute inset-[34px] rounded-[40px] border-[3px] pointer-events-none"
                style={{ borderColor: t.frame }}
              />
              <div
                className="absolute inset-[48px] rounded-[30px] border-[1.5px] border-dashed pointer-events-none"
                style={{ borderColor: t.frame2 }}
              />

              {/* Festive Bunting & Sparkles */}
              <BuntingFlags />
              <TwinkleSparkles />

              {/* Left Column: Gigi Avatar + Ribbon + Promise Card + Meadow */}
              <div className="absolute left-[92px] top-[120px] w-[400px] flex flex-col items-center gap-[22px]">
                <div className="relative w-[320px] h-[320px]">
                  <div
                    className="ctrim absolute inset-0 rounded-full"
                    style={{
                      background:
                        'conic-gradient(from 0deg,#C8B6F5,#A8E0F0,#FFD37A,#F7A8C4,#C8B6F5)',
                    }}
                  />
                  <div className="absolute inset-[12px] rounded-full bg-white" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/certificate/gigi-guide.webp"
                    alt="Gigi, her guide through the course"
                    className="absolute inset-[22px] w-[276px] h-[276px] rounded-full object-cover"
                  />

                  {/* Speech Bubble */}
                  <div
                    className="ctbob absolute -right-[78px] -top-[8px] bg-white text-[#2E2240] rounded-[22px_22px_22px_4px] px-[18px] py-[12px] text-[30px] font-bold leading-none whitespace-nowrap"
                    style={{ boxShadow: '0 10px 24px rgba(46,34,64,.16)', fontFamily: "var(--font-caveat), 'Caveat', cursive" }}
                  >
                    So proud of you!
                  </div>

                  {/* Notched Ribbon */}
                  <div className="absolute left-1/2 -bottom-[26px] -translate-x-1/2 flex items-center">
                    <svg width={34} height={44} viewBox="0 0 34 44" aria-hidden="true">
                      <path d="M34 4 L0 4 L10 22 L0 40 L34 40 Z" fill={t.ribbon2} />
                    </svg>
                    <div
                      className="text-white px-[22px] py-[10px] font-extrabold text-[20px] tracking-[0.06em] whitespace-nowrap"
                      style={{
                        background: t.ribbon,
                        boxShadow: '0 8px 18px rgba(46,34,64,.2)',
                        fontFamily: "var(--font-baloo-2), 'Baloo 2', sans-serif",
                      }}
                    >
                      HERNEXT · FOUNDATION
                    </div>
                    <svg width={34} height={44} viewBox="0 0 34 44" aria-hidden="true">
                      <path d="M0 4 L34 4 L24 22 L34 40 L0 40 Z" fill={t.ribbon2} />
                    </svg>
                  </div>
                </div>

                {/* Promise Card */}
                <div
                  className="mt-[34px] w-[360px] rounded-[26px] px-[26px] pt-[22px] pb-[24px] relative"
                  style={{
                    background: t.card,
                    boxShadow: '0 14px 30px rgba(46,34,64,.10)',
                  }}
                >
                  <div
                    className="text-[13px] font-extrabold tracking-[0.14em]"
                    style={{ color: t.accent2 }}
                  >
                    HER PROMISE TO HERSELF
                  </div>
                  <div
                    className="font-bold text-[34px] leading-[1.08] mt-[8px]"
                    style={{ color: t.cardInk, fontFamily: "var(--font-caveat), 'Caveat', cursive" }}
                  >
                    “{promise}”
                  </div>
                  <svg
                    width={40}
                    height={40}
                    viewBox="0 0 24 24"
                    className="absolute right-[18px] -top-[18px]"
                    aria-hidden="true"
                  >
                    <path
                      d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"
                      fill="#F59BA0"
                    />
                  </svg>
                </div>

                {/* Swaying Flower Meadow */}
                <FlowerMeadow />
              </div>

              {/* Right Column: Title, Recipient, Badges, Signatures */}
              <div className="absolute left-[556px] top-[124px] w-[960px] flex flex-col gap-[20px]">
                {/* Header Brand Row + Stats Pill */}
                <div
                  className="flex items-center gap-[14px] text-[15px] font-extrabold tracking-[0.2em]"
                  style={{ color: t.sub }}
                >
                  <span
                    className="text-[26px] tracking-normal font-extrabold"
                    style={{ color: t.accent, fontFamily: "var(--font-baloo-2), 'Baloo 2', sans-serif" }}
                  >
                    infano
                  </span>
                  <span
                    className="w-[6px] h-[6px] rounded-full"
                    style={{ background: t.accent2 }}
                  />
                  <span>GIRLHOOD: HERNEXT</span>

                  <div
                    className="ml-auto flex gap-[8px] items-center rounded-full px-[16px] py-[9px] text-[14px] font-extrabold tracking-normal"
                    style={{
                      background: t.card,
                      color: t.cardInk,
                      boxShadow: '0 8px 20px rgba(46,34,64,.1)',
                    }}
                  >
                    <svg
                      width={20}
                      height={20}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#5E9C6B"
                      strokeWidth={2.4}
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <circle cx={12} cy={12} r={10} />
                      <path d="M8 12.5l2.6 2.6L16 9.5" />
                    </svg>
                    {statsText}
                  </div>
                </div>

                {/* Title Block */}
                <div className="relative h-[176px]">
                  <div
                    className="foil font-black text-[116px] leading-none tracking-[-0.02em]"
                    style={{ fontFamily: "var(--font-fraunces), 'Fraunces', serif" }}
                  >
                    Certificate
                  </div>
                  <div
                    className="absolute left-[420px] top-[96px] font-bold text-[82px] leading-none -rotate-[4deg]"
                    style={{ color: t.accent2, fontFamily: "var(--font-caveat), 'Caveat', cursive" }}
                  >
                    of Confidence
                  </div>
                </div>

                <div
                  className="text-[22px] font-semibold mt-[4px]"
                  style={{ color: t.sub }}
                >
                  proudly celebrates
                </div>

                {/* Recipient Name + Golden Wave Underline */}
                <div className="relative">
                  <div
                    data-cert-name
                    className="inline-block italic font-bold leading-[1.02] tracking-[-0.01em] pr-[20px] whitespace-nowrap"
                    style={{
                      fontFamily: "var(--font-fraunces), 'Fraunces', serif",
                      fontSize: `${nameFontSize}px`,
                      ...(motion
                        ? {
                            backgroundImage: `linear-gradient(90deg, ${t.accent}, ${t.accent2})`,
                            WebkitBackgroundClip: 'text',
                            backgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            color: 'transparent',
                          }
                        : {
                            backgroundImage: 'none',
                            WebkitBackgroundClip: 'border-box',
                            backgroundClip: 'border-box',
                            WebkitTextFillColor: t.accent2,
                            color: t.accent2,
                          }),
                    }}
                  >
                    {recipientName}
                  </div>
                  <svg
                    width={560}
                    height={30}
                    viewBox="0 0 560 30"
                    className="block -mt-[6px]"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 18 C 120 2, 260 30, 380 14 S 520 6, 556 16"
                      stroke="#F2B544"
                      strokeWidth={6}
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Achievement Line */}
                <div
                  className="text-[23px] leading-[1.5] max-w-[900px]"
                  style={{ color: t.ink }}
                >
                  who travelled all <b>4 chapters</b> and <b>{lessonsCount} lessons</b> of{' '}
                  <b>{courseTitle}</b>, and now knows her body, her rights and her worth.
                </div>

                {/* 4 Scalloped World Badge Medallions */}
                <div className="grid grid-cols-4 gap-[18px] mt-[10px] max-w-[760px]">
                  {CERTIFICATE_BADGES.map((badge) => (
                    <ScallopedBadgeMedallion
                      key={badge.id}
                      label={badge.label}
                      fill={badge.fill}
                      stroke={badge.stroke}
                      path={badge.path}
                    />
                  ))}
                </div>

                {/* Signatures & Issue Date / Verification Row */}
                <div className="flex items-end gap-[34px] mt-[30px]">
                  <div className="flex flex-col gap-[4px] w-[190px]">
                    <div
                      className="font-bold text-[44px] leading-[0.9]"
                      style={{ color: t.accent, fontFamily: "var(--font-caveat), 'Caveat', cursive" }}
                    >
                      Gigi
                    </div>
                    <div className="h-[2px]" style={{ background: t.line }} />
                    <div
                      className="text-[14px] font-bold"
                      style={{ color: t.sub }}
                    >
                      Gigi, her guide
                    </div>
                  </div>

                  <div className="flex flex-col gap-[4px] w-[250px]">
                    <div
                      className="font-bold text-[36px] whitespace-nowrap leading-[0.9]"
                      style={{ color: t.accent, fontFamily: "var(--font-caveat), 'Caveat', cursive" }}
                    >
                      {founderName}
                    </div>
                    <div className="h-[2px]" style={{ background: t.line }} />
                    <div
                      className="text-[14px] font-bold"
                      style={{ color: t.sub }}
                    >
                      Founder, Infano
                    </div>
                  </div>

                  <div className="flex flex-col gap-[4px] w-[280px]">
                    <div
                      className="text-[14px] font-bold"
                      style={{ color: t.sub }}
                    >
                      Earned on
                    </div>
                    <div
                      className="font-extrabold text-[26px] leading-[1.1]"
                      style={{ fontFamily: "var(--font-baloo-2), 'Baloo 2', sans-serif" }}
                    >
                      {formattedDate}
                    </div>
                    <div
                      className="text-[12.5px] font-semibold"
                      style={{ color: t.sub }}
                    >
                      No. {certificateCode} · {verifyLabel}
                    </div>
                  </div>
                </div>
              </div>

              {/* Rotating Wax/Gold Seal */}
              <WaxSeal />
            </div>
          </div>
        </div>
      </div>
    );
  }
);
