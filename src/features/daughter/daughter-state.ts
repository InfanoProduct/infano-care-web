'use client';

import { useState, useEffect, useCallback } from 'react';
import { privateLearnerKey, stripWorryData } from './privacy';
import { useAuthStore, LearnerProfile } from '@/store/auth-store';

export interface DiaryEntry {
  dateKey: string; // YYYY-MM-DD
  mood: string | null;
  energy: string | null;
  flow: 'none' | 'spot' | 'light' | 'medium' | 'heavy';
  bodyNotes: string[];
  note: string;
}

export interface PeriodLog {
  startDate: string;
  endDate?: string;
  days: number[]; // 0: none, 1: light, 2: medium, 3: heavy
  products: string[];
}

export interface JournalEntry {
  id: string;
  chapterTitle: string;
  chapterColor: string;
  meta: string;
  text: string;
  stickerIndex: number; // 0..5
  createdAt: string;
}

export interface DaughterLocalData {
  bonusPetals: number;
  spentPetals: number;
  ownedShopItems: Record<string, boolean>;
  placedGardenItems: Record<string, boolean>;
  sharedBadges: Record<string, boolean>;
  secretGigiBadgeFound: boolean;
  diaryEntries: Record<string, DiaryEntry>;
  periodLogs: PeriodLog[];
  journalEntries: JournalEntry[];
}

const DEFAULT_DATA: DaughterLocalData = {
  bonusPetals: 0,
  spentPetals: 0,
  ownedShopItems: { polka: true },
  placedGardenItems: {},
  sharedBadges: {},
  secretGigiBadgeFound: false,
  diaryEntries: {},
  periodLogs: [],
  journalEntries: [],
};

const LEGACY_SEEDED_DIARY_ENTRIES: Record<string, DiaryEntry> = {
  '2026-10-06': { dateKey: '2026-10-06', mood: 'happy', energy: 'okay', flow: 'medium', bodyNotes: ['Cramps'], note: '' },
  '2026-10-07': { dateKey: '2026-10-07', mood: 'calm', energy: 'low', flow: 'heavy', bodyNotes: ['Tired'], note: '' },
  '2026-10-08': { dateKey: '2026-10-08', mood: 'tired', energy: 'low', flow: 'heavy', bodyNotes: [], note: '' },
  '2026-10-09': { dateKey: '2026-10-09', mood: 'calm', energy: 'okay', flow: 'medium', bodyNotes: [], note: '' },
  '2026-10-10': { dateKey: '2026-10-10', mood: 'happy', energy: 'full', flow: 'light', bodyNotes: [], note: '' },
  '2026-11-01': { dateKey: '2026-11-01', mood: 'crampy', energy: 'low', flow: 'medium', bodyNotes: ['Cramps'], note: 'Started today morning' },
  '2026-11-02': { dateKey: '2026-11-02', mood: 'tired', energy: 'okay', flow: 'heavy', bodyNotes: [], note: '' },
};

const LEGACY_SEEDED_JOURNAL_IDS = new Set(['seed-1', 'seed-2', 'seed-3']);

export function removeLegacyDemoData(data: DaughterLocalData): {
  data: DaughterLocalData;
  changed: boolean;
} {
  const diaryEntries = { ...(data.diaryEntries || {}) };
  let changed = false;

  for (const [dateKey, seededEntry] of Object.entries(LEGACY_SEEDED_DIARY_ENTRIES)) {
    if (JSON.stringify(diaryEntries[dateKey]) === JSON.stringify(seededEntry)) {
      delete diaryEntries[dateKey];
      changed = true;
    }
  }

  const journalEntries = Array.isArray(data.journalEntries)
    ? data.journalEntries.filter((entry) => !LEGACY_SEEDED_JOURNAL_IDS.has(entry.id))
    : [];
  if (journalEntries.length !== data.journalEntries?.length) changed = true;

  return {
    data: {
      ...data,
      diaryEntries,
      journalEntries,
    },
    changed,
  };
}

export function useDaughterState() {
  const { selectedLearnerId, learners, activeProfile, user } = useAuthStore();

  const currentLearner: LearnerProfile =
    learners.find((learner) => learner.id === selectedLearnerId) ||
    learners[0] || {
      id: 'default',
      name: 'Learner',
      age: '',
      flowersCount: 0,
      petalsCount: 0,
      streakDays: 0,
    };

  const storageKey = privateLearnerKey(user?.id, selectedLearnerId,
    activeProfile?.type === 'DAUGHTER' ? activeProfile.learner.id : undefined, learners);

  const [data, setData] = useState<DaughterLocalData>(DEFAULT_DATA);
  const [hydratedStorageKey, setHydratedStorageKey] = useState<string | null>(null);
  const hydrated = !!storageKey && hydratedStorageKey === storageKey;

  useEffect(() => {
    if (!storageKey) {
      setData(DEFAULT_DATA);
      setHydratedStorageKey(null);
      return;
    }
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DaughterLocalData>;
        const removed = stripWorryData(parsed);
        const { data: hydratedData, changed } = removeLegacyDemoData({
          ...DEFAULT_DATA,
          ...parsed,
        });
        setData(hydratedData);
        if (changed || removed) {
          try {
            localStorage.setItem(storageKey, JSON.stringify(hydratedData));
          } catch {
            console.error('Unable to save cleaned learner data.');
          }
        }
      } else {
        setData(DEFAULT_DATA);
      }
    } catch {
      console.error('Unable to load learner data from local storage.');
      setData(DEFAULT_DATA);
    } finally {
      setHydratedStorageKey(storageKey);
    }
  }, [storageKey]);

  const updateData = useCallback(
    (updater: (prev: DaughterLocalData) => DaughterLocalData) => {
      if (!storageKey || !hydrated) return;
      setData((prev) => {
        const next = updater(prev);
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    },
    [storageKey, hydrated]
  );

  const basePetals = currentLearner.petalsCount ?? 340;
  const totalPetals = Math.max(0, basePetals + data.bonusPetals - data.spentPetals);
  const doneCount = currentLearner.flowersCount ?? 7;

  return {
    currentLearner,
    canAccess: !!storageKey,
    data: hydrated ? data : DEFAULT_DATA,
    hydrated,
    totalPetals,
    doneCount,
    updateData,
  };
}

