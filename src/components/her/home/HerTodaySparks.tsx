'use client';

import { useState } from 'react';
import { useFamily } from '@/components/shell/family-context';
import { GigiFace } from '@/components/ui/primitives';

const MOODS = [
  { label: 'Happy', bg: '#FFF4C7', reply: 'Love that! Keep shining.' },
  { label: 'Tired', bg: '#E3DAF5', reply: 'Rest is part of growing. Be kind to yourself today.' },
  { label: 'Crampy', bg: '#FFE3CC', reply: 'Try a warm water bottle and a little stretch.' },
  { label: 'Worried', bg: '#D8ECF8', reply: 'That’s okay. Want to write about it in your private diary?' },
] as const;

export function HerTodaySparks() {
  const f = useFamily();
  const [mythOpen, setMythOpen] = useState(false);
  const [mood, setMood] = useState<string | null>(null);

  const myth = f.has('bubble')
    ? {
        q: '“Secrets are always fun to keep.”',
        v: 'Myth!',
        a: 'Surprises are fine. Secrets that feel heavy should be told to a trusted grown-up.',
      }
    : {
        q: '“You can’t wash your hair during your period.”',
        v: 'Myth!',
        a: 'A warm bath or hair wash is safe and can even ease cramps.',
      };

  const gigiSays = f.has('course')
    ? 'Drink water and stretch a little today. Your body will thank you!'
    : f.has('ebook')
    ? 'Every chapter you finish plants new blooms in your garden.'
    : 'Write one line in your diary tonight. Just for you.';

  const selectedMood = MOODS.find((m) => m.label === mood);

  const handleFlipMyth = () => {
    const next = !mythOpen;
    setMythOpen(next);
    if (next) {
      const todayKey = new Date().toISOString().slice(0, 10);
      f.recordEvent('myth.answered', { correct: true, day: todayKey }, `daily_myth_${f.kid.id}_${todayKey}`).catch(
        () => {}
      );
    }
  };

  const handlePickMood = (label: string) => {
    setMood(label);
    const todayKey = new Date().toISOString().slice(0, 10);
    f.recordEvent('diary.checkin', { mood: label.toLowerCase() }, `daily_mood_${f.kid.id}_${todayKey}`).catch(
      () => {}
    );
  };

  return (
    <section aria-label="Today’s sparks" className="grid gap-4 md:grid-cols-3">
      {/* Myth of the day */}
      <button
        type="button"
        onClick={handleFlipMyth}
        aria-pressed={mythOpen}
        className={`flex min-h-[170px] flex-col gap-2 rounded-[26px] p-[18px] text-left transition ${
          mythOpen ? 'bg-ink text-cream' : 'bg-[#F9D5D3] text-ink'
        }`}
      >
        <span className="text-xs font-bold uppercase tracking-[.1em]">MYTH OF THE DAY</span>
        {!mythOpen ? (
          <>
            <span className="font-display text-xl font-bold leading-snug">{myth.q}</span>
            <span className="mt-auto text-[13px] font-semibold text-rose-deep">Myth or fact? Tap to see →</span>
          </>
        ) : (
          <>
            <span className="font-display text-xl font-bold text-peach">{myth.v}</span>
            <span className="text-[15px]">{myth.a} +5 petals</span>
          </>
        )}
      </button>

      {/* How are you feeling */}
      <div className="flex flex-col gap-2.5 rounded-[26px] border border-line bg-white p-[18px]">
        <span className="text-xs font-bold uppercase tracking-[.1em]">HOW ARE YOU FEELING?</span>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => {
            const on = mood === m.label;
            return (
              <button
                key={m.label}
                type="button"
                aria-pressed={on}
                onClick={() => handlePickMood(m.label)}
                className="min-h-[42px] rounded-full px-3.5 text-sm font-semibold text-ink transition"
                style={{
                  background: m.bg,
                  border: `2px solid ${on ? '#3D2C4A' : 'transparent'}`,
                }}
              >
                {m.label}
              </button>
            );
          })}
        </div>
        <div className="min-h-[40px] text-sm text-muted-plum">
          {selectedMood ? `${selectedMood.reply} (Saved to your diary)` : 'Tap one. It goes to your private diary.'}
        </div>
      </div>

      {/* Gigi says */}
      <div className="flex items-start gap-3 rounded-[26px] bg-butter p-[18px]">
        <GigiFace size={52} className="animate-bob border-[3px]" />
        <span className="flex flex-col gap-1.5">
          <span className="text-xs font-bold uppercase tracking-[.1em]">GIGI SAYS</span>
          <span className="font-display text-lg font-bold leading-snug">{gigiSays}</span>
        </span>
      </div>
    </section>
  );
}
