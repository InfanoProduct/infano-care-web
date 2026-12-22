export type CertificateTheme = 'bloom' | 'night' | 'sunrise';

export interface CertificateThemeConfig {
  id: CertificateTheme;
  label: string;
  swatch: string;
  bg: string;
  ink: string;
  sub: string;
  accent: string;
  accent2: string;
  frame: string;
  frame2: string;
  glow1: string;
  glow2: string;
  card: string;
  cardInk: string;
  ribbon: string;
  ribbon2: string;
  line: string;
  stars: boolean;
}

export const CERTIFICATE_THEMES: Record<CertificateTheme, CertificateThemeConfig> = {
  bloom: {
    id: 'bloom',
    label: 'Bloom',
    swatch: '#FFF8EF',
    bg: '#FFF8EF',
    ink: '#2E2240',
    sub: '#5B4E6B',
    accent: '#5A4385',
    accent2: '#A8365A',
    frame: '#5A4385',
    frame2: 'rgba(90,67,133,.35)',
    glow1: 'rgba(200,182,245,.45)',
    glow2: 'rgba(247,168,196,.40)',
    card: '#FFFFFF',
    cardInk: '#2E2240',
    ribbon: '#A8365A',
    ribbon2: '#7E2442',
    line: 'rgba(46,34,64,.35)',
    stars: false,
  },
  night: {
    id: 'night',
    label: 'Starry Night',
    swatch: '#261E4A',
    bg: 'radial-gradient(120% 90% at 30% 10%, #3A2E6E 0%, #1D1736 60%, #140F28 100%)',
    ink: '#FFF6E8',
    sub: '#D9CCF0',
    accent: '#E3D6FF',
    accent2: '#FFB3CF',
    frame: '#E9C46A',
    frame2: 'rgba(233,196,106,.45)',
    glow1: 'rgba(120,96,220,.45)',
    glow2: 'rgba(232,87,140,.30)',
    card: '#FFFFFF',
    cardInk: '#2E2240',
    ribbon: '#C9952F',
    ribbon2: '#8F611A',
    line: 'rgba(255,246,232,.45)',
    stars: true,
  },
  sunrise: {
    id: 'sunrise',
    label: 'Sunrise',
    swatch: '#FFE0E9',
    bg: 'linear-gradient(160deg,#FFF1E6 0%,#FFE0E9 55%,#EDE4FF 100%)',
    ink: '#3A2340',
    sub: '#6B4F6E',
    accent: '#A8365A',
    accent2: '#D9473A',
    frame: '#A8365A',
    frame2: 'rgba(168,54,90,.35)',
    glow1: 'rgba(255,211,122,.55)',
    glow2: 'rgba(168,224,240,.45)',
    card: '#FFFFFF',
    cardInk: '#3A2340',
    ribbon: '#5A4385',
    ribbon2: '#3E2C63',
    line: 'rgba(58,35,64,.35)',
    stars: false,
  },
};

export const CERTIFICATE_PROMISES = [
  'My body is mine, my voice matters.',
  'I listen to my body and I ask for help.',
  'I am curious, kind and brave.',
] as const;

export const CERTIFICATE_BADGES = [
  {
    id: 'cycle-explorer',
    label: 'Cycle Explorer',
    fill: '#8E7CC3',
    stroke: '#5A4385',
    path: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  },
  {
    id: 'care-captain',
    label: 'Care Captain',
    fill: '#F59BA0',
    stroke: '#A8365A',
    path: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  },
  {
    id: 'body-listener',
    label: 'Body Listener',
    fill: '#7DBA86',
    stroke: '#2F6B3B',
    path: 'M22 12h-4l-3 9L9 3l-3 9H2',
  },
  {
    id: 'brave-heart',
    label: 'Brave Heart',
    fill: '#F2B544',
    stroke: '#A8365A',
    path: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z',
  },
] as const;

export const CERT_WIDTH = 1600;
export const CERT_HEIGHT = 1131;

export interface CertificateArtworkProps {
  /** Recipient's printed name (e.g. "Aanya") */
  recipientName: string;
  /** Course title (e.g. "Girlhood: HerNext · Foundation") */
  courseTitle: string;
  /** Unique certificate ID (e.g. "INF-CERT-2026-XXXXXX") */
  certificateCode: string;
  /** Issued date (ISO string or Date) */
  issuedAt: string | Date;
  /** Petals earned shown in the top achievement pill */
  petals?: number;
  /** Lessons completed shown in top pill */
  lessonsCount?: number;
  /** Badges earned shown in top pill */
  badgesCount?: number;
  /** Visual theme */
  theme?: CertificateTheme;
  /** Learner's chosen promise quote */
  promise?: string;
  /** Founder signature text */
  founderName?: string;
  /** Toggle CSS animations (set false during PDF/print export) */
  motion?: boolean;
  /** Public verify domain label */
  verifyLabel?: string;
  /** Optional legacy prop kept for compatibility */
  verifyUrl?: string;
}
