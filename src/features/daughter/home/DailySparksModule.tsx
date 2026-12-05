'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, RotateCw } from 'lucide-react';

const MOODS = [
  { label: 'Happy', bg: '#FFF4C7', reply: 'Love that! Keep shining.' },
  { label: 'Tired', bg: '#E3DAF5', reply: 'Rest is part of growing. Be kind to yourself today.' },
  { label: 'Crampy', bg: '#FFE3CC', reply: 'Try a warm water bottle and gentle stretches.' },
  { label: 'Worried', bg: '#D8ECF8', reply: "That's okay. Want to write about it in your private journal?" },
];

interface DailySparksModuleProps {
  learnerId?: string;
  todayMyth: {
    statement: string;
    truth: string;
  };
  mythOpen: boolean;
  onFlipMyth: () => void;
}

export function DailySparksModule({
  learnerId,
  todayMyth,
  mythOpen,
  onFlipMyth,
}: DailySparksModuleProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const todayKey = new Date().toISOString().slice(0, 10);
  const storageKey = `infano_mood_${learnerId || 'learner'}_${todayKey}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setSelectedMood(saved);
    } catch {
      // ignore
    }
  }, [storageKey]);

  const handleSelectMood = (label: string) => {
    setSelectedMood(label);
    try {
      localStorage.setItem(storageKey, label);
    } catch {
      // ignore
    }
  };

  const moodHit = MOODS.find((m) => m.label === selectedMood);

  return (
    <section aria-label="Today's sparks" className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Interactive Myth of the Day Flip Card */}
      <button
        type="button"
        onClick={onFlipMyth}
        className={`text-left rounded-[24px] border p-5 min-h-[175px] flex flex-col justify-between transition-colors cursor-pointer ${
          mythOpen
            ? 'bg-[#3D2C4A] border-[#3D2C4A] text-[#FFFAF6]'
            : 'bg-[#F9D5D3] border-[#F1BFC2] text-[#3D2C4A]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-wider uppercase">
            {mythOpen ? 'FACT CHECKED' : 'MYTH OF THE DAY'}
          </span>
          <RotateCw size={14} className="opacity-70" />
        </div>
        <div className="font-extrabold text-base sm:text-[17px] leading-snug font-['Baloo_2',sans-serif] my-1">
          {mythOpen ? todayMyth.truth : `“${todayMyth.statement}”`}
        </div>
        <span className="text-xs font-bold opacity-85">
          {mythOpen ? 'Tap to flip back ↺' : 'Tap to bust the myth →'}
        </span>
      </button>

      {/* Persistent Daily Mood Check-in */}
      <div className="bg-white border border-[#EDE2E9] rounded-[24px] p-5 flex flex-col gap-3 justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-wider text-[#6E5B7A] uppercase">
            HOW ARE YOU FEELING TODAY?
          </span>
          <Link href="/dashboard/diary" className="text-[11px] font-bold text-[#A8365A] hover:underline">
            Diary →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {MOODS.map((m) => {
            const on = selectedMood === m.label;
            return (
              <button
                key={m.label}
                type="button"
                onClick={() => handleSelectMood(m.label)}
                style={{ backgroundColor: m.bg }}
                className={`min-h-[42px] rounded-xl font-bold text-xs text-[#3D2C4A] transition-all cursor-pointer ${
                  on ? 'ring-2 ring-[#3D2C4A]' : 'hover:opacity-90'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="text-xs font-semibold text-[#5E4B6B] min-h-[28px] leading-relaxed">
          {moodHit ? moodHit.reply : 'Tap one — your check-in is saved for today.'}
        </div>
      </div>

      {/* Gigi Quote + Quick Private Journal Link */}
      <div className="bg-[#FFF4C7] border border-[#F0DC8A] rounded-[24px] p-5 flex flex-col justify-between gap-2.5">
        <span className="text-[11px] font-bold tracking-wider text-[#7A5A0C] uppercase">
          GIGI SAYS
        </span>
        <p className="font-extrabold text-base leading-snug text-[#3D2C4A] font-['Baloo_2',sans-serif] m-0">
          &ldquo;Cramps aaye toh ek garam paani ki bottle aur thoda stretch. Try karke dekho!&rdquo;
        </p>
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-xs text-[#7A5A0C]">Take 2 minutes for yourself.</span>
          <Link
            href="/dashboard/journal"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#3D2C4A] hover:underline shrink-0"
          >
            <BookOpen size={13} />
            Journal →
          </Link>
        </div>
      </div>
    </section>
  );
}
