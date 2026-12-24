'use client';

import React from 'react';

const BUNTING_COLORS = ['#F7A8C4', '#FFD37A', '#C8B6F5', '#A8E0F0', '#F59BA0', '#B9E3C6'];

const BUNTING_FLAGS = Array.from({ length: 22 }, (_, i) => {
  const x = 32.7 + i * 65.45;
  const t = x / 1440;
  // Exact quadratic Bezier y along M0 6 Q 720 58 1440 6
  const y = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 58 + t * t * 6;
  return {
    x: Number(x.toFixed(1)),
    y: Number(y.toFixed(1)),
    fill: BUNTING_COLORS[i % BUNTING_COLORS.length],
    delay: `${((i % 5) * 0.3).toFixed(1)}s`,
  };
});

export function BuntingFlags() {
  return (
    <svg
      width={1440}
      height={80}
      viewBox="0 0 1440 80"
      className="absolute left-[80px] top-[36px] pointer-events-none"
      aria-hidden="true"
    >
      <path d="M0 6 Q 720.0 58 1440 6" stroke="#B48A5A" strokeWidth="2" fill="none" />
      {BUNTING_FLAGS.map((f, idx) => (
        <g key={idx} transform={`translate(${f.x} ${f.y})`}>
          <path
            className="ctflag"
            style={{ animationDelay: f.delay }}
            d="M-14 0 L14 0 L0 30 Z"
            fill={f.fill}
          />
        </g>
      ))}
    </svg>
  );
}

const SPARKLES = [
  { x: 520, y: 150, scale: 1.6, fill: '#F2B544', delay: '0s' },
  { x: 1180, y: 210, scale: 1.2, fill: '#C8B6F5', delay: '0.8s' },
  { x: 1470, y: 420, scale: 1.8, fill: '#F7A8C4', delay: '1.5s' },
  { x: 470, y: 640, scale: 1.1, fill: '#A8E0F0', delay: '0.4s' },
  { x: 1340, y: 700, scale: 1.4, fill: '#F2B544', delay: '1.1s' },
  { x: 140, y: 110, scale: 1.3, fill: '#F7A8C4', delay: '2s' },
  { x: 1530, y: 980, scale: 1.0, fill: '#C8B6F5', delay: '0.6s' },
  { x: 980, y: 1060, scale: 1.2, fill: '#F2B544', delay: '1.8s' },
];

export function TwinkleSparkles() {
  return (
    <svg
      width={1600}
      height={1131}
      viewBox="0 0 1600 1131"
      className="absolute inset-0 pointer-events-none"
      aria-hidden="true"
    >
      {SPARKLES.map((s, idx) => (
        <path
          key={idx}
          className="cttw"
          style={{ animationDelay: s.delay }}
          transform={`translate(${s.x} ${s.y}) scale(${s.scale})`}
          d="M0 -10 C1 -2 2 -1 10 0 C2 1 1 2 0 10 C-1 2 -2 1 -10 0 C-2 -1 -1 -2 0 -10Z"
          fill={s.fill}
        />
      ))}
    </svg>
  );
}

// Deterministic night sky stars matching the template's density and warmth
const NIGHT_STARS = Array.from({ length: 110 }, (_, i) => {
  const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
  const s3 = Math.sin(i * 419.2 + 371.9) * 43758.5453;
  const s4 = Math.sin(i * 71.7 + 91.3) * 43758.5453;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const r3 = s3 - Math.floor(s3);
  const r4 = s4 - Math.floor(s4);
  return {
    cx: Math.round(r1 * 1590 + 5),
    cy: Math.round(r2 * 1120 + 5),
    r: Number((0.8 + r3 * 1.4).toFixed(1)),
    opacity: Number((0.3 + r4 * 0.6).toFixed(2)),
  };
});

export function NightStarsLayer() {
  return (
    <svg
      width={1600}
      height={1131}
      viewBox="0 0 1600 1131"
      className="absolute inset-0 pointer-events-none"
      aria-hidden="true"
    >
      {NIGHT_STARS.map((st, idx) => (
        <circle
          key={idx}
          cx={st.cx}
          cy={st.cy}
          r={st.r}
          fill="#FFF6E8"
          opacity={st.opacity}
        />
      ))}
    </svg>
  );
}

const MEADOW_FLOWERS = [
  { x: 13.4, y: 53.3, h: 136.7, rx: 6.4, ry: 11.2, cr: 5.7, sw: 3.0, fill: '#F7A8C4', delay: '1.4s' },
  { x: 60.6, y: 109.5, h: 80.5, rx: 6.5, ry: 11.2, cr: 5.8, sw: 3.0, fill: '#C8B6F5', delay: '1.5s' },
  { x: 108.6, y: 116.3, h: 73.7, rx: 7.2, ry: 12.4, cr: 6.3, sw: 3.3, fill: '#FFD37A', delay: '0.9s' },
  { x: 148.6, y: 70.8, h: 119.2, rx: 7.2, ry: 12.5, cr: 6.4, sw: 3.3, fill: '#A8E0F0', delay: '0.1s' },
  { x: 205.8, y: 73.8, h: 116.2, rx: 7.7, ry: 13.3, cr: 6.8, sw: 3.6, fill: '#F59BA0', delay: '1.8s' },
  { x: 242.4, y: 83.3, h: 106.7, rx: 4.7, ry: 8.2, cr: 4.2, sw: 2.2, fill: '#F7A8C4', delay: '0.2s' },
  { x: 289.3, y: 121.2, h: 68.8, rx: 5.5, ry: 9.5, cr: 4.8, sw: 2.5, fill: '#C8B6F5', delay: '1.4s' },
  { x: 338.8, y: 84.0, h: 106.0, rx: 7.3, ry: 12.7, cr: 6.5, sw: 3.4, fill: '#FFD37A', delay: '1.9s' },
  { x: 386.0, y: 88.7, h: 101.3, rx: 6.8, ry: 11.7, cr: 6.0, sw: 3.1, fill: '#A8E0F0', delay: '0.8s' },
];

export function FlowerMeadow() {
  return (
    <svg
      width={400}
      height={190}
      viewBox="0 0 400 190"
      className="mt-[40px] pointer-events-none"
      aria-hidden="true"
    >
      <path d="M0 190 Q 100.0 164 200.0 178 T 400 172 V 190 Z" fill="#CFE8C9" />
      {MEADOW_FLOWERS.map((fl, idx) => (
        <g key={idx} transform={`translate(${fl.x} ${fl.y})`}>
          <g className="ctsway" style={{ animationDelay: fl.delay }}>
            <path
              d={`M0 0 C ${(fl.sw * 1.2).toFixed(1)} ${(fl.h * 0.4).toFixed(1)}, ${(-fl.sw * 1.2).toFixed(1)} ${(fl.h * 0.7).toFixed(1)}, 0 ${fl.h}`}
              stroke="#5E9C6B"
              strokeWidth={fl.sw}
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M0 ${(fl.h * 0.55).toFixed(1)} q ${(fl.rx * 1.9).toFixed(1)} ${(-fl.rx * 1.5).toFixed(1)} ${(fl.rx * 3.0).toFixed(1)} ${(-fl.rx * 0.4).toFixed(1)} q ${(-fl.rx * 1.5).toFixed(1)} ${(fl.rx * 1.5).toFixed(1)} ${(-fl.rx * 3.0).toFixed(1)} ${(fl.rx * 0.4).toFixed(1)}z`}
              fill="#7DBA86"
            />
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx={0}
                cy={-fl.ry}
                rx={fl.rx}
                ry={fl.ry}
                fill={fl.fill}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle r={fl.cr} fill="#F2B544" />
            <circle r={fl.cr * 0.44} cx={-fl.cr * 0.25} cy={-fl.cr * 0.25} fill="#FFF1C1" />
          </g>
        </g>
      ))}
    </svg>
  );
}

const SCALLOP_POINTS =
  '116.0,60.0 110.6,66.7 114.1,74.5 107.1,79.5 108.5,88.0 100.5,91.0 99.6,99.6 91.0,100.5 88.0,108.5 79.5,107.1 74.5,114.1 66.7,110.6 60.0,116.0 53.3,110.6 45.5,114.1 40.5,107.1 32.0,108.5 29.0,100.5 20.4,99.6 19.5,91.0 11.5,88.0 12.9,79.5 5.9,74.5 9.4,66.7 4.0,60.0 9.4,53.3 5.9,45.5 12.9,40.5 11.5,32.0 19.5,29.0 20.4,20.4 29.0,19.5 32.0,11.5 40.5,12.9 45.5,5.9 53.3,9.4 60.0,4.0 66.7,9.4 74.5,5.9 79.5,12.9 88.0,11.5 91.0,19.5 99.6,20.4 100.5,29.0 108.5,32.0 107.1,40.5 114.1,45.5 110.6,53.3';

export function ScallopedBadgeMedallion({
  label,
  fill,
  stroke,
  path,
}: {
  label: string;
  fill: string;
  stroke: string;
  path: string;
}) {
  return (
    <div className="ctpop flex flex-col items-center gap-[6px]">
      <svg width={132} height={132} viewBox="0 0 120 120" aria-hidden="true">
        <polygon points={SCALLOP_POINTS} fill={fill} />
        <circle
          cx={60}
          cy={60}
          r={44}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2}
          strokeDasharray="3 5"
          opacity={0.9}
        />
        <circle cx={60} cy={60} r={36} fill="#FFFFFF" />
        <g
          transform="translate(36 36) scale(2)"
          fill="none"
          stroke={stroke}
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={path} />
        </g>
      </svg>
      <div
        className="font-extrabold text-[19px] leading-[1.1] text-center"
        style={{ fontFamily: "var(--font-baloo-2), 'Baloo 2', sans-serif" }}
      >
        {label}
      </div>
    </div>
  );
}

export function WaxSeal() {
  return (
    <div
      className="absolute right-[78px] bottom-[74px] w-[190px] h-[190px] pointer-events-none"
      style={{ filter: 'drop-shadow(0 12px 22px rgba(46,34,64,.25))' }}
    >
      <svg width={190} height={190} viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <path
            id="sealc"
            d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0"
          />
        </defs>
        <circle cx={100} cy={100} r={96} fill="#A8365A" />
        <circle cx={100} cy={100} r={88} fill="none" stroke="#FFE7A3" strokeWidth={2} />
        <g className="ctspin">
          <text
            style={{ fontFamily: "var(--font-noto-sans), 'Noto Sans', sans-serif" }}
            fontSize="15"
            fontWeight="800"
            letterSpacing="4.2"
            fill="#FFE7A3"
          >
            <textPath href="#sealc">
              BRAVE · BRIGHT · BODY-WISE · BRAVE · BRIGHT ·{' '}
            </textPath>
          </text>
        </g>
        <circle
          cx={100}
          cy={100}
          r={56}
          fill="none"
          stroke="#FFE7A3"
          strokeWidth={1.5}
          strokeDasharray="2 4"
        />
        <g transform="translate(70 66) scale(2.5)" fill="#FFE7A3" stroke="none">
          <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
        </g>
      </svg>
    </div>
  );
}
