import type { CSSProperties, ReactNode } from 'react';
import { BADGE_ICONS } from '@/lib/rewards/data';

export const ICONS = {
  home: 'M3 11l9-7 9 7v9H3zM9 20v-6h6v6',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  bag: 'M6 7h12l-1 13H7zM9 7a3 3 0 0 1 6 0',
  gift: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
  help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9a2.5 2.5 0 1 1 3 2.5c-.6.2-.5.8-.5 1.5M12 17h.1',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  lib: 'M4 4h4v16H4zM10 4h4v16h-4zM16 5l4 1-3 14-4-1z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  play: 'M8 5v14l11-7z',
  chevR: 'M9 6l6 6-6 6',
  check: 'M5 12l5 5L20 7',
  out: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
};

export function Icon({ d, size = 20, className = '', stroke = 'currentColor', width = 2 }: { d: string; size?: number; className?: string; stroke?: string; width?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

/** The petal currency mark. */
export function Petal({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-12 -12 24 24" aria-hidden="true" className="flex-none">
      <g fill="#F4A3B4">{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} rx="3.6" ry="6" cy="-5" transform={`rotate(${r})`} />)}</g>
      <circle r="3" fill="#FFD08A" />
    </svg>
  );
}

export function Flower({ size = 24, colors = ['#F4A3B4', '#C2B0EA', '#8ED1A8', '#FFD08A', '#8EBFE0'] }: { size?: number; colors?: string[] }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <g transform="translate(20 20)">{[0, 72, 144, 216, 288].map((r, i) => <ellipse key={r} rx="6" ry="11" cy="-8" fill={colors[i % colors.length]} transform={`rotate(${r})`} />)}<circle r="5" fill="#FFE27A" /></g>
    </svg>
  );
}

export interface MedalProps { icon: string; bg: string; ink: string; progress: number; earned: boolean; size?: number; secret?: boolean; className?: string }
/** Badge medal: coloured disc, progress ring, line icon. */
export function Medal({ icon, bg, ink, progress, earned, size = 76, secret = false, className = '' }: MedalProps) {
  const C = 2 * Math.PI * 35;
  const fill = earned ? bg : secret ? '#FFF4C7' : '#F6F1F4';
  const rim = earned ? '#FFFFFF' : secret ? '#E8C55A' : '#C2456A';
  const color = earned ? ink : secret ? '#B89A3A' : '#8A7896';
  const path = BADGE_ICONS[secret && !earned ? 'party' : icon] || icon;
  return (
    <span className={`relative grid flex-none place-items-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true" className="absolute inset-0">
        <circle cx="40" cy="40" r="35" fill={fill} />
        <circle cx="40" cy="40" r="35" fill="none" stroke={rim} strokeWidth="4" strokeLinecap="round" transform="rotate(-90 40 40)"
          strokeDasharray={secret && !earned ? '4 6' : `${(Math.min(1, earned ? 1 : progress) * C).toFixed(1)} ${C.toFixed(1)}`} />
      </svg>
      <Icon d={path} size={Math.round(size * 0.44)} stroke={color} width={1.9} className="relative" />
    </span>
  );
}

export function Bar({ value, color = '#C2456A', track = '#F6F1F4', className = 'h-2.5' }: { value: number; color?: string; track?: string; className?: string }) {
  return (
    <div className={`w-full overflow-hidden rounded-full ${className}`} style={{ background: track }}>
      <div className="h-full animate-grow rounded-full" style={{ width: `${Math.max(0, Math.min(100, value * 100))}%`, background: color }} />
    </div>
  );
}

export function Cover({ src, alt = '', className = '', style }: { src: string; alt?: string; className?: string; style?: CSSProperties }) {
  // Plain img keeps the export framework-agnostic; swap for next/image if you prefer.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`h-full w-full object-cover ${className}`} style={style} />;
}

export function GigiFace({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-block flex-none overflow-hidden rounded-full border-2 border-white shadow-soft ${className}`} style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/gigi-face.webp" alt="Gigi" className="h-full w-full object-cover" />
    </span>
  );
}

export function GigiTip({ children, tone = 'butter' }: { children: ReactNode; tone?: 'butter' | 'lav' }) {
  return (
    <div className={`flex items-center gap-3 rounded-[18px] px-4 py-3 text-sm font-semibold ${tone === 'butter' ? 'bg-butter' : 'bg-lav-light'}`}>
      <GigiFace size={40} />
      <span>{children}</span>
    </div>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="h-display text-[22px]">{children}</h2>
      {aside ? <span className="text-sm font-bold text-muted2">{aside}</span> : null}
    </div>
  );
}
