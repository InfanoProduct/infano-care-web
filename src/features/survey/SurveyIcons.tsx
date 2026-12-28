'use client';

import React from 'react';

export function KadakCupSvg({ teaY, mouth }: { teaY: number; mouth: string }) {
  return (
    <svg width="64" height="64" viewBox="0 0 100 100" aria-hidden="true">
      <g className="svsteam">
        <path d="M38 18c-5-6 5-9 0-15" stroke="#C9B8A8" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M52 16c-5-6 5-9 0-15" stroke="#C9B8A8" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M66 18c-5-6 5-9 0-15" stroke="#C9B8A8" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <defs>
        <clipPath id="svcup">
          <path d="M22 28h60l-6 54a8 8 0 0 1-8 7H36a8 8 0 0 1-8-7z" />
        </clipPath>
      </defs>
      <path d="M80 40h6a10 10 0 0 1 0 20h-8" stroke="#E7D3C2" strokeWidth="5" fill="none" />
      <path d="M22 28h60l-6 54a8 8 0 0 1-8 7H36a8 8 0 0 1-8-7z" fill="#FFFFFF" stroke="#E7D3C2" strokeWidth="3" />
      <g clipPath="url(#svcup)">
        <rect className="svtea" x="18" y={teaY} width="70" height="80" fill="#C8814A" />
        <rect className="svtea" x="18" y={teaY} width="70" height="4" fill="#E2A673" />
      </g>
      <circle cx="42" cy="50" r="4" fill="#2E2240" />
      <circle cx="62" cy="50" r="4" fill="#2E2240" />
      <path d={mouth} stroke="#2E2240" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="34" cy="60" r="4" fill="#F7A8C4" opacity=".8" />
      <circle cx="70" cy="60" r="4" fill="#F7A8C4" opacity=".8" />
    </svg>
  );
}

export function FaceSvg({ face, mouth, size = 34 }: { face: string; mouth: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill={face} />
      <circle cx="14" cy="17" r="2.4" fill="#2E2240" />
      <circle cx="26" cy="17" r="2.4" fill="#2E2240" />
      <path d={mouth} stroke="#2E2240" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function TickSvg({ size = 12, color = '#FFFFFF' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function SurveyIcon({ name, size = 26 }: { name: string; size?: number }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };

  switch (name) {
    case 'user':
      return <svg {...props}><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4.5 4.2-6.5 8-6.5s7 2 8 6.5" /></svg>;
    case 'chart':
      return <svg {...props}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>;
    case 'phone':
      return <svg {...props}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>;
    case 'bell':
      return <svg {...props}><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><path d="M10 21h4" /></svg>;
    case 'clock':
      return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case 'gift':
      return <svg {...props}><rect x="3" y="9" width="18" height="12" rx="2" /><path d="M3 13h18M12 9v12M12 9C10 5 6.5 5 6.5 7.3 6.5 9 12 9 12 9zM12 9c2-4 5.5-4 5.5-1.7C17.5 9 12 9 12 9z" /></svg>;
    case 'eye':
      return <svg {...props}><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>;
    case 'doc':
      return <svg {...props}><path d="M12 3v6M9 6h6" /><path d="M5 12a7 7 0 0 0 14 0V9H5z" /><path d="M12 19v2" /></svg>;
    case 'school':
      return <svg {...props}><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2.5 9 2.5 12 0v-5" /></svg>;
    case 'people':
      return <svg {...props}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5" /><circle cx="17" cy="9" r="2.6" /><path d="M16.5 14.3c2.6.2 4.4 2 5 4.7" /></svg>;
    case 'shield':
      return <svg {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></svg>;
    case 'brief':
      return <svg {...props}><rect x="3" y="7" width="18" height="13" rx="3" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></svg>;
    case 'chat':
      return <svg {...props}><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.5A8.4 8.4 0 1 1 21 11.5z" /></svg>;
    case 'repeat':
      return <svg {...props}><path d="M17 2l4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" /></svg>;
    case 'spark':
      return <svg {...props}><path d="M12 3c.8 4.2 2.4 5.8 6.6 6.6-4.2.8-5.8 2.4-6.6 6.6-.8-4.2-2.4-5.8-6.6-6.6C9.6 8.8 11.2 7.2 12 3z" /></svg>;
    case 'nope':
      return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M6 18L18 6" /></svg>;
    case 'heart':
      return <svg {...props}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" /></svg>;
    case 'box':
      return <svg {...props}><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5L12 12l9-4.5M12 12v9" /></svg>;
    case 'moody':
      return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M8 16c2-1.5 6-1.5 8 0M9 9h.01M15 9h.01" /></svg>;
    case 'lock':
      return <svg {...props}><rect x="4" y="11" width="16" height="10" rx="3" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>;
    case 'q':
    default:
      return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01" /></svg>;
  }
}

export function BoxItemSvg({ kind }: { kind: string }) {
  switch (kind) {
    case 'cards':
      return (
        <svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true">
          <rect x="10" y="12" width="30" height="40" rx="5" fill="#C8B6F5" transform="rotate(-12 25 32)" />
          <rect x="18" y="8" width="30" height="40" rx="5" fill="#F59BA0" />
          <path d="M33 22c-3-4-9-1-6 4l6 6 6-6c3-5-3-8-6-4z" fill="#FFFFFF" />
        </svg>
      );
    case 'journal':
      return (
        <svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true">
          <rect x="10" y="6" width="40" height="50" rx="6" fill="#F7A8C4" />
          <path d="M16 6v50" stroke="#E07AA0" strokeWidth="3" />
          <path d="M24 24l6 6 10-12" stroke="#FFFFFF" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <rect x="22" y="40" width="20" height="6" rx="3" fill="#FFFFFF" />
        </svg>
      );
    case 'tablet':
      return (
        <svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true">
          <rect x="10" y="6" width="40" height="48" rx="7" fill="#5A4385" />
          <rect x="14" y="11" width="32" height="34" rx="4" fill="#F7D6E6" />
          <path d="M26 20v14l11-7z" fill="#A8365A" />
          <circle cx="30" cy="50" r="2" fill="#FFFFFF" />
        </svg>
      );
    case 'guide':
      return (
        <svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true">
          <rect x="12" y="6" width="38" height="50" rx="4" fill="#5A4385" />
          <rect x="12" y="6" width="8" height="50" rx="3" fill="#3E2C63" />
          <path d="M26 20h18M26 27h14M26 34h16" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'book':
      return (
        <svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true">
          <rect x="12" y="6" width="38" height="50" rx="4" fill="#3D5BC2" />
          <rect x="12" y="6" width="7" height="50" rx="3" fill="#2B4296" />
          <circle cx="34" cy="24" r="8" fill="#FFD37A" />
          <path d="M24 42h18" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'expert':
    default:
      return (
        <svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true">
          <circle cx="30" cy="20" r="11" fill="#F2C9A8" />
          <path d="M19 17c0-8 22-8 22 0" fill="#3B2A22" />
          <path d="M10 56c2-12 10-18 20-18s18 6 20 18z" fill="#FFFFFF" stroke="#E7D3C2" strokeWidth="2" />
          <path d="M24 40c0 8 2 12 6 12s6-4 6-12" stroke="#5A4385" strokeWidth="2.5" fill="none" />
          <circle cx="36" cy="52" r="3" fill="#5A4385" />
          <path d="M44 6h12v9H48l-4 3z" fill="#2F8F6B" />
        </svg>
      );
  }
}
