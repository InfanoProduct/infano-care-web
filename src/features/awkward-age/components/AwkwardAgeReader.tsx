'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Home,
  List,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Music,
  Pause,
  SlidersHorizontal,
  Star,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { EbooksService } from '@/services/ebooks.service';
import { ACTIVITIES, BOOK_ID, BOOK_TITLE } from '../catalog';
import type { ActivityId, BookEvent, BookState, BookUser } from '../types';
import {
  chapterProgress,
  chLabel,
  chOf,
  CHS,
  collectKeepsakes,
  fetchChapter,
  getAudioUrl,
  getChMeta,
  GL,
  glKey,
  loadTiming,
  ORD,
  PH,
  PW,
  STORY_CH,
  trackNewBadges,
  type BookPageData,
  type ChapterJson,
  type TimingJson,
} from '../reader/bookData';
import { soundEngine } from '../reader/sound';
import { BookPageView } from '../reader/BookPageView';
import { StoryPageView } from '../reader/StoryPageView';
import { StoryWidget } from '../reader/StoryWidgets';
import { ActivityHub } from '../reader/ActivityHub';
import { ActivityRouter } from '../reader/ActivityRouter';
import '../reader/reader.css';

export interface AwkwardAgeReaderProps {
  user: BookUser | null;
  learnerId?: string;
  bookSlug?: string;
  initialState: BookState | null;
  at?: string;
  exitHref?: string;
  exitLabel?: string;
  onEvent?: (event: BookEvent) => void;
  fullScreen?: boolean;
  className?: string;
}

const ALL_ACTIVITY_IDS = new Set<string>(Object.keys(ACTIVITIES));

export function AwkwardAgeReader({
  user,
  learnerId,
  bookSlug = BOOK_ID,
  initialState,
  at,
  exitHref = '/dashboard/reading-space',
  exitLabel = 'Back to Reading Space',
  onEvent,
  fullScreen = true,
  className,
}: AwkwardAgeReaderProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [store, setStore] = useState<BookState>(() => {
    const base: BookState = { ...(initialState || {}) };
    base.layout ??= 'auto';
    base.theme ??= 'light';
    base.rate ??= 1;
    base.fs ??= 18;
    base.turn ??= true;
    base.sfx ??= true;
    base.done ??= {};
    base.read ??= {};
    base.pageOf ??= {};
    base.earned ??= {};
    return base;
  });

  const [route, setRoute] = useState<string>(() => {
    if (at && at !== 'profile') return at;
    return (initialState?.last && initialState.last !== 'profile' ? initialState.last : 'home') || 'home';
  });

  const [chapterCache, setChapterCache] = useState<Record<number, ChapterJson>>({});
  const [isMobile, setIsMobile] = useState(false);
  const [bookPageWidth, setBookPageWidth] = useState(560);
  const [moreOpen, setMoreOpen] = useState(false);
  const [activeSidePanel, setActiveSidePanel] = useState<'menu' | 'contents' | 'activities' | 'keepsakes' | null>(null);
  const [contentsOpenCh, setContentsOpenCh] = useState(1);
  const [activeWidget, setActiveWidget] = useState<string | null>(null);
  const [glossaryEntry, setGlossaryEntry] = useState<{ term: string; pos: string; def: string } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);

  const readerRootRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [highlightedWord, setHighlightedWord] = useState<{ pageId: number; wordId: number } | null>(null);
  const timingRef = useRef<TimingJson | null>(null);
  const narrPageRef = useRef<number | null>(null);
  const wantPlayRef = useRef(false);
  const rafRef = useRef<number>(0);

  const stageRef = useRef<HTMLElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latestStoreRef = useRef<BookState>(store);
  useEffect(() => {
    latestStoreRef.current = store;
  }, [store]);

  const activeLearnerId = learnerId || user?.id;
  const canPersist = Boolean(user && activeLearnerId);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const emitEvent = useCallback(
    (ev: BookEvent) => {
      if (canPersist && activeLearnerId) {
        void EbooksService.recordEvent(bookSlug, activeLearnerId, ev)
          .then(() => {
            void queryClient.invalidateQueries({ queryKey: ['ebooks-library'] });
          })
          .catch(() => undefined);
      }
      onEvent?.(ev);
    },
    [activeLearnerId, bookSlug, canPersist, onEvent, queryClient]
  );

  const persistRef = useRef<(nextState: BookState) => void>(() => undefined);
  const persistToBackend = useCallback(
    (nextState: BookState) => {
      if (!canPersist || !activeLearnerId) return;
      clearTimeout(retryTimerRef.current);
      void EbooksService.saveState(bookSlug, activeLearnerId, nextState)
        .then(() => {
          setSaveError(false);
          void queryClient.invalidateQueries({ queryKey: ['ebooks-library'] });
          void queryClient.invalidateQueries({ queryKey: ['ebook-state', bookSlug] });
        })
        .catch(() => {
          setSaveError(true);
          retryTimerRef.current = setTimeout(() => {
            persistRef.current(latestStoreRef.current);
          }, 10_000);
        });
    },
    [activeLearnerId, bookSlug, canPersist, queryClient]
  );
  useEffect(() => {
    persistRef.current = persistToBackend;
  }, [persistToBackend]);

  const updateStore = useCallback(
    (updater: (prev: BookState) => BookState) => {
      setStore((prev) => {
        const rawNext = updater(prev);
        const { nextState, events } = trackNewBadges(rawNext);
        events.forEach((ev) => {
          if (ev.type === 'badge_earned' && ev.title) {
            showToast(`🏅 Badge earned: ${ev.title}`);
          }
          emitEvent(ev);
        });
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(() => persistToBackend(nextState), 1500);
        return nextState;
      });
    },
    [emitEvent, persistToBackend, showToast]
  );

  useEffect(() => {
    soundEngine.enabled = store.sfx !== false;
  }, [store.sfx]);

  useEffect(() => {
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsMobile(w < 760);
      const padX = w <= 760 ? 20 : Math.max(128, w * 0.08);
      const avail = Math.max(240, w - padX - 8);
      const hFit = Math.max(240, ((h - 170) * PW) / PH);
      setBookPageWidth(Math.floor(Math.min(avail, hFit, 640)));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    if (!fullScreen) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [fullScreen]);

  useEffect(() => {
    const syncFullscreen = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    syncFullscreen();
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        const target = readerRootRef.current || document.documentElement;
        await target.requestFullscreen();
      }
    } catch {
      showToast('Full screen is not supported in this browser view.');
    }
  }, [showToast]);

  const themeMode: 'light' | 'sepia' | 'dark' =
    store.theme === 'sepia' || store.theme === 'dark' ? store.theme : 'light';

  const cycleTheme = useCallback(() => {
    const order: Array<'light' | 'sepia' | 'dark'> = ['light', 'sepia', 'dark'];
    const labels: Record<'light' | 'sepia' | 'dark', string> = {
      light: 'Daylight theme',
      sepia: 'Warm Sepia theme',
      dark: 'Night theme',
    };
    const next = order[(order.indexOf(themeMode) + 1) % order.length];
    updateStore((prev) => ({ ...prev, theme: next }));
    showToast(labels[next]);
  }, [showToast, themeMode, updateStore]);

  useEffect(() => {
    return () => {
      clearTimeout(saveTimerRef.current);
      clearTimeout(retryTimerRef.current);
      cancelAnimationFrame(rafRef.current);
      soundEngine.stopAmb();
      if (audioRef.current) audioRef.current.pause();
      if (canPersist) persistToBackend(latestStoreRef.current);
    };
  }, [canPersist, persistToBackend]);

  const currentPageId = useMemo(() => {
    if (/^p-\d+$/.test(route)) return Number(route.slice(2));
    return null;
  }, [route]);

  const currentChapterNum = useMemo(() => {
    if (currentPageId !== null) return chOf(currentPageId);
    const chMatch = route.match(/^c(\d+)(?:-acts)?$/);
    if (chMatch) return Number(chMatch[1]);
    if (ALL_ACTIVITY_IDS.has(route)) {
      const found = CHS.find((c) => c.acts.includes(route as ActivityId));
      if (found) return found.n;
    }
    return 1;
  }, [currentPageId, route]);

  const layoutPref = isMobile
    ? ((store.layoutMobile as 'auto' | 'book' | 'story' | undefined) || 'auto')
    : (store.layout || 'auto');
  const activeLayout: 'book' | 'story' = layoutPref === 'auto' ? (isMobile ? 'story' : 'book') : layoutPref;

  useEffect(() => {
    if (currentPageId === null && activeSidePanel !== 'contents') return;
    const targetCh = activeSidePanel === 'contents' ? contentsOpenCh : currentChapterNum;
    if (chapterCache[targetCh]) return;
    let cancelled = false;
    void fetchChapter(targetCh).then((data) => {
      if (!cancelled) setChapterCache((prev) => ({ ...prev, [targetCh]: data }));
    });
    return () => {
      cancelled = true;
    };
  }, [activeSidePanel, chapterCache, contentsOpenCh, currentChapterNum, currentPageId]);

  useEffect(() => {
    if (currentPageId === null) return;
    const chN = chOf(currentPageId);
    updateStore((prev) => ({
      ...prev,
      last: `p-${currentPageId}`,
      lastRead: `p-${currentPageId}`,
      read: { ...(prev.read || {}), [String(currentPageId)]: 1 },
      pageOf: { ...(prev.pageOf || {}), [String(chN)]: currentPageId },
    }));
    stageRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [currentPageId, updateStore]);

  useEffect(() => {
    if (activeLayout !== 'story' || !highlightedWord || highlightedWord.pageId !== currentPageId) return;
    const stage = stageRef.current;
    if (!stage) return;
    const activeEl = stage.querySelector<HTMLElement>('.story .w.on, .story .ow.on');
    if (!activeEl) return;

    const stageRect = stage.getBoundingClientRect();
    const wordRect = activeEl.getBoundingClientRect();
    const margin = 56;
    if (wordRect.top < stageRect.top + margin || wordRect.bottom > stageRect.bottom - margin) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }
  }, [activeLayout, currentPageId, highlightedWord]);

  const pauseNarration = useCallback(() => {
    wantPlayRef.current = false;
    audioRef.current?.pause();
    setIsPlaying(false);
    cancelAnimationFrame(rafRef.current);
    setHighlightedWord(null);
  }, []);

  const go = useCallback(
    (target: string) => {
      if (target === 'profile') {
        pauseNarration();
        if (canPersist) persistToBackend(latestStoreRef.current);
        router.push('/dashboard/badges?tab=ebook');
        return;
      }
      if (!/^p-\d+$/.test(target)) {
        pauseNarration();
      }
      setGlossaryEntry(null);
      setRoute(target);
    },
    [canPersist, pauseNarration, persistToBackend, router]
  );

  const turnPage = useCallback(
    (dir: -1 | 1, opts?: { auto?: boolean }) => {
      if (currentPageId === null) {
        const pages = ORD[currentChapterNum] || [1];
        const resume = store.pageOf?.[String(currentChapterNum)] || pages[0];
        go(`p-${resume}`);
        return;
      }
      if (!opts?.auto && isPlaying) pauseNarration();
      const pages = ORD[currentChapterNum] || [];
      const idx = pages.indexOf(currentPageId);
      const nextIdx = idx + dir;
      if (nextIdx < 0) return;
      if (nextIdx >= pages.length) {
        if (dir > 0) {
          pauseNarration();
          const meta = getChMeta(currentChapterNum);
          if (meta.acts.length) go(`c${currentChapterNum}-acts`);
          else if (meta.kind === 'front') go('c1');
          else go('profile');
        }
        return;
      }
      soundEngine.unlock();
      soundEngine.page();
      go(`p-${pages[nextIdx]}`);
    },
    [currentChapterNum, currentPageId, go, isPlaying, pauseNarration, store.pageOf]
  );

  const startAudioTick = useCallback(
    (pageId: number) => {
      const tick = () => {
        const audio = audioRef.current;
        const j = timingRef.current;
        if (!audio || !j || narrPageRef.current !== pageId) return;
        const t = audio.currentTime;
        const W = j.words || [];
        let lo = 0;
        let hi = W.length - 1;
        let k = -1;
        while (lo <= hi) {
          const m = (lo + hi) >> 1;
          if (W[m][1] <= t) {
            k = m;
            lo = m + 1;
          } else hi = m - 1;
        }
        const wid = k >= 0 && t <= W[k][2] + 0.35 ? W[k][0] : null;
        setHighlightedWord(wid !== null ? { pageId, wordId: wid } : null);

        rafRef.current = requestAnimationFrame(tick);
      };
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(tick);
    },
    []
  );

  const playPageRef = useRef<(pageId: number) => Promise<void>>(async () => undefined);
  const playPage = useCallback(
    async (pageId: number) => {
      soundEngine.unlock();
      narrPageRef.current = pageId;
      wantPlayRef.current = true;
      const timing = await loadTiming(pageId);
      timingRef.current = timing;

      if (!timing) {
        showToast('Narration for this page is not available yet.');
        setIsPlaying(false);
        wantPlayRef.current = false;
        return;
      }

      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.preload = 'none';
      }
      const audio = audioRef.current;

      try {
        const url = await getAudioUrl(pageId);
        if (audio.dataset.p !== String(pageId)) {
          audio.src = url;
          audio.dataset.p = String(pageId);
          audio.load();
        }
        audio.playbackRate = store.rate || 1;
        audio.onended = () => {
          cancelAnimationFrame(rafRef.current);
          setHighlightedWord(null);
          if (!wantPlayRef.current || store.turn === false) {
            setIsPlaying(false);
            wantPlayRef.current = false;
            return;
          }
          const pages = ORD[chOf(pageId)] || [];
          const idx = pages.indexOf(pageId);
          if (idx >= 0 && idx < pages.length - 1) {
            const nextP = pages[idx + 1];
            go(`p-${nextP}`);
            setTimeout(() => {
              if (wantPlayRef.current) void playPageRef.current(nextP);
            }, 450);
          } else {
            setIsPlaying(false);
            wantPlayRef.current = false;
          }
        };

        await audio.play();
        setIsPlaying(true);
        startAudioTick(pageId);
      } catch {
        showToast('Tap Listen to start the narration.');
        setIsPlaying(false);
        wantPlayRef.current = false;
      }
    },
    [go, showToast, startAudioTick, store.rate, store.turn]
  );
  useEffect(() => {
    playPageRef.current = playPage;
  }, [playPage]);

  const togglePlay = useCallback(() => {
    if (currentPageId === null) {
      const pages = ORD[currentChapterNum] || [1];
      const target = store.pageOf?.[String(currentChapterNum)] || pages[0];
      go(`p-${target}`);
      setTimeout(() => void playPage(target), 350);
      return;
    }
    if (isPlaying) pauseNarration();
    else void playPage(currentPageId);
  }, [currentChapterNum, currentPageId, go, isPlaying, pauseNarration, playPage, store.pageOf]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (currentPageId !== null) {
        if (e.key === 'ArrowRight') turnPage(1);
        if (e.key === 'ArrowLeft') turnPage(-1);
        if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
          e.preventDefault();
          togglePlay();
        }
      }
      if (e.key === 'f' || e.key === 'F') {
        void toggleFullscreen();
      }
      if (e.key === 'Escape') {
        setActiveSidePanel(null);
        setActiveWidget(null);
        setGlossaryEntry(null);
        setMoreOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentPageId, toggleFullscreen, togglePlay, turnPage]);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleWordClick = (wordText: string) => {
    const k = glKey(wordText);
    if (!k || !GL[k]) {
      setGlossaryEntry(null);
      return;
    }
    const [term, pos, def] = GL[k];
    setGlossaryEntry({ term, pos, def });
  };

  const currentChapterJson = chapterCache[currentChapterNum] || null;
  const currentPageObj: BookPageData | null = useMemo(() => {
    if (currentPageId === null || !currentChapterJson) return null;
    return currentChapterJson.pages.find((p) => p.id === currentPageId) || null;
  }, [currentChapterJson, currentPageId]);

  const chapterPages = ORD[currentChapterNum] || [];
  const readCountInCh = chapterPages.filter((p) => store.read?.[String(p)]).length;
  const progPct = currentPageId !== null && chapterPages.length ? (readCountInCh / chapterPages.length) * 100 : 0;
  const pageIndexInCh = currentPageId !== null ? chapterPages.indexOf(currentPageId) + 1 : 1;

  const crumbText =
    route === 'home'
      ? 'A Modern Girl’s Guide to Growing Up'
      : currentPageId !== null
      ? `${chLabel(currentChapterNum)} · ${currentPageObj?.title || getChMeta(currentChapterNum).title}`
      : getChMeta(currentChapterNum).title;

  const keepsakes = useMemo(() => collectKeepsakes(store), [store]);
  const totalBookPages = useMemo(() => CHS.reduce((acc, c) => acc + (ORD[c.n]?.length || 0), 0), []);
  const totalReadPages = useMemo(
    () => CHS.reduce((acc, c) => acc + (ORD[c.n] || []).filter((p) => store.read?.[String(p)]).length, 0),
    [store.read]
  );
  const totalDoneActs = useMemo(
    () => STORY_CH.reduce((acc, c) => acc + c.acts.filter((k) => store.done?.[k]).length, 0),
    [store.done]
  );
  const earnedCount = Object.keys(store.earned || {}).length;

  return (
    <div
      ref={readerRootRef}
      data-theme={themeMode}
      className={
        className ??
        `${fullScreen
          ? 'awk-reader fixed inset-0 z-[60] flex flex-col overflow-hidden'
          : 'awk-reader relative flex h-[100dvh] w-full flex-col overflow-hidden'}${
          activeSidePanel ? ' panel-open' : ''
        }`
      }
    >
      <header className="top">
        <div className="top-nav">
          <button
            type="button"
            className="ib"
            aria-label={exitLabel}
            title={exitLabel}
            onClick={() => {
              pauseNarration();
              if (canPersist) persistToBackend(latestStoreRef.current);
              router.push(exitHref);
            }}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            className="ib top-pill"
            aria-label="Book library"
            aria-current={route === 'home' ? 'page' : undefined}
            title="Book library"
            onClick={() => go('home')}
          >
            <Home className="h-4 w-4" />
            <span className="top-lbl">Chapters</span>
          </button>
        </div>

        <div className="brand">
          <b>{BOOK_TITLE}</b>
          <span>{crumbText}</span>
          <div className="prog" aria-hidden="true">
            <i
              style={{
                width: `${
                  currentPageId !== null
                    ? progPct
                    : totalBookPages
                    ? (totalReadPages / totalBookPages) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        <div className="top-actions hidden md:flex">
          <div className="top-group">
            <button
              type="button"
              className="ib top-pill"
              aria-label="Contents"
              aria-pressed={activeSidePanel === 'contents'}
              title="Contents"
              onClick={() => {
                setContentsOpenCh(currentChapterNum);
                setActiveSidePanel((cur) => (cur === 'contents' ? null : 'contents'));
              }}
            >
              <List className="h-4 w-4" />
              <span className="top-lbl">Contents</span>
            </button>

            <button
              type="button"
              className="ib top-pill"
              aria-label="Activities"
              aria-pressed={activeSidePanel === 'activities'}
              title="Activities"
              onClick={() => setActiveSidePanel((cur) => (cur === 'activities' ? null : 'activities'))}
            >
              <Star className="h-4 w-4" />
              <span className="top-lbl">Activities</span>
            </button>

            <button
              type="button"
              className="ib top-pill"
              aria-label="My keepsakes"
              aria-pressed={activeSidePanel === 'keepsakes'}
              title="My keepsakes"
              onClick={() => setActiveSidePanel((cur) => (cur === 'keepsakes' ? null : 'keepsakes'))}
            >
              <Bookmark className="h-4 w-4" />
              <span className="top-lbl">Keepsakes</span>
            </button>
          </div>

          <div className="top-group">
            <button
              type="button"
              className="ib top-pill"
              aria-label={`Reading theme: ${themeMode}. Tap to switch`}
              title={`Theme: ${themeMode === 'light' ? 'Daylight' : themeMode === 'sepia' ? 'Warm Sepia' : 'Night'}`}
              onClick={cycleTheme}
            >
              {themeMode === 'dark' ? (
                <Moon className="h-4 w-4" />
              ) : themeMode === 'sepia' ? (
                <Eye className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
              <span className="top-lbl">
                {themeMode === 'light' ? 'Day' : themeMode === 'sepia' ? 'Sepia' : 'Night'}
              </span>
            </button>

            <button
              type="button"
              className="ib top-pill"
              aria-label={isBrowserFullscreen ? 'Exit full screen' : 'Full screen'}
              aria-pressed={isBrowserFullscreen}
              title={isBrowserFullscreen ? 'Exit full screen (F)' : 'Full screen (F)'}
              onClick={() => void toggleFullscreen()}
            >
              {isBrowserFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="button"
          className="ib md:hidden shrink-0"
          aria-label="Open reader menu"
          aria-expanded={activeSidePanel !== null}
          onClick={() => setActiveSidePanel((cur) => (cur ? null : 'menu'))}
        >
          <Menu className="h-4 w-4" />
        </button>
      </header>

      <main
        ref={stageRef}
        className={`stage flex-1 min-h-0 overflow-y-auto overflow-x-hidden${currentPageId !== null ? ` reading ${activeLayout}` : ''}`}
        onClick={() => setGlossaryEntry(null)}
        onTouchStart={(e) => {
          if (currentPageId === null) return;
          touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          if (currentPageId === null || !touchStartRef.current) return;
          const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
          const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            turnPage(dx < 0 ? 1 : -1);
          }
        }}
      >
        {route === 'home' && (
          <section className="screen">
            <div className="libhead">
              <h1>
                {user?.name ? `Hi ${user.name}! ` : ''}
                {BOOK_TITLE}
              </h1>
              <p>
                A modern girl’s guide to growing up. Read along with Gigi, tap words to hear them, and try the activities after each chapter.
              </p>
              <div className="libstats">
                <span>
                  <b>{totalReadPages}</b>/{totalBookPages} pages read
                </span>
                <span>
                  <b>{totalDoneActs}</b>/20 activities
                </span>
                <button type="button" className="pill" onClick={() => go('profile')}>
                  🏅 <b>{earnedCount}</b> badges
                </button>
              </div>
            </div>

            <div className="chgrid">
              {CHS.map((c) => {
                const pr = chapterProgress(store, c.n);
                const pageCount = ORD[c.n]?.length || 0;
                const actsDone = c.acts.filter((k) => store.done?.[k]).length;
                return (
                  <button
                    key={c.n}
                    type="button"
                    className={`chcard${c.kind ? ` ${c.kind}` : ''}`}
                    onClick={() => go(`c${c.n}`)}
                  >
                    <div className="pic">
                      <img src={c.hero} alt={c.heroAlt} />
                    </div>
                    <div className="tx">
                      <span className="k">{chLabel(c.n)}</span>
                      <h2>{c.title}</h2>
                      <p>{c.sub}</p>
                      <div className="bar">
                        <i style={{ width: `${pr}%` }} />
                      </div>
                      <small>
                        {pr ? (pr === 100 ? 'Finished · ' : `${pr}% read · `) : ''}
                        {pageCount} pages
                        {c.acts.length ? ` · ${actsDone}/${c.acts.length} activities` : ''}
                      </small>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/^c\d+$/.test(route) && (() => {
          const n = Number(route.slice(1));
          const c = getChMeta(n);
          const pr = chapterProgress(store, n);
          const pages = ORD[n] || [];
          const resumePage = store.pageOf?.[String(n)] || pages[0] || 1;
          return (
            <section className="screen">
              <button type="button" className="back" onClick={() => go('home')}>
                ← All chapters
              </button>
              <div className="hero">
                <div className="txt">
                  <div className="k">{chLabel(n)}</div>
                  <h1>{c.title}</h1>
                  <p>
                    <b>{c.sub}.</b> {c.blurb}
                  </p>
                  <p style={{ fontStyle: 'italic', color: '#e41e66' }}>“{c.quote}”</p>
                  <div className="meta">
                    <span>{pages.length} pages</span>
                    <span>~{c.mins} min</span>
                    {c.acts.length > 0 && <span>{c.acts.length} activities</span>}
                  </div>
                  <div className="cta">
                    <button type="button" className="btn" onClick={() => go(`p-${resumePage}`)}>
                      {pr > 0 && pr < 100 ? 'Continue reading' : 'Start reading'}
                    </button>
                    {c.acts.length > 0 && (
                      <button type="button" className="btn ghost" onClick={() => go(`c${n}-acts`)}>
                        Activities
                      </button>
                    )}
                  </div>
                </div>
                <div className="pic">
                  <img src={c.hero} alt={c.heroAlt} />
                </div>
              </div>
            </section>
          );
        })()}

        {currentPageId !== null && (
          <>
            {!currentPageObj ? (
              <div className="loadmsg">Opening chapter…</div>
            ) : activeLayout === 'book' ? (
              <div className="spread">
                <BookPageView
                  page={currentPageObj}
                  width={bookPageWidth}
                  highlightedWordId={highlightedWord?.pageId === currentPageId ? highlightedWord.wordId : null}
                  onWordClick={(text) => handleWordClick(text)}
                  onGo={go}
                  onOpenWidget={(kind) => setActiveWidget(kind)}
                />
              </div>
            ) : (
              <div className="storywrap">
                <StoryPageView
                  page={currentPageObj}
                  chapterData={currentChapterJson}
                  store={store}
                  fontSize={store.fs || 18}
                  highlightedWordId={highlightedWord?.pageId === currentPageId ? highlightedWord.wordId : null}
                  onWordClick={(text) => handleWordClick(text)}
                  onUpdateStore={updateStore}
                  onGo={go}
                  onOpenWidget={(kind) => setActiveWidget(kind)}
                />
              </div>
            )}

            <button
              type="button"
              className="edge prev"
              aria-label="Previous page"
              disabled={pageIndexInCh <= 1}
              onClick={() => turnPage(-1)}
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              className="edge next"
              aria-label={pageIndexInCh >= chapterPages.length ? 'Finish chapter' : 'Next page'}
              onClick={() => turnPage(1)}
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        {/^c\d+-acts$/.test(route) && (
          <ActivityHub chapterNum={currentChapterNum} store={store} onGo={go} />
        )}

        {ALL_ACTIVITY_IDS.has(route) && (
          <ActivityRouter
            activityId={route as ActivityId}
            store={store}
            onUpdateStore={updateStore}
            onDone={(id) => {
              emitEvent({ type: 'activity_completed', at: new Date().toISOString(), user: user?.id || null, activity: id });
            }}
            onGo={go}
            readerName={user?.name}
          />
        )}
      </main>

      {currentPageId !== null && (
        <div className="z-40 flex w-full flex-none justify-center border-t border-[var(--line)] bg-[var(--bg)] px-0 py-0 sm:px-3 sm:py-2">
          <footer className={`player${moreOpen ? ' open' : ''}`} id="player">
        <div className="ctl">
          <div className="grp pnav">
            <button
              type="button"
              className="ib"
              aria-label="Previous page"
              disabled={currentPageId !== null && pageIndexInCh <= 1}
              onClick={() => turnPage(-1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="pgl">
              {currentPageId !== null ? `${pageIndexInCh} / ${chapterPages.length}` : 'Library'}
            </span>
            <button type="button" className="ib" aria-label="Next page" onClick={() => turnPage(1)}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grp pplay">
            <button type="button" className="play" onClick={togglePlay}>
              {isPlaying ? <Pause className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{isPlaying ? 'Pause' : 'Listen'}</span>
            </button>

            <select
              className="opt"
              aria-label="Reading speed"
              value={String(store.rate || 1)}
              onChange={(e) => {
                const r = Number(e.target.value);
                if (audioRef.current) audioRef.current.playbackRate = r;
                updateStore((prev) => ({ ...prev, rate: r }));
              }}
            >
              <option value="0.8">0.8×</option>
              <option value="1">1×</option>
              <option value="1.2">1.2×</option>
            </select>
          </div>

          <button
            type="button"
            className="ib"
            id="more"
            aria-label="Reading settings"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((o) => !o)}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>

          <div className="grp opt popts">
            <div className="seg" role="group" aria-label="Layout">
              {(['auto', 'book', 'story'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className="ib"
                  aria-pressed={layoutPref === mode}
                  onClick={() => {
                    updateStore((prev) =>
                      isMobile ? { ...prev, layoutMobile: mode } : { ...prev, layout: mode }
                    );
                  }}
                >
                  {mode[0].toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>

            {activeLayout === 'story' && (
              <div className="seg" role="group" aria-label="Text size">
                <button
                  type="button"
                  className="ib"
                  aria-label="Smaller text"
                  onClick={() => updateStore((prev) => ({ ...prev, fs: Math.max(15, (prev.fs || 18) - 2) }))}
                >
                  A−
                </button>
                <button
                  type="button"
                  className="ib"
                  aria-label="Bigger text"
                  onClick={() => updateStore((prev) => ({ ...prev, fs: Math.min(26, (prev.fs || 18) + 2) }))}
                >
                  A+
                </button>
              </div>
            )}

            <button
              type="button"
              className="ib pillbtn"
              aria-pressed={store.turn !== false}
              title="Automatically turn pages when narration finishes"
              onClick={() => updateStore((prev) => ({ ...prev, turn: prev.turn === false }))}
            >
              Auto-turn
            </button>
            <button
              type="button"
              className="ib"
              aria-label="Sound effects"
              title="Page flip & activity sound effects"
              aria-pressed={store.sfx !== false}
              onClick={() => updateStore((prev) => ({ ...prev, sfx: prev.sfx === false }))}
            >
              <Music className="h-4 w-4" />
            </button>
          </div>
        </div>
          </footer>
        </div>
      )}

      {glossaryEntry && (
        <div
          className="pop"
          style={{ left: '50%', bottom: '92px', transform: 'translateX(-50%)' }}
          role="dialog"
          aria-label="Word definition"
        >
          <button type="button" className="x" aria-label="Close" onClick={() => setGlossaryEntry(null)}>
            ×
          </button>
          <b>{glossaryEntry.term}</b>
          <small>{glossaryEntry.pos}</small>
          <p>{glossaryEntry.def}</p>
        </div>
      )}

      {activeSidePanel && (
        <>
          <div
            className="sidebackdrop"
            aria-hidden="true"
            onClick={() => setActiveSidePanel(null)}
          />
          <aside
            className="sidepanel"
            role="complementary"
            aria-label={
              activeSidePanel === 'menu'
                ? 'Reader menu'
                : activeSidePanel === 'contents'
                ? 'Contents'
                : activeSidePanel === 'activities'
                ? 'Activities'
                : 'My keepsakes'
            }
          >
            <div className="sidehead">
              <div>
                <b>
                  {activeSidePanel === 'menu'
                    ? 'Reader Menu'
                    : activeSidePanel === 'contents'
                    ? 'Contents'
                    : activeSidePanel === 'activities'
                    ? 'Activities'
                    : 'My Keepsakes'}
                </b>
                <span>
                  {activeSidePanel === 'menu'
                    ? 'Chapters, tools & display'
                    : activeSidePanel === 'contents'
                    ? 'Jump to any chapter or page'
                    : activeSidePanel === 'activities'
                    ? `${totalDoneActs}/20 completed`
                    : `${keepsakes.length} saved`}
                </span>
              </div>
              <button
                type="button"
                className="ib sideclose"
                aria-label="Close panel"
                onClick={() => setActiveSidePanel(null)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="sidebody">
              {activeSidePanel === 'menu' && (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    className="toc-page"
                    onClick={() => {
                      go('home');
                      setActiveSidePanel(null);
                    }}
                  >
                    <Home className="h-4 w-4 shrink-0 text-[var(--pur)]" />
                    <span className="toc-pt">Chapters</span>
                    <ChevronRight className="ml-auto h-4 w-4 opacity-60" />
                  </button>
                  <button
                    type="button"
                    className="toc-page"
                    onClick={() => {
                      setContentsOpenCh(currentChapterNum);
                      setActiveSidePanel('contents');
                    }}
                  >
                    <List className="h-4 w-4 shrink-0 text-[var(--pur)]" />
                    <span className="toc-pt">Contents</span>
                    <ChevronRight className="ml-auto h-4 w-4 opacity-60" />
                  </button>
                  <button
                    type="button"
                    className="toc-page"
                    onClick={() => setActiveSidePanel('activities')}
                  >
                    <Star className="h-4 w-4 shrink-0 text-[var(--pur)]" />
                    <span className="toc-pt">Activities ({totalDoneActs}/20)</span>
                    <ChevronRight className="ml-auto h-4 w-4 opacity-60" />
                  </button>
                  <button
                    type="button"
                    className="toc-page"
                    onClick={() => setActiveSidePanel('keepsakes')}
                  >
                    <Bookmark className="h-4 w-4 shrink-0 text-[var(--pur)]" />
                    <span className="toc-pt">My Keepsakes ({keepsakes.length})</span>
                    <ChevronRight className="ml-auto h-4 w-4 opacity-60" />
                  </button>
                  <button
                    type="button"
                    className="toc-page"
                    onClick={cycleTheme}
                  >
                    {themeMode === 'dark' ? (
                      <Moon className="h-4 w-4 shrink-0 text-[var(--pur)]" />
                    ) : themeMode === 'sepia' ? (
                      <Eye className="h-4 w-4 shrink-0 text-[var(--pur)]" />
                    ) : (
                      <Sun className="h-4 w-4 shrink-0 text-[var(--pur)]" />
                    )}
                    <span className="toc-pt">
                      Theme: {themeMode === 'light' ? 'Daylight' : themeMode === 'sepia' ? 'Warm Sepia' : 'Night'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="toc-page"
                    onClick={() => {
                      void toggleFullscreen();
                      setActiveSidePanel(null);
                    }}
                  >
                    {isBrowserFullscreen ? (
                      <Minimize2 className="h-4 w-4 shrink-0 text-[var(--pur)]" />
                    ) : (
                      <Maximize2 className="h-4 w-4 shrink-0 text-[var(--pur)]" />
                    )}
                    <span className="toc-pt">{isBrowserFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
                  </button>
                </div>
              )}
              {activeSidePanel === 'contents' && (
                <div className="toc-list">
                  {CHS.map((c) => {
                    const isOpen = c.n === contentsOpenCh;
                    const pages = ORD[c.n] || [];
                    const chData = chapterCache[c.n];
                    const pr = chapterProgress(store, c.n);
                    return (
                      <div key={c.n} className={`toc-item${isOpen ? ' open' : ''}`}>
                        <button
                          type="button"
                          className="toc-ch"
                          aria-expanded={isOpen}
                          onClick={() => setContentsOpenCh((cur) => (cur === c.n ? -1 : c.n))}
                        >
                          <img className="toc-thumb" src={c.hero} alt={c.heroAlt} />
                          <div className="toc-meta">
                            <span className="toc-k">{chLabel(c.n)}</span>
                            <b className="toc-title">{c.title}</b>
                            <div className="toc-sub">
                              <span className="toc-bar" aria-hidden="true">
                                <i style={{ width: `${pr}%` }} />
                              </span>
                              <small>
                                {pr ? `${pr}%` : `${pages.length}p`}
                              </small>
                            </div>
                          </div>
                          <ChevronDown className={`toc-chev h-4 w-4${isOpen ? ' rot' : ''}`} />
                        </button>

                        {isOpen && (
                          <div className="toc-pages">
                            {pages.map((P, i) => {
                              const pageTitle = chData?.pages.find((p) => p.id === P)?.title || `Page ${i + 1}`;
                              const isCur = P === currentPageId;
                              const isRead = Boolean(store.read?.[String(P)]);
                              return (
                                <button
                                  key={P}
                                  type="button"
                                  className={`toc-page${isCur ? ' cur' : ''}${isRead ? ' read' : ''}`}
                                  aria-current={isCur ? 'page' : undefined}
                                  onClick={() => {
                                    if (window.innerWidth < 1100) setActiveSidePanel(null);
                                    go(`p-${P}`);
                                  }}
                                >
                                  <span className="toc-num">{i + 1}</span>
                                  <span className="toc-pt">{pageTitle}</span>
                                  {isRead && <Check className="toc-done h-3.5 w-3.5" />}
                                </button>
                              );
                            })}
                            {c.acts.length > 0 && (
                              <button
                                type="button"
                                className="toc-act"
                                onClick={() => {
                                  if (window.innerWidth < 1100) setActiveSidePanel(null);
                                  go(`c${c.n}-acts`);
                                }}
                              >
                                <Star className="h-3.5 w-3.5" />
                                <span>Chapter Activities</span>
                                <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-60" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeSidePanel === 'activities' && (
                <div className="toc-list">
                  {STORY_CH.map((c) => {
                    const doneCount = c.acts.filter((id) => store.done?.[id]).length;
                    return (
                      <div key={c.n} className="toc-item">
                        <div className="act-ch">
                          <img className="act-thumb" src={c.hero} alt={c.heroAlt} />
                          <div className="toc-meta">
                            <span className="toc-k">{chLabel(c.n)}</span>
                            <b className="toc-title">{c.title}</b>
                          </div>
                          <span className={`act-cnt${doneCount === c.acts.length ? ' all' : ''}`}>
                            {doneCount}/{c.acts.length}
                          </span>
                        </div>
                        <div className="toc-pages">
                          {c.acts.map((actId) => {
                            const done = Boolean(store.done?.[actId]);
                            const isCur = route === actId;
                            return (
                              <button
                                key={actId}
                                type="button"
                                className={`toc-page act-row${isCur ? ' cur' : ''}${done ? ' done' : ''}`}
                                aria-current={isCur ? 'page' : undefined}
                                onClick={() => {
                                  if (window.innerWidth < 1100) setActiveSidePanel(null);
                                  go(actId);
                                }}
                              >
                                <span className={`act-dot${done ? ' done' : ''}`} aria-hidden="true">
                                  {done ? <Check className="h-3 w-3" /> : <Star className="h-3 w-3" />}
                                </span>
                                <span className="toc-pt">{ACTIVITIES[actId] || actId}</span>
                                <span className={`act-tag${done ? ' done' : ''}`}>
                                  {done ? 'Done' : 'Play'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeSidePanel === 'keepsakes' && (
                <div className="keep-list">
                  {keepsakes.length ? (
                    keepsakes.map((k) => (
                      <button
                        key={k.route}
                        type="button"
                        className="keep-card"
                        onClick={() => {
                          if (window.innerWidth < 1100) setActiveSidePanel(null);
                          go(k.route);
                        }}
                      >
                        <span className="keep-ico" aria-hidden="true">
                          {k.icon}
                        </span>
                        <div className="keep-meta">
                          <b>{k.title}</b>
                          <span>{k.detail}</span>
                        </div>
                        <ChevronRight className="keep-arr h-4 w-4" />
                      </button>
                    ))
                  ) : (
                    <div className="keep-empty">
                      <span className="keep-empty-ico" aria-hidden="true">
                        <Bookmark className="h-6 w-6" />
                      </span>
                      <b>No keepsakes yet</b>
                      <p>
                        Things you create in activities—mood cards, your glow-up routine, crown, diary, and letter—will be saved here.
                      </p>
                      <button
                        type="button"
                        className="btn ghost"
                        onClick={() => setActiveSidePanel('activities')}
                      >
                        Explore activities
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>
        </>
      )}

      {activeWidget && (
        <div className="sheet" onClick={(e) => { if (e.target === e.currentTarget) setActiveWidget(null); }}>
          <div className="card" role="dialog" aria-modal="true">
            <button type="button" className="x" aria-label="Close" onClick={() => setActiveWidget(null)}>
              ×
            </button>
            <StoryWidget
              kind={activeWidget}
              store={store}
              onUpdateStore={updateStore}
              onGo={(target) => {
                setActiveWidget(null);
                go(target);
              }}
            />
          </div>
        </div>
      )}

      {toastMsg && <div className="toast in">{toastMsg}</div>}

      {saveError && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm text-[#a8144b] shadow-lg"
        >
          We couldn’t save your progress just now. We’ll keep trying.
        </div>
      )}
    </div>
  );
}

export default AwkwardAgeReader;
