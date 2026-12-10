/* Public types for the My Body, My Bubble eBook. */

export interface MountOptions {
  /** Element the book renders into. It is filled with the book's markup on mount and emptied on unmount. */
  root: HTMLElement;
  /** URL folder that holds data.json, art/ and audio/ (default "/my-body-my-bubble/"). Include your basePath if you use one. */
  assetBase?: string;
  /** localStorage key for the reader's progress, name, stars and stickers (default "mbmb-book-v1"). */
  storageKey?: string;
  /** Initial server-persisted reader state merged with localStorage on mount. */
  initialState?: Record<string, unknown>;
  /** Called whenever reader state is saved so it can be persisted to the backend. */
  onStateChange?: (state: Record<string, unknown>) => void;
}

export interface MyBodyMyBubbleProps {
  /** Where you put the public assets. Default "/my-body-my-bubble/". */
  assetBase?: string;
  /** Change this to keep separate progress per signed-in child, e.g. `mbmb-${userId}`. */
  storageKey?: string;
  /** Load Fredoka and Nunito from Google Fonts (default true). Set false if your app already loads them. */
  loadFonts?: boolean;
  /** Extra classes for the full-screen wrapper (it is `fixed inset-0` by default). */
  className?: string;
  /** Optional route to return to Reading Space from the full-screen reader. */
  exitHref?: string;
  /** Initial server-persisted reader state merged with localStorage on mount. */
  initialState?: Record<string, unknown>;
  /** Called whenever reader state is saved so it can be persisted to the backend. */
  onStateChange?: (state: Record<string, unknown>) => void;
}

/** One word of narration: [text, highlight box index, start seconds, end seconds]. */
export type Word = [string, number, number, number];

/** One narrated line on a page. Times are seconds into the page's audio track. */
export interface Segment {
  id: string;
  lid: string;
  t0: number;
  t1: number;
  te?: number;
  words: Word[];
  area?: [number, number, number, number];
  focus?: [number, number, number, number];
  act?: string;
  pause?: string;
  fx?: string[];
}

export interface Page {
  id: number;
  title: string;
  img: string;
  thumb: string;
  audio: string;
  asp: number;
  dur: number;
  segs: Segment[];
  [extra: string]: unknown;
}

export interface BookData {
  pages: Page[];
  [extra: string]: unknown;
}
