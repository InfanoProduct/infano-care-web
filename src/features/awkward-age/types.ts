/* The Awkward Age · shared types (server + client). */

export type ActivityId =
  | 'storm'
  | 'mood'
  | 'flags'
  | 'chat'
  | 'shield'
  | 'phish'
  | 'passport'
  | 'glowkit'
  | 'cycle'
  | 'crown'
  | 'kit'
  | 'mythjar'
  | 'decoder'
  | 'diary'
  | 'cooker'
  | 'mirror'
  | 'circle'
  | 'court'
  | 'letter'
  | 'recap';

export type BadgeId =
  'welcome' | 'graduate' | 'read1' | 'read2' | 'read3' | 'read4' | 'read5' | 'read6' | 'read7' | 'read8' | 'read9' | 'read10' | ActivityId;

export interface BookUser {
  /** Your platform's user id. Never taken from the browser: always from your session on the server. */
  id: string;
  /** Shown on the book's profile and last page. */
  name?: string;
}

export interface SectionDef {
  /** 0 = Welcome (pages 1–8), 1–9 = chapters, 10 = Epilogue, 11 = The End (pages 230–232). */
  n: number;
  kind: 'front' | 'chapter' | 'back';
  label: string;
  title: string;
  subtitle: string;
  firstPage: number;
  lastPage: number;
  hero: string;
  activities: ActivityId[];
}

export interface BadgeDef {
  id: BadgeId;
  title: string;
  /** Section number the badge belongs to (see SectionDef.n). */
  section: number;
  /** How it is earned, in reader-friendly words. */
  how: string;
  icon: string;
  kind: 'reading' | 'activity' | 'book';
}

/**
 * Everything one reader has done in the book. Saved as ONE JSON document per user.
 * The book owns this shape; store it as-is (jsonb / Json column). Unknown keys must be kept.
 */
export interface BookState {
  /** Pages viewed: { "57": 1 } */
  read?: Record<string, 1>;
  /** Activities finished: { "storm": 1 } */
  done?: Partial<Record<ActivityId, 1>>;
  /** Badges with the ISO date they were first earned. The source of truth for the dashboard. */
  earned?: Partial<Record<BadgeId, string>>;
  /** Last page per section: { "3": 57 } */
  pageOf?: Record<string, number>;
  /** Last place in the book, e.g. "p-57", "profile", "cycle". */
  last?: string;
  /** Last page read, e.g. "p-57". Use it for "Continue reading". */
  lastRead?: string;
  /** Nickname typed in the book (only used when the platform gives no name). */
  name?: string;
  /** Reading preferences */
  layout?: 'auto' | 'book' | 'story';
  theme?: 'light' | 'sepia' | 'dark';
  rate?: number;
  fs?: number;
  /** Keepsakes made in activities (private, sensitive). */
  moods?: unknown[];
  cycleLog?: Record<string, unknown>;
  st_letter?: { sealed?: number; at?: number; open?: number; [k: string]: unknown };
  st_circle?: { people?: unknown[]; [k: string]: unknown };
  st_crown?: { words?: string[]; [k: string]: unknown };
  st_glow?: { am?: unknown[]; pm?: unknown[]; [k: string]: unknown };
  st_recap?: { name?: string; [k: string]: unknown };
  [key: string]: unknown;
}

export type BookEventType = 'badge_earned' | 'activity_completed' | 'chapter_completed' | 'book_completed';

export interface BookEvent {
  type: BookEventType;
  /** ISO time in the reader's browser */
  at: string;
  user: string | null;
  badge?: BadgeId;
  title?: string;
  activity?: ActivityId;
  chapter?: number;
}

/** The config object the book reads (window.INFANO_BOOK). Set by <AwkwardAgeReader>. */
export interface InfanoBookConfig {
  user: BookUser | null;
  state: BookState | null;
  onSave?: (state: BookState) => void;
  onEvent?: (event: BookEvent) => void;
  onExit?: () => void;
  onOpenBadges?: () => void;
  exitLabel?: string;
  /** Show the review-only "Team" screen (script + reset). Default false when connected. */
  team?: boolean;
}

export interface BadgeProgress extends BadgeDef {
  earnedAt: string | null;
  /** Deep link into the book (where to earn or revisit it). */
  href: string;
}

export interface SectionProgress {
  n: number;
  kind: SectionDef['kind'];
  label: string;
  title: string;
  hero: string;
  pages: number;
  pagesRead: number;
  percent: number;
  activitiesDone: number;
  activities: number;
  href: string;
}

export interface Keepsake {
  id: 'moods' | 'glow' | 'crown' | 'diary' | 'circle' | 'letter' | 'certificate';
  icon: string;
  title: string;
  detail: string;
  href: string;
}

export interface BookSummary {
  name: string | null;
  started: boolean;
  pagesRead: number;
  totalPages: number;
  percent: number;
  chaptersFinished: number;
  totalChapters: number;
  activitiesDone: number;
  totalActivities: number;
  badgesEarned: number;
  totalBadges: number;
  badges: BadgeProgress[];
  recentBadges: BadgeProgress[];
  sections: SectionProgress[];
  keepsakes: Keepsake[];
  continueHref: string;
  finished: boolean;
}
